// Jelly physics, with no DOM or drawing.
//
// A body's four edges are springs that chase a target rectangle (edges.ts).
// Round them sits a ring of particles (surface-ring.ts) that wobbles about a
// goal shape between the edges (goal-shape.ts). Volume is conserved: the body
// gets thinner when stretched and fatter when squashed.
//
// Coordinates are CSS px in whatever space the owner measures in (usually its
// surface's container). The renderer reads `pts`.

import { Edges } from './edges';
import type { Point, Rect } from './geometry';
import { sameRect, shiftRect } from './geometry';
import type { GoalBox } from './goal-shape';
import { breathe, goalBox, reach, traceGoal } from './goal-shape';
import { prefersReducedMotion } from './motion';
import { Neck } from './neck';
import type { JellyParams } from './params';
import { DEFAULT_PARAMS, RING, ROUND } from './params';
import { SurfaceRing } from './surface-ring';

export interface BodyOptions {
  /** Corner radius in px. Leave it out for a pill (fully round ends). */
  radius?: number;
  /**
   * How far the renderer rounds the ring out, in px: the jelly's soft edge
   * and bevel. Defaults to `ROUND` (10). A body is never drawn smaller than a
   * circle twice this across, so small controls pass less.
   */
  round?: number;
  params?: Partial<JellyParams>;
  /** Defaults to the user's `prefers-reduced-motion` setting. */
  reducedMotion?: boolean;
}

const FADE_RATE = 10;
const REST_RATE = 10;
const HOVER_RATE = 8;
const AWAKE = 0.001;
const OPACITY_STILL = 0.002;

function ease(value: number, goal: number, rate: number): number {
  return value + (goal - value) * Math.min(1, rate);
}

// Moves interleaved x and y points by `dx` and `dy`, in place.
function shiftPoints(pts: Float32Array, dx: number, dy: number): void {
  for (let index = 0; index < pts.length; index += 2) {
    pts[index] = (pts[index] ?? 0) + dx;
    pts[index + 1] = (pts[index + 1] ?? 0) + dy;
  }
}

export class JellyBody {
  /** This body's tunables. Change them live; springs pick them up on their next move. */
  public readonly params: JellyParams;
  /** Ring points, x and y interleaved, ready for the renderer. */
  public readonly pts: Float32Array = new Float32Array(RING * 2);
  /** Overall opacity, 0 to 1. Use `fadeTo` to change it smoothly. */
  public opacity = 1;
  /** False until the first `place`. */
  public ready = false;
  /**
   * A box the body melts into and isn't drawn inside: the trigger a
   * popover grows out of (neck.ts). Unattached, it does nothing.
   */
  public readonly neck: Neck;
  /** How far the renderer rounds the ring out, in px (`BodyOptions.round`). */
  public readonly round: number;

  private readonly radius: number | undefined;
  private readonly reducedMotion: boolean;
  private readonly edges: Edges;
  private readonly ring: SurfaceRing = new SurfaceRing(RING);
  private opacityGoal = 1;
  private fadeRate = FADE_RATE;
  private restWidth = 0;
  private home: Rect | null = null;
  private pointer: Point | null = null;
  private hover = 0;
  private time = 0;

  public constructor(options: BodyOptions = {}) {
    this.params = { ...DEFAULT_PARAMS, ...options.params };
    this.radius = options.radius;
    this.round = options.round ?? ROUND;
    this.reducedMotion = options.reducedMotion ?? prefersReducedMotion();
    this.edges = new Edges(this.params, this.reducedMotion);
    this.neck = new Neck(this.reducedMotion);
  }

  /** The current top and bottom edges, for the tint gradient. */
  public get yRange(): [number, number] {
    return [this.edges.top.position, this.edges.bottom.position];
  }

  /** Where the body lives when idle, or null before the first `place`. */
  public get rest(): Rect | null {
    return this.home;
  }

  /** Where the edges are now, mid-move or not (`rest` is where they're heading). */
  public get extent(): Rect {
    const { left, right, top, bottom } = this.edges;
    return { left: left.position, right: right.position, top: top.position, bottom: bottom.position };
  }

  /**
   * Moves the whole body by `dx` and `dy` as it is, mid-wobble: its edges,
   * where they're heading, its ring, its neck and its pointer. Use it when the
   * container the body measures from moves, so the jelly stays where it was
   * on screen (a right-aligned button whose label gets shorter).
   */
  public shift(dx: number, dy: number): void {
    if (this.home === null) {
      return;
    }
    this.home = shiftRect(this.home, dx, dy);
    this.edges.shift(dx, dy);
    this.ring.shift(dx, dy);
    this.neck.shift(dx, dy);
    if (this.pointer !== null) {
      this.pointer = { x: this.pointer.x + dx, y: this.pointer.y + dy };
    }
    shiftPoints(this.pts, dx, dy);
  }

  /** Soft walls on the left and right: the body squashes against them. */
  public setBounds(min: number, max: number): void {
    this.edges.setBounds(min, max);
  }

