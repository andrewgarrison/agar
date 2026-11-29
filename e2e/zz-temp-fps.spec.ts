// TEMP: measures the popover's frame rate on CI WebKit (to be removed).
import { test } from '@playwright/test';

const VARIANTS: Record<string, string> = {
  all: '',
  'no trigger jelly': '.agar-popover-trigger canvas{display:none!important}',
  'no trigger glass': '.agar-popover-trigger .agar-button-glass{display:none!important}',
  'no panel jelly': '.agar-popover > canvas{display:none!important}',
};

for (const [name, css] of Object.entries(VARIANTS)) {
  test(`TEMP fps: ${name}`, async ({ page, browserName }) => {
    test.skip(browserName !== 'webkit');
    await page.goto('/popover');
    await page.locator('.agar-popover-trigger[data-jelly="ready"]').first().waitFor();
    if (css) {
      await page.addStyleTag({ content: css });
    }
    const runs: number[] = [];
    for (let run = 0; run < 2; run += 1) {
      await page.getByRole('button', { name: 'What is agar?' }).click();
      runs.push(
        await page.evaluate(async () => {
          let frames = 0;
          const end = performance.now() + 2000;
          while (performance.now() < end) {
            await new Promise((resolve) => requestAnimationFrame(resolve));
            frames += 1;
          }
          return frames / 2;
        }),
      );
      await page.keyboard.press('Escape');
      await page.waitForTimeout(1500);
    }
    console.log(`TEMP fps [${name}]: ${runs.join(', ')}`);
  });
}
