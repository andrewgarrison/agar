import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

// Serves each page's Markdown to agents, from app/md/[slug]: at `/button.md`,
// and at `/button` itself when the request asks for `Accept: text/markdown`.

const MARKDOWN_FILE = /^\/(?<slug>[\w-]+)\.md$/u;
const PAGE = /^\/[\w-]*$/u;

/** The slug whose Markdown the request wants, if it wants Markdown. */
function markdownSlug(request: NextRequest): string | undefined {
  const { pathname } = request.nextUrl;
  const file = MARKDOWN_FILE.exec(pathname)?.groups?.slug;
  if (file !== undefined) {
    return file;
  }
  const wantsMarkdown = request.headers.get('accept')?.includes('text/markdown') ?? false;
  return wantsMarkdown && PAGE.test(pathname) ? pathname.slice(1) || 'index' : undefined;
}

export function proxy(request: NextRequest): NextResponse {
  const slug = markdownSlug(request);
  if (slug !== undefined) {
    return NextResponse.rewrite(new URL(`/md/${slug}`, request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Not Next's own files, nor the Markdown route itself.
  matcher: ['/((?!_next/|md/).*)'],
};
