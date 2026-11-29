'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { JSX } from 'react';
import { useCallback, useState } from 'react';

import type { NavGroup } from './nav';

interface SideNavProps {
  readonly groups: readonly NavGroup[];
}

/** Every page, by group, marking the one you're on. On narrow screens it folds behind a Menu button. */
export function SideNav({ groups }: SideNavProps): JSX.Element {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Close the menu whenever the page changes.
  const [shownFor, setShownFor] = useState(pathname);
  if (shownFor !== pathname) {
    setShownFor(pathname);
    setOpen(false);
  }
  const toggle = useCallback((): void => {
    setOpen((was) => !was);
  }, []);
  return (
    <div className="sidebar" data-open={open || undefined}>
      <button
        type="button"
        className="nav-toggle pill-button"
        aria-expanded={open}
        aria-controls="site-nav"
        onClick={toggle}
      >
        Menu
      </button>
      <nav id="site-nav" aria-label="Docs" className="side-nav">
        {groups.map((group) => (
          <div key={group.title} className="nav-group">
            <p className="nav-heading">{group.title}</p>
            <ul>
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} aria-current={link.href === pathname ? 'page' : undefined}>
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}
