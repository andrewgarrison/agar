import { expect, test } from '@playwright/test';

import { expectNoA11yViolations } from './a11y';

// The pages without a component of their own. Each component's spec checks its page.
const GUIDES = ['/installation', '/theming', '/agents', '/visually-hidden'];

test.describe('docs pages', () => {
  for (const path of GUIDES) {
    test(`${path} has no accessibility violations`, async ({ page }) => {
      await page.goto(path);
      await expectNoA11yViolations(page);
    });
  }

  test('the sidebar marks the page you are on', async ({ page }) => {
    await page.goto('/switch');
    const nav = page.getByRole('navigation', { name: 'Docs' });
    await expect(nav.getByRole('link', { name: 'Switch' })).toHaveAttribute('aria-current', 'page');
    await nav.getByRole('link', { name: 'Tabs' }).click();
    await expect(page).toHaveURL(/\/tabs$/u);
    await expect(nav.getByRole('link', { name: 'Tabs' })).toHaveAttribute('aria-current', 'page');
  });

  test('on a narrow screen, the sidebar folds behind a menu button', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/switch');
    const menu = page.getByRole('button', { name: 'Menu' });
    const nav = page.getByRole('navigation', { name: 'Docs' });
    await expect(nav).toBeHidden();
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await nav.getByRole('link', { name: 'Popover' }).click();
    await expect(page).toHaveURL(/\/popover$/u);
    await expect(nav).toBeHidden();
  });

  test('a demo shows its source', async ({ page }) => {
    await page.goto('/switch');
    await page.getByText('Show code').click();
    await expect(page.getByText("import { Switch } from '@agar/react/switch';").first()).toBeVisible();
  });
});

test.describe('docs for agents', () => {
  test('llms.txt links every page’s Markdown', async ({ request, baseURL }) => {
    const response = await request.get('/llms.txt');
    expect(response.headers()['content-type']).toContain('text/plain');
    const text = await response.text();
    expect(text).toMatch(/^# Agar\n/u);
    for (const slug of [
      'index',
      'installation',
      'theming',
      'agents',
      'button',
      'checkbox',
      'popover',
      'radio',
      'select',
      'switch',
      'tabs',
    ]) {
      expect(text).toContain(`(${baseURL}/${slug}.md)`);
    }
  });

  test('every page is Markdown at its address plus .md, with demos as source', async ({ request }) => {
    const response = await request.get('/button.md');
    expect(response.headers()['content-type']).toContain('text/markdown');
    const text = await response.text();
    expect(text).toMatch(/^# Button\n\n> /u);
    expect(text).toContain('export function ButtonExamples()');
    expect(text).not.toContain('<Demo');
    // Links to other pages stay in Markdown.
    const homeResponse = await request.get('/index.md');
    const home = await homeResponse.text();
    expect(home).toContain('](/installation.md)');
  });

  test('a page asked for as Markdown answers in Markdown', async ({ request }) => {
    const markdown = await request.get('/tabs', { headers: { Accept: 'text/markdown' } });
    expect(markdown.headers()['content-type']).toContain('text/markdown');
    expect(await markdown.text()).toMatch(/^# Tabs\n/u);
    const html = await request.get('/tabs');
    expect(html.headers()['content-type']).toContain('text/html');
  });

  test('llms-full.txt has every page', async ({ request }) => {
    const response = await request.get('/llms-full.txt');
    const text = await response.text();
    for (const title of ['Introduction', 'Installation', 'Button', 'Popover', 'Switch', 'Tabs']) {
      expect(text).toContain(`# ${title}\n`);
    }
  });

  test('an unknown page has no Markdown', async ({ request }) => {
    const response = await request.get('/nope.md');
    expect(response.status()).toBe(404);
  });

  test('Copy page copies the page’s Markdown', async ({ page, context }, info) => {
    test.skip(info.project.name !== 'chromium', 'Only Chromium lets a test grant clipboard access.');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/switch');
    await page.getByRole('button', { name: 'Copy page' }).click();
    await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
    const copied = await page.evaluate(async () => {
      const text = await navigator.clipboard.readText();
      return text;
    });
    expect(copied).toMatch(/^# Switch\n/u);
  });
});
