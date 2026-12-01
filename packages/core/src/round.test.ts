// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { JellyBody } from './body';
import type { Rect } from './geometry';
import { ROUND } from './params';

// A 16px box with 5px corners: smaller than a circle 2 × ROUND across.
const SMALL: Rect = { left: 0, right: 16, top: 0, bottom: 16 };
const CENTRE = 8;

function points(body: JellyBody): { x: number; y: number }[] {
  const xs = body.pts.filter((_, index) => index % 2 === 0);
  const ys = body.pts.filter((_, index) => index % 2 === 1);
  return [...xs].map((x, index) => ({ x, y: ys.at(index) ?? Number.NaN }));
}

// The ring's bounding box, grown back out by the body's rounding, as the renderer draws it.
function drawnBox(body: JellyBody): number[] {
  const ring = points(body);
  const xs = ring.map((point) => point.x);
  const ys = ring.map((point) => point.y);
  const edges = [
    Math.min(...xs) - body.round,
    Math.max(...xs) + body.round,
    Math.min(...ys) - body.round,
    Math.max(...ys) + body.round,
  ];
  return edges.map((edge) => Math.round(edge * 10) / 10);
}

// How far the ring reaches from the box's centre toward its corners.
function cornerReach(body: JellyBody): number {
  return Math.max(...points(body).map((point) => Math.hypot(point.x - CENTRE, point.y - CENTRE)));
}

function smallBody(round?: number): JellyBody {
  const options = { reducedMotion: false, radius: 5, params: { breathe: 0 } };
  const body = new JellyBody(round === undefined ? options : { ...options, round });
  body.place(SMALL);
  return body;
}

describe('a body’s rounding', () => {
  it('is ROUND unless the body is given its own', () => {
    expect.assertions(2);
    expect(new JellyBody().round).toBe(ROUND);
    expect(new JellyBody({ round: 4 }).round).toBe(4);
  });

  // A checkbox's box needs less rounding to keep its size and corners.
  it('lets a small box keep its size', () => {
    expect.assertions(1);
    expect(drawnBox(smallBody(4))).toStrictEqual([0, 16, 0, 16]);
  });

  // The ring, inset by 4, reaches further toward the corners than the 4px a
  // circle's would. With ROUND, the ring shrinks to a dot, drawn as a circle.
  it('lets a small box keep square corners', () => {
    expect.assertions(2);
    expect(cornerReach(smallBody(4))).toBeGreaterThan(5);
    expect(cornerReach(smallBody())).toBeLessThan(2);
  });
});
