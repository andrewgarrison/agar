'use client';

import { VisuallyHidden } from '@agar/react/visually-hidden';
import type { JSX } from 'react';
import { useCallback, useEffect, useSyncExternalStore } from 'react';

const KEY = 'agar-theme';
const DARK = '(prefers-color-scheme: dark)';

type Theme = 'light' | 'dark';

function isTheme(value: string | null | undefined): value is Theme {
  return value === 'light' || value === 'dark';
}

/** The theme showing: `data-theme` on `<html>` if it's set, or else the OS's. */
function currentTheme(): Theme {
  const chosen = document.documentElement.dataset.theme;
  if (isTheme(chosen)) {
    return chosen;
  }
  return matchMedia(DARK).matches ? 'dark' : 'light';
}

function serverTheme(): undefined {
  return undefined;
}

function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] });
  const query = matchMedia(DARK);
  query.addEventListener('change', onChange);
  return (): void => {
    observer.disconnect();
    query.removeEventListener('change', onChange);
  };
}

/** Switches the docs between light and dark, through `data-theme` on `<html>`, and remembers the choice. */
export function ThemeToggle(): JSX.Element {
  const theme = useSyncExternalStore<Theme | undefined>(subscribe, currentTheme, serverTheme);

  // Bring back a theme chosen on an earlier visit.
  useEffect(() => {
    const stored = localStorage.getItem(KEY);
    if (isTheme(stored)) {
      document.documentElement.dataset.theme = stored;
    }
  }, []);

  const toggle = useCallback((): void => {
    const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem(KEY, next);
  }, []);

  return (
    <button type="button" className="icon-button" aria-pressed={theme === 'dark'} onClick={toggle}>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18">
        <path fill="currentColor" d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a7 7 0 0 0 10.7 10.7Z" />
      </svg>
      <VisuallyHidden>Dark theme</VisuallyHidden>
    </button>
  );
}
