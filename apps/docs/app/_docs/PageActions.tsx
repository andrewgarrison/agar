import type { JSX } from 'react';

import { CopyButton } from './CopyButton';

interface PageActionsProps {
  /** The page as Markdown. */
  readonly markdown: string;
  /** Where the page's Markdown is served. */
  readonly href: string;
}

/** Copy the page as Markdown, or open it: for pasting into a chat, or handing to an agent. */
export function PageActions({ markdown, href }: PageActionsProps): JSX.Element {
  return (
    <div className="page-actions">
      <CopyButton text={markdown} label="Copy page" className="pill-button" />
      <a href={href} className="pill-button">
        View as Markdown
      </a>
    </div>
  );
}
