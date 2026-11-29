// TEMP: measures frame rate on CI's WebKit with parts of the docs page turned off. To be removed.
import { expect, test } from '@playwright/test';

const BLUR = '.site-header{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}';
const VARIANTS: Record<string, string> = {
  baseline: '',
  noBlur: BLUR,
  noBlurStaticHeader: `${BLUR}.site-header{position:static!important}`,
  noBlurStaticSide: `${BLUR}.sidebar,.doc-aside{position:static!important}`,
  noBlurStaticAll: `${BLUR}.site-header,.sidebar,.doc-aside{position:static!important}`,
  noBlurHeaderLayer: `${BLUR}.site-header,.sidebar,.doc-aside{will-change:transform}`,
  canvasLayer: '.agar-jelly-canvas{will-change:transform}',
  noChrome: '.site-header,.sidebar,.doc-aside{display:none!important}',
};

for (const [name, css] of Object.entries(VARIANTS)) {
  test(`TEMP fps ${name}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'webkit', 'Only CI WebKit is slow.');
    await page.goto('/button');
    await expect(page.getByRole('button', { name: 'Publish' })).toHaveAttribute('data-jelly', 'ready');
    if (css) {
      await page.addStyleTag({ content: css });
    }
    await page.getByRole('button', { name: 'Save changes' }).focus();
    await page.keyboard.press('Enter');
    const fps = await page.evaluate(async () => {
      let frames = 0;
      const start = performance.now();
      await new Promise<void>((resolve) => {
        const tick = (): void => {
          frames += 1;
          if (performance.now() - start < 1200) {
            requestAnimationFrame(tick);
          } else {
            resolve();
          }
        };
        requestAnimationFrame(tick);
      });
      return frames / 1.2;
    });
    console.log(`TEMP-FPS ${name} ${fps.toFixed(1)}`);
  });
}
