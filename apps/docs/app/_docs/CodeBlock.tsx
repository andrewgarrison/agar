import type { JSX } from 'react';

import { CopyButton } from './CopyButton';
import { highlight } from './highlight';

const LABELS: Readonly<Record<string, string>> = {
  tsx: 'TSX',
  ts: 'TypeScript',
  css: 'CSS',
  bash: 'Terminal',
  html: 'HTML',
};

interface CodeBlockProps {
  readonly code: string;
  readonly lang: string;
  /** Shown in the bar above the code. Defaults to the language. */
  readonly title?: string;
}

/** Highlighted code, in both themes, with a copy button. */
export async function CodeBlock({ code, lang, title }: CodeBlockProps): Promise<JSX.Element> {
  const text = code.trimEnd();
  const lines = await highlight(text, lang);
  return (
    <figure className="code">
      <figcaption className="code-bar">
        <span>{title ?? LABELS[lang] ?? lang}</span>
        <CopyButton text={text} label="Copy code" />
      </figcaption>
      <pre>
        <code>
          {lines.map((line) => (
            <span key={line.id} className="line">
              {line.tokens.map((token) => (
                <span key={token.id} style={token.style}>
                  {token.content}
                </span>
              ))}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
