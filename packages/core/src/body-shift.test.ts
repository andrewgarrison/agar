// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { JellyBody } from './body';
import type { Rect } from './geometry';
import { STEP } from './params';

const HOME: Rect = { left: 0, right: 60, top: 0, bottom: 30 };
const AWAY: Rect = { left: 200, right: 260, top: 0, bottom: 30 };
const DX = 52;
const DY = 7;

function simulate(body: JellyBody, seconds: number): void {
  for (let elapsed = 0; elapsed < seconds; elapsed += STEP) {
    body.step(STEP);
  }
}

function along(rect: Rect): Rect {
  return { left: rect.left + DX, right: rect.right + DX, top: rect.top + DY, bottom: rect.bottom + DY };
}

function placedAt(rect: Rect): JellyBody {
  const body = new JellyBody({ reducedMotion: false, params: { breathe: 0 } });
  body.place(rect);
  return body;
}

function simulateBoth([first, second]: readonly [JellyBody, JellyBody], seconds: number): void {
  simulate(first, seconds);
  simulate(second, seconds);
}

// Two bodies morphing the same way, one of them DX and DY further on.
function pair(): [JellyBody, JellyBody] {
  const shifted = placedAt(HOME);
  const there = placedAt(along(HOME));
  shifted.morphTo(AWAY);
  there.morphTo(along(AWAY));
  simulateBoth([shifted, there], 0.05);
  return [shifted, there];
}

// The largest gap between two bodies' ring points, in px.
function apart(first: JellyBody, second: JellyBody): number {
  return Math.max(...first.pts.map((value, index) => Math.abs(value - (second.pts[index] ?? Number.NaN))));
}

describe('shifting a body', () => {
  it('moves it as it is, mid-move, as if it had always been there', () => {
    expect.assertions(4);
    const [shifted, there] = pair();
    shifted.shift(DX, DY);
    expect(shifted.rest).toStrictEqual(along(AWAY));
    expect(apart(shifted, there)).toBeLessThan(0.01);
    // It carries on exactly as the other does: the ring sees no jolt.
    simulateBoth([shifted, there], 0.1);
    expect(apart(shifted, there)).toBeLessThan(0.01);
    simulateBoth([shifted, there], 0.5);
    expect(apart(shifted, there)).toBeLessThan(0.01);
  });

  it('reports where its edges are now, as well as where they are heading', () => {
    expect.assertions(3);
    const body = placedAt(HOME);
    body.morphTo(AWAY);
    expect(body.extent).toStrictEqual(HOME);
    expect(body.rest).toStrictEqual(AWAY);
    simulate(body, 2);
    expect(body.extent.left).toBeCloseTo(AWAY.left, 1);
  });
});
