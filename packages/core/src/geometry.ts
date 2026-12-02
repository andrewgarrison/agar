/** A rectangle by its edges, in CSS px. */
export interface Rect {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

// Edges closer than this, in px, are in the same place.
const SAME_EDGE = 0.5;

/** Whether two rectangles are the same box, give or take half a pixel. */
export function sameRect(from: Rect, to: Rect): boolean {
  return (
    Math.abs(from.left - to.left) < SAME_EDGE &&
    Math.abs(from.right - to.right) < SAME_EDGE &&
    Math.abs(from.top - to.top) < SAME_EDGE &&
    Math.abs(from.bottom - to.bottom) < SAME_EDGE
  );
}

/** Px on each side of a box. */
export interface Insets {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** No insets. */
export const NO_INSETS: Readonly<Insets> = Object.freeze({ left: 0, right: 0, top: 0, bottom: 0 });

/** `rect` moved by `dx` and `dy`. */
export function shiftRect(rect: Rect, dx: number, dy: number): Rect {
  return { left: rect.left + dx, right: rect.right + dx, top: rect.top + dy, bottom: rect.bottom + dy };
}

export interface Point {
  x: number;
  y: number;
}
