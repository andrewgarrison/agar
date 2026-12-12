// The docs' content, as strings: every page's Markdown, and every demo's own
// source (see `turbopack.rules` in next.config.ts). Each text module's string is
// its default export. The glob's `import: 'default'` option would pick it, but
// Next 16.4.6 drops that option in production builds, so it's read here.
interface TextModule {
  readonly default: string;
}

const MARKDOWN = import.meta.glob<TextModule>('./content/*.md', { eager: true });
const DEMO_SOURCES = import.meta.glob<TextModule>('./demos/*.tsx', { query: '?raw', eager: true });

export type DocGroup = 'Get started' | 'Components' | 'Utilities';

export interface DocPage {
  /** The page's path without its slash: `button` is `/button`, and `index` is `/`. */
  readonly slug: string;
  readonly title: string;
  /** One sentence, for the page's lead, its meta description and llms.txt. */
  readonly description: string;
  readonly group: DocGroup;
}

/** Every page, in the order the sidebar and llms.txt list them. Each one's body is `content/<slug>.md`. */
export const PAGES: readonly DocPage[] = [
  {
    slug: 'index',
    title: 'Introduction',
    description: 'Accessible React components with soft-body jelly surfaces, built on UI SDK.',
    group: 'Get started',
  },
  {
    slug: 'installation',
    title: 'Installation',
    description: 'Install Agar, add its stylesheet and render your first component.',
    group: 'Get started',
  },
  {
    slug: 'theming',
    title: 'Theming',
    description: 'Light and dark themes, the accent colour, and recolouring the jelly, all in CSS.',
    group: 'Get started',
  },
  {
    slug: 'agents',
    title: 'Agents',
    description: 'Read these docs from an AI agent: llms.txt, and every page as Markdown.',
    group: 'Get started',
  },
  {
    slug: 'button',
    title: 'Button',
    description: 'Run an action, on jelly glass that squishes when pressed and breathes while its action runs.',
    group: 'Components',
  },
  {
    slug: 'checkbox',
    title: 'Checkbox',
    description: 'Check or uncheck a choice, alone or in a group, under a cap of jelly glass where grape wells up.',
    group: 'Components',
  },
  {
    slug: 'popover',
    title: 'Popover',
    description: 'Keep a small task beside the thing it belongs to, in a panel that grows out of its trigger.',
    group: 'Components',
  },
  {
    slug: 'radio',
    title: 'Radio',
    description: 'Pick one of a few choices, under caps of jelly glass where grape wells up in the one you pick.',
    group: 'Components',
  },
  {
    slug: 'select',
    title: 'Select',
    description: 'Pick one option from a list that drips out of its trigger, with a jelly that follows your choice.',
    group: 'Components',
  },
  {
    slug: 'switch',
    title: 'Switch',
    description: 'Turn a setting on or off, straight away, with a jelly thumb.',
    group: 'Components',
  },
  {
    slug: 'tabs',
    title: 'Tabs',
    description: 'Show one of several related sections at a time, with a jelly that springs to the selected tab.',
    group: 'Components',
  },
  {
    slug: 'visually-hidden',
    title: 'Visually hidden',
    description: 'Hide content visually while keeping it available to screen readers.',
    group: 'Utilities',
  },
];

export const GROUPS: readonly DocGroup[] = ['Get started', 'Components', 'Utilities'];

/** The page with this slug, if there is one. */
export function findPage(slug: string): DocPage | undefined {
  return PAGES.find((page) => page.slug === slug);
}

/** The page's body, in Markdown. `<Demo name="…" />` lines place live demos. */
export function markdownOf(page: DocPage): string {
  const markdown = MARKDOWN[`./content/${page.slug}.md`]?.default;
  if (markdown === undefined) {
    throw new Error(`No content/${page.slug}.md for the ${page.title} page.`);
  }
  return markdown;
}

/** The source of `demos/<name>.tsx`, shown under the demo and in the page's Markdown. */
export function demoSource(name: string): string | undefined {
  return DEMO_SOURCES[`./demos/${name}.tsx`]?.default;
}

/** The page's own address. */
export function pathOf(page: DocPage): string {
  return page.slug === 'index' ? '/' : `/${page.slug}`;
}

/** The address of the page's Markdown. */
export function markdownPathOf(page: DocPage): string {
  return `/${page.slug}.md`;
}
