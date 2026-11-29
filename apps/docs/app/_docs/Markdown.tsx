import type { Token, Tokens } from 'marked';
import { marked } from 'marked';
import Link from 'next/link';
import type { JSX } from 'react';

import { CodeBlock } from './CodeBlock';
import { DEMOS } from './demos';
import { childTokens, demoName, isToken, keyed, plainText, slugify } from './md';
import { demoSource } from './pages';
import { Preview } from './Preview';

// Markdown, rendered to React on the server. Only what the docs' content uses:
// headings, paragraphs, lists, tables, code and demos, with inline code,
// emphasis and links.

type InlineNode = JSX.Element | string | readonly InlineNode[];

/** A link. Pages go through the router; files such as /llms.txt, and other sites, don't. */
function renderLink(href: string, key: string, children: InlineNode[]): JSX.Element {
  const isPage = href.startsWith('/') && !href.includes('.');
  const Anchor = isPage ? Link : 'a';
  return (
    <Anchor key={key} href={href}>
      {children}
    </Anchor>
  );
}

function renderInline(tokens: readonly Token[] | undefined): InlineNode[] {
  return keyed(tokens ?? []).map(({ key, token }) => {
    if (isToken(token, 'codespan')) {
      return <code key={key}>{token.text}</code>;
    }
    if (isToken(token, 'strong') || isToken(token, 'em')) {
      const Tag = token.type;
      return <Tag key={key}>{renderInline(token.tokens)}</Tag>;
    }
    if (isToken(token, 'link')) {
      return renderLink(token.href, key, renderInline(token.tokens));
    }
    const children = childTokens(token);
    return children ? renderInline(children) : plainText([token]);
  });
}

/** `do` or `dont` for a guideline that starts "Do" or "Don't". */
function guidelineOf(item: Tokens.ListItem): 'do' | 'dont' | undefined {
  if (item.text.startsWith('Do ')) {
    return 'do';
  }
  return item.text.startsWith("Don't ") ? 'dont' : undefined;
}

/** A list. A list of only do's and don'ts gets a mark on each. */
function renderList(list: Tokens.List, key: string): JSX.Element {
  const guidelines = list.items.every((item) => guidelineOf(item) !== undefined);
  const items = list.items.map((item) => (
    <li key={item.raw} data-guideline={guidelines ? guidelineOf(item) : undefined}>
      {item.tokens.flatMap((token) => renderInline(childTokens(token) ?? [token]))}
    </li>
  ));
  if (list.ordered) {
    return <ol key={key}>{items}</ol>;
  }
  return (
    <ul key={key} className={guidelines ? 'guidelines' : undefined}>
      {items}
    </ul>
  );
}

function renderTable(table: Tokens.Table, key: string): JSX.Element {
  return (
    <div key={key} className="table">
      <table>
        <thead>
          <tr>
            {table.header.map((cell) => (
              <th key={cell.text} scope="col">
                {renderInline(cell.tokens)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row.map((cell) => cell.text).join('|')}>
              {row.map((cell, column) => (
                <td key={table.header[column]?.text}>{renderInline(cell.tokens)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function renderHeading(heading: Tokens.Heading, key: string): JSX.Element {
  const id = slugify(plainText(heading.tokens));
  const content = renderInline(heading.tokens);
  if (heading.depth <= 2) {
    return (
      <h2 key={key} id={id}>
        {content}
      </h2>
    );
  }
  return (
    <h3 key={key} id={id}>
      {content}
    </h3>
  );
}

/** A `<Demo name="…" />` line, as the live demo with its source. */
function renderDemo(html: Tokens.HTML, key: string): JSX.Element {
  const name = demoName(html.text) ?? '';
  const Demo = DEMOS[name];
  const source = demoSource(name);
  if (!Demo || source === undefined) {
    throw new Error(`No demo named "${name}": add demos/${name}.tsx and list it in demos/index.ts.`);
  }
  return <Preview key={key} source={source} Demo={Demo} />;
}

/** Code, and demos. Anything else the docs don't use renders nothing. */
function renderOther(token: Token, key: string): JSX.Element | null {
  if (isToken(token, 'code')) {
    return <CodeBlock key={key} code={token.text} lang={token.lang ?? 'text'} />;
  }
  return isToken(token, 'html') ? renderDemo(token, key) : null;
}

function renderBlock(token: Token, key: string): JSX.Element | null {
  if (isToken(token, 'heading')) {
    return renderHeading(token, key);
  }
  if (isToken(token, 'paragraph')) {
    return <p key={key}>{renderInline(token.tokens)}</p>;
  }
  if (isToken(token, 'list')) {
    return renderList(token, key);
  }
  if (isToken(token, 'table')) {
    return renderTable(token, key);
  }
  return renderOther(token, key);
}

interface MarkdownProps {
  readonly markdown: string;
}

/** A page's Markdown body, as React. */
export function Markdown({ markdown }: MarkdownProps): JSX.Element {
  return <div className="prose">{keyed(marked.lexer(markdown)).map(({ key, token }) => renderBlock(token, key))}</div>;
}
