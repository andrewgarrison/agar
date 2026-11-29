import type { Token, Tokens } from 'marked';
import { marked } from 'marked';

import type { DocPage } from './pages';
import { demoSource, findPage, GROUPS, markdownOf, markdownPathOf, PAGES } from './pages';

/** A line that places a live demo: `<Demo name="button" />`. */
const DEMO = /^<Demo name="(?<name>[\w-]+)" \/>$/u;

/** The name of the demo an HTML block places, if it is a demo line. */
export function demoName(html: string): string | undefined {
  return DEMO.exec(html.trim())?.groups?.name;
}

/** A heading's anchor: lower case, words joined by hyphens. */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replaceAll(/['’]/gu, '')
    .replaceAll(/[^a-z0-9]+/gu, '-')
    .replaceAll(/^-|-$/gu, '');
}

interface TokenTypes {
  readonly heading: Tokens.Heading;
  readonly paragraph: Tokens.Paragraph;
  readonly text: Tokens.Text;
  readonly list: Tokens.List;
  readonly table: Tokens.Table;
  readonly code: Tokens.Code;
  readonly html: Tokens.HTML;
  readonly codespan: Tokens.Codespan;
  readonly strong: Tokens.Strong;
  readonly em: Tokens.Em;
  readonly link: Tokens.Link;
}

/** Narrows a token to its type. marked's own union can't, as it ends with a catch-all. */
export function isToken<Type extends keyof TokenTypes>(token: Token, type: Type): token is TokenTypes[Type] {
  return token.type === type;
}

/** A token's child tokens, if it has any. */
export function childTokens(token: Token): readonly Token[] | undefined {
  if (isToken(token, 'text') || isToken(token, 'strong') || isToken(token, 'em') || isToken(token, 'link')) {
    return token.tokens;
  }
  return isToken(token, 'heading') || isToken(token, 'paragraph') ? token.tokens : undefined;
}

/** The plain text of some inline tokens. */
export function plainText(tokens: readonly Token[]): string {
  return tokens
    .map((token) => {
      const children = childTokens(token);
      if (children) {
        return plainText(children);
      }
      return isToken(token, 'codespan') || isToken(token, 'text') ? token.text : '';
    })
    .join('');
}

export interface Keyed {
  /** Where the token starts in its parent's source: unique among its siblings. */
  readonly key: string;
  readonly token: Token;
}

/** Tokens with a stable React key each, from where they start. */
export function keyed(tokens: readonly Token[]): Keyed[] {
  let offset = 0;
  return tokens.map((token) => {
    const key = `${offset}`;
    offset += token.raw.length;
    return { key, token };
  });
}

// The table of contents lists h2s and h3s.
const SECTION = 2;
const SUBSECTION = 3;

export interface Heading {
  readonly depth: typeof SECTION | typeof SUBSECTION;
  readonly text: string;
  readonly id: string;
}

/** The page's second- and third-level headings, for its table of contents. */
export function headingsOf(markdown: string): Heading[] {
  const headings: Heading[] = [];
  for (const token of marked.lexer(markdown)) {
    if (isToken(token, 'heading') && (token.depth === SECTION || token.depth === SUBSECTION)) {
      const text = plainText(token.tokens);
      headings.push({ depth: token.depth === SECTION ? SECTION : SUBSECTION, text, id: slugify(text) });
    }
  }
  return headings;
}

/** Points links to other pages at their Markdown, so an agent stays in Markdown. */
function linkToMarkdown(markdown: string): string {
  return markdown.replaceAll(/\]\((?<path>\/[\w-]*)\)/gu, (match, path: string) => {
    const page = findPage(path === '/' ? 'index' : path.slice(1));
    return page ? `](${markdownPathOf(page)})` : match;
  });
}

/** A demo line as its source, in a code block. Other lines stay as they are. */
function demoAsSource(line: string): string {
  const name = demoName(line);
  const source = name === undefined ? undefined : demoSource(name);
  return source === undefined ? line : `\`\`\`tsx\n${source.trim()}\n\`\`\``;
}

/** The page as Markdown for agents: its title and lead, then its body, with each demo as its source. */
export function toAgentMarkdown(page: DocPage): string {
  const body = markdownOf(page)
    .split('\n')
    .map((line) => demoAsSource(line))
    .join('\n');
  return `# ${page.title}\n\n> ${page.description}\n\n${linkToMarkdown(body).trim()}\n`;
}

const INTRO =
  'Agar is a design system and React component library: soft-body WebGL2 jelly surfaces that squash, stretch and settle on real spring physics, drawn over accessible components built on UI SDK. Every page below is Markdown; add `.md` to any page address to get it.';

/** The llms.txt index: every page, by group, with a link to its Markdown. */
export function llmsIndex(origin: string): string {
  const groups = GROUPS.map((group) => {
    const links = PAGES.filter((page) => page.group === group)
      .map((page) => `- [${page.title}](${origin}${markdownPathOf(page)}): ${page.description}`)
      .join('\n');
    return `## ${group}\n\n${links}`;
  });
  const optional = `## Optional\n\n- [Full docs](${origin}/llms-full.txt): every page above, in one file`;
  return `# Agar\n\n> ${PAGES[0]?.description ?? ''}\n\n${INTRO}\n\n${[...groups, optional].join('\n\n')}\n`;
}

/** Every page's Markdown, in one file. */
export function llmsFull(): string {
  return PAGES.map((page) => toAgentMarkdown(page)).join('\n---\n\n');
}
