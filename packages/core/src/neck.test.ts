// @vitest-environment node
import { describe, expect, it } from 'vitest';

import type { Rect } from './geometry';
import { Neck } from './neck';
import { STEP } from './params';

const TRIGGER: Rect = { left: 0, right: 120, top: 0, bottom: 40 };
const PANEL: Rect = { left: -40, right: 200, top: 50, bottom: 300 };

// The neck's softness against the panel; 0 when there's no neck.
function softness(neck: Neck): number {
  return neck.shape(PANEL)?.softness ?? 0;
}

function waistWidth(neck: Neck): number {
  return neck.shape(PANEL)?.waist.width ?? 0;
}

function run(neck: Neck, seconds: number): void {
  for (let time = 0; time < seconds; time += STEP) {
    neck.step(STEP);
  }
}

describe(Neck, () => {
  it('draws nothing until attached', () => {
    expect.assertions(1);
    expect(new Neck(false).shape(PANEL)).toBeNull();
  });

  it('holds on at full strength, then thins', () => {
    expect.assertions(3);
    const neck = new Neck(false);
    neck.attachAtOnce(TRIGGER, { holdFor: 0.2 });
    run(neck, 0.1);
    const held = softness(neck);
    run(neck, 0.2);
    expect(held).toBeGreaterThan(20);
    expect(softness(neck)).toBeGreaterThan(0);
    expect(softness(neck)).toBeLessThan(held);
  });

  it('snaps after it thins, taking its mask with it', () => {
    expect.assertions(1);
    const neck = new Neck(false);
    neck.attachAtOnce(TRIGGER, { holdFor: 0.2 });
    run(neck, 1.5);
    expect(neck.shape(PANEL)).toBeNull();
  });

  it('pinches toward the middle as it thins', () => {
    expect.assertions(1);
    const neck = new Neck(false);
    neck.attachAtOnce(TRIGGER, { holdFor: 0 });
    const wide = waistWidth(neck);
    run(neck, 0.2);
    expect(waistWidth(neck)).toBeLessThan(wide);
  });

  it('keeps its mask after letting go when asked, as a closing does', () => {
    expect.assertions(2);
    const neck = new Neck(false);
    neck.attach(TRIGGER, { holdFor: 0.1, keepMask: true });
    run(neck, 2);
    expect(neck.shape(PANEL)?.box).toStrictEqual(TRIGGER);
    expect(neck.shape(PANEL)?.softness).toBe(0);
  });

  it('forms gradually when attached from apart', () => {
    expect.assertions(2);
    const neck = new Neck(false);
    neck.attach(TRIGGER);
    expect(neck.shape(PANEL)?.softness).toBe(0);
    run(neck, 0.05);
    expect(neck.shape(PANEL)?.softness).toBeGreaterThan(0);
  });

  it('is still once it has settled, and not while it holds on', () => {
    expect.assertions(2);
    const neck = new Neck(false);
    neck.attachAtOnce(TRIGGER, { holdFor: 0.1 });
    expect(neck.isStill()).toBe(false);
    run(neck, 2);
    expect(neck.isStill()).toBe(true);
  });

  it('only masks under reduced motion', () => {
    expect.assertions(2);
    const neck = new Neck(true);
    neck.attachAtOnce(TRIGGER);
    expect(neck.shape(PANEL)?.softness).toBe(0);
    expect(neck.shape(PANEL)?.box).toStrictEqual(TRIGGER);
  });

  it('runs its neck across the gap between them', () => {
    expect.assertions(2);
    const neck = new Neck(false);
    neck.attachAtOnce(TRIGGER);
    expect(neck.shape(PANEL)?.waist.vertical).toBe(true);
    expect(neck.shape({ left: 130, right: 330, top: -20, bottom: 60 })?.waist.vertical).toBe(false);
  });
});
