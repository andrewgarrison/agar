import type { Context, RefObject } from 'react';
import { createContext } from 'react';

/** The trigger element, shared from `Select` to its parts so the list can drip out of it. */
export const SelectTriggerContext: Context<RefObject<HTMLButtonElement | null> | null> =
  createContext<RefObject<HTMLButtonElement | null> | null>(null);
