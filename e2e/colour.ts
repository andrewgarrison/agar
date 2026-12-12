// Reads the jelly's colour back from a component's canvas.
import type { Locator } from '@playwright/test';

/** The jelly's colour at the middle of a component's canvas, as [red, green, blue, alpha] bytes. */
export async function middleColour(content: Locator): Promise<number[]> {
  const colour = await content.evaluate((element) => {
    const canvas = element.querySelector('canvas');
    const context = canvas?.getContext('2d');
    if (!canvas || !context) {
      throw new Error('no jelly canvas');
    }
    return [...context.getImageData(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), 1, 1).data];
  });
  return colour;
}

/** How far apart two colours are, in the largest channel's bytes. */
export function colourGap(from: readonly number[], to: readonly number[]): number {
  return Math.max(...to.map((channel, index) => Math.abs(channel - (from[index] ?? 0))));
}
