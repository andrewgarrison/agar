import { NAV } from '@docs/nav';
import { SideNav } from '@docs/SideNav';
import { SiteHeader } from '@docs/SiteHeader';
import type { Metadata } from 'next';
import type { JSX, ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Agar',
  description: 'Accessible React components with soft-body jelly surfaces.',
};

export default function RootLayout({ children }: { children: ReactNode }): JSX.Element {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <div className="shell">
          <SideNav groups={NAV} />
          <main id="content" className="main">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
