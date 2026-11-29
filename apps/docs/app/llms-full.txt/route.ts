import { llmsFull } from '@docs/md';

export const dynamic = 'force-static';

/** Every page's Markdown in one file. */
export function GET(): Response {
  return new Response(llmsFull(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
