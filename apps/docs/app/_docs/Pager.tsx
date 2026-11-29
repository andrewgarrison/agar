import Link from 'next/link';
import type { JSX } from 'react';

import type { DocPage } from './pages';
import { PAGES, pathOf } from './pages';

interface PagerProps {
  readonly page: DocPage;
}

/** Links to the pages before and after this one. */
export function Pager({ page }: PagerProps): JSX.Element {
  const index = PAGES.indexOf(page);
  const previous = PAGES[index - 1];
  const next = PAGES[index + 1];
  return (
    <nav aria-label="Pages" className="pager">
      {previous ? (
        <Link href={pathOf(previous)} className="pager-link" data-direction="previous">
          <span className="pager-label">Previous</span>
          {previous.title}
        </Link>
      ) : null}
      {next ? (
        <Link href={pathOf(next)} className="pager-link" data-direction="next">
          <span className="pager-label">Next</span>
          {next.title}
        </Link>
      ) : null}
    </nav>
  );
}
