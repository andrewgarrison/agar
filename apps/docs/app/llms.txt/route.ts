import { llmsIndex } from '@docs/md';

/** The llms.txt index (https://llmstxt.org), with absolute links to every page's Markdown. */
export function GET(request: Request): Response {
  const { origin } = new URL(request.url);
  return new Response(llmsIndex(origin), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
