import type { CSSProperties } from 'react';
import type { BundledLanguage } from 'shiki';
import { codeToTokens } from 'shiki';

export type TokenStyle = CSSProperties & Record<`--${string}`, string | undefined>;

export interface CodeToken {
  /** Unique within the block, for React keys. */
  readonly id: string;
  readonly content: string;
  /** Its colour in each theme, as `--light` and `--dark`. */
  readonly style: TokenStyle;
}

export interface CodeLine {
  readonly id: string;
  readonly tokens: readonly CodeToken[];
}

// GitHub's light theme greys comments to 4.27:1 on the code background, under
// WCAG's 4.5:1. Its darker grey keeps them readable.
const LIGHT_COLOURS: Readonly<Record<string, string>> = { '#6E7781': '#57606A' };

function lightColour(colour: string | undefined): string | undefined {
  return colour === undefined ? undefined : (LIGHT_COLOURS[colour.toUpperCase()] ?? colour);
}

const LANGS: ReadonlySet<string> = new Set<BundledLanguage>(['tsx', 'ts', 'css', 'bash', 'html', 'json']);

function isLang(lang: string): lang is BundledLanguage {
  return LANGS.has(lang);
}

/** Highlights code at build time, with a colour for each theme. Unknown languages come back plain. */
export async function highlight(code: string, lang: string): Promise<CodeLine[]> {
  const { tokens } = await codeToTokens(code, {
    lang: isLang(lang) ? lang : 'text',
    themes: { light: 'github-light-default', dark: 'github-dark-default' },
    defaultColor: false,
  });
  return tokens.map((line, row) => ({
    id: `${row}`,
    tokens: line.map((token) => ({
      id: `${row}:${token.offset}`,
      content: token.content,
      style: {
        '--light': lightColour(token.htmlStyle?.['--shiki-light']),
        '--dark': token.htmlStyle?.['--shiki-dark'],
      },
    })),
  }));
}
