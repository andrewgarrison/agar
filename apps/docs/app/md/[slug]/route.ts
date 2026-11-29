import { toAgentMarkdown } from '@docs/md';
import { findPage, PAGES } from '@docs/pages';

// Each page's Markdown, for agents. next.config.ts sends `/button.md`, and
// `/button` asked for with `Accept: text/markdown`, here.

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return PAGES.map((page) => ({ slug: page.slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }): Promise<Response> {
  const { slug } = await params;
  const page = findPage(slug);
  if (!page) {
    return new Response('Not found\n', { status: 404 });
  }
  return new Response(toAgentMarkdown(page), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
