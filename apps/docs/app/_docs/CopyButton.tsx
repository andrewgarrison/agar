'use client';

import { VisuallyHidden } from '@agar/react/visually-hidden';
import type { JSX } from 'react';
import { useCallback, useEffect, useState, useTransition } from 'react';

const SHOW_COPIED_MS = 2000;

interface CopyButtonProps {
  /** What to copy. */
  readonly text: string;
  /** The button's label. */
  readonly label: string;
  readonly className?: string;
}

/** Copies some text, and says so for a couple of seconds. */
export function CopyButton({ text, label, className = 'copy-button' }: CopyButtonProps): JSX.Element {
  const [copied, setCopied] = useState(false);

  const [, startTransition] = useTransition();

  useEffect(() => {
    const timer = copied
      ? setTimeout(() => {
          setCopied(false);
        }, SHOW_COPIED_MS)
      : undefined;
    return (): void => {
      clearTimeout(timer);
    };
  }, [copied]);

  const onClick = useCallback((): void => {
    startTransition(async () => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
      } catch {
        // The browser refused the clipboard, so the label stays as it was.
      }
    });
  }, [text]);

  return (
    <>
      <button type="button" className={className} data-copied={copied || undefined} onClick={onClick}>
        {copied ? 'Copied' : label}
      </button>
      <VisuallyHidden>
        <output>{copied ? 'Copied' : ''}</output>
      </VisuallyHidden>
    </>
  );
}
