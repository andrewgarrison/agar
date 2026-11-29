import type { DocGroup } from './pages';
import { GROUPS, PAGES, pathOf } from './pages';

export interface NavLink {
  readonly title: string;
  readonly href: string;
}

export interface NavGroup {
  readonly title: DocGroup;
  readonly links: readonly NavLink[];
}

/** The sidebar: every page, by group. */
export const NAV: readonly NavGroup[] = GROUPS.map((group) => ({
  title: group,
  links: PAGES.filter((page) => page.group === group).map((page) => ({ title: page.title, href: pathOf(page) })),
}));
