import { Markdown } from '@docs/Markdown';
import { toAgentMarkdown } from '@docs/md';
import { PageActions } from '@docs/PageActions';
import { findPage, markdownOf, markdownPathOf, PAGES, pathOf } from '@docs/pages';
import { Showcase } from '@docs/Showcase';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { JSX } from 'react';

export const metadata: Metadata = {
  alternates: { types: { 'text/markdown': '/index.md' } },
};

const COMPONENTS = PAGES.filter((page) => page.group === 'Components');

export default function Home(): JSX.Element {
  const page = findPage('index');
  if (!page) {
    throw new Error('The home page has no content.');
  }
  return (
    <div className="home">
      <header className="hero">
        <p className="eyebrow">Design system</p>
        <h1>Agar</h1>
        <p className="lead">
          Accessible React components with soft-body jelly surfaces that squash, stretch and settle on real spring
          physics.
        </p>
        <div className="hero-actions">
          <Link href="/installation" className="pill-button" data-primary="">
            Get started
          </Link>
          <Link href="/button" className="pill-button">
            Browse components
          </Link>
        </div>
        <PageActions markdown={toAgentMarkdown(page)} href={markdownPathOf(page)} />
      </header>
      <Showcase />
      <Markdown markdown={markdownOf(page)} />
      <section aria-labelledby="components" className="cards-section">
        <h2 id="components">Components</h2>
        <ul className="cards">
          {COMPONENTS.map((component) => (
            <li key={component.slug}>
              <Link href={pathOf(component)} className="card">
                <span className="card-title">{component.title}</span>
                <span className="card-text">{component.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
