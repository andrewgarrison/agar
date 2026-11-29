// Points round a rounded rectangle: evenly spaced, or with a share kept for
// each corner, so a big panel's corners stay round.

/** A point on a shape's outline and its outward unit normal. */
export interface SurfacePoint {
  x: number;
  y: number;
  nx: number;
  ny: number;
}

export interface RoundedRect {
  centerX: number;
  centerY: number;
  halfWidth: number;
  halfHeight: number;
  /** Corner radius. Must be at least 1 and at most the smaller half-size. */
  radius: number;
}

// One stretch of the outline. A line (radius 0) starts at the origin and runs
// clockwise; an arc is centred on it. Either way `angle` is the outward normal
// where the segment starts, and an arc's normal turns with it.
interface Segment {
  originX: number;
  originY: number;
  angle: number;
  radius: number;
  length: number;
}

const QUARTER: number = Math.PI / 2;

// Clockwise on screen (y down) from the top centre.
function segments({ centerX: cx, centerY: cy, halfWidth: hw, halfHeight: hh, radius }: RoundedRect): Segment[] {
  const sx = hw - radius;
  const sy = hh - radius;
  const arc = QUARTER * radius;
  return [
    { originX: cx, originY: cy - hh, angle: -QUARTER, radius: 0, length: sx },
    { originX: cx + sx, originY: cy - sy, angle: -QUARTER, radius, length: arc },
    { originX: cx + hw, originY: cy - sy, angle: 0, radius: 0, length: 2 * sy },
    { originX: cx + sx, originY: cy + sy, angle: 0, radius, length: arc },
    { originX: cx + sx, originY: cy + hh, angle: QUARTER, radius: 0, length: 2 * sx },
    { originX: cx - sx, originY: cy + sy, angle: QUARTER, radius, length: arc },
    { originX: cx - hw, originY: cy + sy, angle: Math.PI, radius: 0, length: 2 * sy },
    { originX: cx - sx, originY: cy - sy, angle: Math.PI, radius, length: arc },
    { originX: cx - sx, originY: cy - hh, angle: -QUARTER, radius: 0, length: sx },
  ];
}

function place(segment: Segment, distance: number, out: SurfacePoint): void {
  const isArc = segment.radius > 0;
  const angle = segment.angle + (isArc ? distance / segment.radius : 0);
  const run = isArc ? 0 : distance;
  out.nx = Math.cos(angle);
  out.ny = Math.sin(angle);
  // A line runs along its normal turned a quarter clockwise: (-ny, nx).
  out.x = segment.originX + segment.radius * out.nx - run * out.ny;
  out.y = segment.originY + segment.radius * out.ny + run * out.nx;
}

// How much more an arc's length counts than a line's, so each corner gets
// at least `cornerPoints` of the `count` points. 1 when it would anyway.
function arcWeight(path: readonly Segment[], count: number, cornerPoints: number): number {
  const corners = 4;
  const arc = path.find((segment) => segment.radius > 0)?.length ?? 0;
  const lines = path.reduce((sum, segment) => sum + (segment.radius > 0 ? 0 : segment.length), 0);
  const spare = count - corners * cornerPoints;
  if (cornerPoints <= 0 || arc <= 0 || spare <= 0) {
    return 1;
  }
  return Math.max(1, (cornerPoints * lines) / (arc * spare));
}

interface WeightedPath {
  readonly path: readonly Segment[];
  /** How much more an arc's length counts than a line's. */
  readonly weight: number;
}

// Places a point `distance` along the path, where arcs count `weight` times their length.
function placeAlong({ path, weight }: WeightedPath, distance: number, out: SurfacePoint): void {
  let rest = distance;
  for (const segment of path) {
    const scale = segment.radius > 0 ? weight : 1;
    const length = segment.length * scale;
    if (rest <= length) {
      place(segment, rest / scale, out);
      return;
    }
    rest -= length;
  }
}

/**
 * Writes `points.length` points round `rect`, clockwise on screen from the
 * top centre. They're evenly spaced, except that each corner gets at least
 * `cornerPoints` of them: the lines between take what's left.
 */
export function traceRoundedRect(rect: RoundedRect, points: readonly SurfacePoint[], cornerPoints = 0): void {
  const path = segments(rect);
  const weight = arcWeight(path, points.length, cornerPoints);
  const perimeter = path.reduce((sum, segment) => sum + segment.length * (segment.radius > 0 ? weight : 1), 0);
  for (const [index, point] of points.entries()) {
    placeAlong({ path, weight }, (index / points.length) * perimeter, point);
  }
}
