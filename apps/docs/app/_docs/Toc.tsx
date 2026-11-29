'use client';

import type { JSX } from 'react';
import { useEffect, useState } from 'react';

import type { Heading } from './md';

interface TocProps {
  readonly headings: readonly Heading[];
}

// A heading counts as current once it's in the top third of the viewport.
const ROOT_MARGIN = '0px 0px -66% 0px';

/** The page's headings, marking the section you're reading. */
export function Toc({ headings }: TocProps): JSX.Element | null {
  const [current, setCurrent] = useState<string | undefined>(headings[0]?.id);

  useEffect(() => {
    const elements = headings
      .map((heading) => document.querySelector(`#${CSS.escape(heading.id)}`))
      .filter((element) => element !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.findLast((entry) => entry.isIntersecting);
        if (visible) {
          setCurrent(visible.target.id);
        }
      },
      { rootMargin: ROOT_MARGIN },
    );
    for (const element of elements) {
      observer.observe(element);
    }
    return (): void => {
      observer.disconnect();
    };
  }, [headings]);

  if (headings.length === 0) {
    return null;
  }
  return (
    <nav aria-label="On this page" className="toc">
      <p className="nav-heading">On this page</p>
      <ul>
        {headings.map((heading) => (
          <li key={heading.id} data-depth={heading.depth}>
            <a href={`#${heading.id}`} aria-current={heading.id === current ? 'location' : undefined}>
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
