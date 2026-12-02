import { outlinePath } from '@agar/core';

import type { Jelly } from './use-jelly';

// How far inside the cap's drawn outline the edge's line runs, in px: half
// its 1px width, so it lies just inside the glass.
const EDGE_INSET = 0.5;
// How far the well reaches past the control once it follows the cap, in px:
// room for the swell and the squish's bulge.
const WELL_REACH = 4;
// How far inside the cap's outline the well is clipped, in px, so the edge's
// line covers the clip's hard edge.
const WELL_INSET = 0.5;

// The cap's points, moved `by` px right and down.
function shifted(pts: Float32Array, by: number): Float32Array {
  return pts.map((value) => value + by);
}

// The well and the control's edge ride the cap: they swell, lean and squish
// with it, so the glass, the colour under it and its edge move as one. The
// well grows past the control to make room, and is clipped to the outline
// in its own coordinates. Until the first draw it keeps its CSS shape.
export function followCap(well: HTMLElement | null, edge: SVGPathElement | null, jelly: Jelly): void {
  const { body } = jelly;
  if (!body.ready) {
    return;
  }
  edge?.setAttribute('d', outlinePath(body.pts, EDGE_INSET, body.round));
  if (well !== null) {
    well.style.inset = `${-WELL_REACH}px`;
    well.style.clipPath = `path('${outlinePath(shifted(body.pts, WELL_REACH), WELL_INSET, body.round)}')`;
  }
}