  /** Puts the body somewhere instantly: the first paint, or after a resize. */
  public place(rect: Rect): void {
    this.home = rect;
    this.edges.jumpTo(rect);
    this.restWidth = rect.right - rect.left;
    this.ring.reset();
    this.pose();
  }

  /** A press on another target: the leading edge tugs toward it. */
  public pressToward(target: Rect): void {
    if (this.home !== null) {
      this.edges.pressToward(this.home, target);
    }
  }

  /** A press on the body itself: squish. */
  public pressInPlace(): void {
    this.edges.poke.goal = 1;
  }

  /**
   * Lets go: springs to `target`, or back home when it's null. A `target` the
   * body is already heading for doesn't restart the move, so callers can pass
   * the same box twice.
   */
  public release(target: Rect | null): void {
    this.edges.poke.goal = 0;
    if (this.home === null) {
      return;
    }
    if (target !== null && sameRect(target, this.home)) {
      this.settleUnlessAimed(this.home);
    } else if (target === null) {
      this.edges.settleAt(this.home);
    } else {
      this.edges.moveTo(this.home, target);
      this.home = target;
    }
  }

  /** Moves straight to a new target, as a keyboard press or back/forward does. */
  public moveTo(target: Rect): void {
    this.release(target);
  }

  /** Grows or shrinks to a rectangle, every edge springing on its own (popovers). */
  public morphTo(target: Rect): void {
    this.edges.morphTo(target);
    this.restWidth = target.right - target.left;
    this.home = target;
  }

  /** Eases opacity toward `goal`, at roughly `rate` per second. */
  public fadeTo(goal: number, rate: number = FADE_RATE): void {
    this.opacityGoal = goal;
    this.fadeRate = rate;
    if (this.reducedMotion) {
      this.opacity = goal;
    }
  }

  /** The pointer, in the body's coordinates, or null when it leaves. */
  public setPointer(point: Point | null): void {
    this.pointer = point;
  }

  /** True when nothing is moving and nothing will move on its own. */
  public isAsleep(): boolean {
    if (this.home === null) {
      return true;
    }
    if (!this.ready) {
      return false;
    }
    const idle = this.reducedMotion || this.params.breathe === 0;
    // A pointer resting on the body doesn't keep it awake once its lean has
    // eased in: `setPointer` changes it, and the owner wakes the surface then.
    return (
      idle &&
      Math.abs(this.hover - this.hoverGoal()) <= AWAKE &&
      Math.abs(this.opacity - this.opacityGoal) <= OPACITY_STILL &&
      this.edges.isStill() &&
      this.ring.isStill() &&
      this.neck.isStill()
    );
  }

  /** Advances the simulation by `dt` seconds. The stage calls this with a fixed step. */
  public step(dt: number): void {
    if (this.home === null) {
      return;
    }
    this.move(this.home, dt);
    const { edges, params, restWidth, reducedMotion, round } = this;
    const box = goalBox({ edges, params, restWidth, reducedMotion, round });
    this.shape(box);
    const frame = { params, motion: reducedMotion ? 0 : 1, centerX: (box.left + box.right) / 2, dt };
    this.ring.step({ ...frame, halfWidth: (box.right - box.left) / 2 }, this.pts);
    this.ready = true;
  }

  // Lays the ring on the goal shape where the edges are now, without a step,
  // so a body can be drawn where it was just placed. Left to its first step,
  // that step came a whole frame later: on a slow device (CI's software
  // WebKit, at about 5 fps) a popover's drop was never drawn, and its first
  // drawn frame was most of the way to the panel. The next step goes on
  // exactly as it would have: the ring has no goal velocity yet either way.
  private pose(): void {
    const { edges, params, restWidth, reducedMotion, round } = this;
    this.shape(goalBox({ edges, params, restWidth, reducedMotion, round }));
    this.ring.pose(this.pts);
    this.ready = true;
  }

  // Only a press can have pulled the edges away from where they're heading.
  private settleUnlessAimed(home: Rect): void {
    if (!this.edges.isAimedAt(home)) {
      this.edges.settleAt(home);
    }
  }

  // The edges, the neck, and everything that eases.
  private move(home: Rect, dt: number): void {
    this.edges.step(dt, this.restWidth);
    this.neck.step(dt);
    this.ease(home, dt);
  }

  private ease(home: Rect, dt: number): void {
    this.time += dt;
    this.opacity = ease(this.opacity, this.opacityGoal, dt * this.fadeRate);
    this.restWidth = ease(this.restWidth, home.right - home.left, dt * REST_RATE);
    this.hover = ease(this.hover, this.hoverGoal(), dt * HOVER_RATE);
  }

  private hoverGoal(): number {
    return this.pointer !== null && !this.reducedMotion ? 1 : 0;
  }

  private shape(box: GoalBox): void {
    const { goals } = this.ring;
    traceGoal(box, { radius: this.radius, round: this.round }, goals);
    breathe(goals, this.reducedMotion ? 0 : this.params.breathe, this.time);
    if (this.pointer !== null && this.hover > AWAKE) {
      reach(goals, { pointer: this.pointer, strength: this.hover, params: this.params });
    }
  }
}
