// A neck: a second rounded box a body's ring melts into, so the body and
// the box are drawn as one shape (a smooth union in the shader). A popover
// grows out of its trigger this way: the panel swells out of the button's
// glass, holds on by a neck that thins to a thread and snaps, and closing
// plays it backwards. After bilalgursen/liquid-glass's gooey popup (MIT).
//
// The box is also a mask: nothing of the body is drawn inside it, so a body
// that starts on its trigger comes out of the trigger's edge instead of
// covering its label. The trigger draws its own glass there.

import type { Rect } from './geometry';
import { shiftRect } from './geometry';

/** How the neck looks this frame, for the renderer. */
export interface NeckShape {
  /** The box the body melts into, and its corner radius. */
  readonly box: Rect;
  readonly radius: number;
  /**
   * How soft the union is, in px: how far apart the body and the box can be
   * and still be joined. 0 is no neck, only the mask.
   */
  readonly softness: number;
  /**
   * Where the neck gathers: the softness falls off from this line (across
   * the gap between them), so a thinning bridge narrows into a neck there.
   */
  readonly waist: { readonly x: number; readonly y: number; readonly width: number; readonly vertical: boolean };
}

export interface NeckOptions {
  /** The box's corner radius. Defaults to a pill. */
  radius?: number;
  /**
   * Seconds to hold on before it thins and snaps by itself, as an opening
   * does. Leave it out to hold on until `detach` (a closing).
   */
  holdFor?: number;
  /**
   * Keep the box as a mask once the neck has snapped, as a closing does:
   * the body ends up inside it. Otherwise the box goes with the neck.
   */
  keepMask?: boolean;
}

/** The neck's softness at full strength, in px: the size of the curves where the two meet. */
const SOFTNESS = 30;
/** Strength per second as it forms, and as it thins after letting go. */
const ATTACH_RATE = 9;
const SNAP_RATE = 3.2;
/**
 * How wide the neck is, as a share of the narrower of the two: at full
 * strength it holds on across most of the join, and it pinches toward the
 * middle as it thins, so it breaks there.
 */
const WAIST_HELD = 0.55;
const WAIST_PINCHED = 0.1;
const MIN_WAIST = 6;
const STILL = 0.001;

export class Neck {
  private readonly reducedMotion: boolean;
  /** 0 (gone) to 1 (fully joined). */
  private strength = 0;
  private goal = 0;
  private box: Rect | null = null;
  private radius = 0;
  private hold = Infinity;
  private keepMask = false;

  /** Under reduced motion there's no neck to stretch: only the mask. */
  public constructor(reducedMotion: boolean) {
    this.reducedMotion = reducedMotion;
  }

  /** Joins the body to `box`. The neck forms quickly, and holds on. */
  public attach(box: Rect, options: NeckOptions = {}): void {
    this.box = box;
    this.radius = options.radius ?? Math.min(box.right - box.left, box.bottom - box.top) / 2;
    this.goal = 1;
    this.hold = options.holdFor ?? Infinity;
    this.keepMask = options.keepMask ?? false;
  }

  /** Starts it in place, at full strength: the body is already on the box. */
  public attachAtOnce(box: Rect, options: NeckOptions = {}): void {
    this.attach(box, options);
    this.strength = 1;
  }

  /** Lets go: the neck thins and snaps, and then the box and its mask are gone (see `keepMask`). */
  public detach(): void {
    this.goal = 0;
    this.hold = Infinity;
  }

  /** Moves the box by `dx` and `dy`, with the body (`JellyBody.shift`). */
  public shift(dx: number, dy: number): void {
    if (this.box !== null) {
      this.box = shiftRect(this.box, dx, dy);
    }
  }

  /** Removes the box and the mask. */
  public clear(): void {
    this.box = null;
    this.strength = 0;
    this.goal = 0;
  }

  public isStill(): boolean {
    return this.hold === Infinity && Math.abs(this.strength - this.goal) <= STILL;
  }

  public step(dt: number): void {
    this.countDown(dt);
    this.strengthen(dt);
  }

  // Lets go once it has held on for as long as it was asked to.
  private countDown(dt: number): void {
    if (this.hold !== Infinity) {
      this.hold -= dt;
      if (this.hold <= 0) {
        this.detach();
      }
    }
  }

  private strengthen(dt: number): void {
    if (this.goal > this.strength) {
      this.strength = Math.min(this.goal, this.strength + (this.goal - this.strength) * Math.min(1, ATTACH_RATE * dt));
      this.strength = this.goal - this.strength <= STILL ? this.goal : this.strength;
    } else {
      // Letting go thins it at a steady pace, so it narrows to a thread before it breaks.
      this.strength = Math.max(this.goal, this.strength - SNAP_RATE * dt);
      if (this.strength <= 0 && !this.keepMask) {
        this.box = null;
      }
    }
  }

  /** The neck to draw, or null when there's no box. `body` is the ring's bounding box. */
  public shape(body: Rect): NeckShape | null {
    const { box } = this;
    if (box === null) {
      return null;
    }
    // Squared: it thins slowly at first, then quickly to a thread.
    const softness = this.reducedMotion ? 0 : SOFTNESS * this.strength * this.strength;
    return { box, radius: this.radius, softness, waist: this.waist(box, body) };
  }

  // Where the neck gathers: across the gap between the box and the body, as
  // wide as most of the join while it holds, pinching as it thins.
  private waist(box: Rect, body: Rect): NeckShape['waist'] {
    const left = Math.max(box.left, body.left);
    const right = Math.min(box.right, body.right);
    const top = Math.max(box.top, body.top);
    const bottom = Math.min(box.bottom, body.bottom);
    // The gap runs up and down when the two overlap side to side more than up and down.
    const vertical = right - left >= bottom - top;
    const across = vertical
      ? Math.min(box.right - box.left, body.right - body.left)
      : Math.min(box.bottom - box.top, body.bottom - body.top);
    return {
      x: right > left ? (left + right) / 2 : (box.left + box.right) / 2,
      y: bottom > top ? (top + bottom) / 2 : (box.top + box.bottom) / 2,
      width: Math.max(MIN_WAIST, across * (WAIST_PINCHED + (WAIST_HELD - WAIST_PINCHED) * this.strength)),
      vertical,
    };
  }
}
