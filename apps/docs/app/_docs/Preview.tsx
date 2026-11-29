import type { ComponentType, JSX } from 'react';

import { CodeBlock } from './CodeBlock';

interface PreviewProps {
  /** The live demo. */
  readonly Demo: ComponentType;
  /** Its source, shown under it. */
  readonly source: string;
}

/** A live demo on a stage, with its code under it. */
export function Preview({ Demo, source }: PreviewProps): JSX.Element {
  return (
    <div className="preview">
      <section className="preview-stage" aria-label="Examples">
        <Demo />
      </section>
      <details className="preview-code">
        <summary>Show code</summary>
        <CodeBlock code={source} lang="tsx" title="Example" />
      </details>
    </div>
  );
}
