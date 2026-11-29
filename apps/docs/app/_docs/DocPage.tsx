import type { JSX } from 'react';

import { Markdown } from './Markdown';
import { headingsOf, toAgentMarkdown } from './md';
import { PageActions } from './PageActions';
import { Pager } from './Pager';
import type { DocPage as Page } from './pages';
import { markdownOf, markdownPathOf } from './pages';
import { Toc } from './Toc';

interface DocPageProps {
  readonly page: Page;
}

/** A docs page: its title, lead and actions, its body, and its table of contents. */
export function DocPage({ page }: DocPageProps): JSX.Element {
  const markdown = markdownOf(page);
  return (
    <div className="doc-layout">
      <article className="doc">
        <header className="doc-header">
          <p className="eyebrow">{page.group}</p>
          <h1>{page.title}</h1>
          <p className="lead">{page.description}</p>
          <PageActions markdown={toAgentMarkdown(page)} href={markdownPathOf(page)} />
        </header>
        <Markdown markdown={markdown} />
        <Pager page={page} />
      </article>
      <aside className="doc-aside">
        <Toc headings={headingsOf(markdown)} />
      </aside>
    </div>
  );
}
