import { DocPage } from '@docs/DocPage';
import { findPage, markdownPathOf, PAGES } from '@docs/pages';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { JSX } from 'react';

interface PageProps {
  readonly params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return PAGES.filter((page) => page.slug !== 'index').map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = findPage(slug);
  if (!page) {
    return {};
  }
  return {
    title: `${page.title} · Agar`,
    description: page.description,
    alternates: { types: { 'text/markdown': markdownPathOf(page) } },
  };
}

export default async function Page({ params }: PageProps): Promise<JSX.Element> {
  const { slug } = await params;
  const page = findPage(slug);
  if (!page || page.slug === 'index') {
    notFound();
  }
  return <DocPage page={page} />;
}
