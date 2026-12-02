import type { RefObject } from 'react';
import { useMemo, useRef } from 'react';

import type { CapJellyRefs } from './use-cap-jelly';

/** The refs a capped control fills, for `useCapJelly`. */
export interface CapRefs extends CapJellyRefs {
  readonly root: RefObject<HTMLButtonElement | null>;
  readonly well: RefObject<HTMLSpanElement | null>;
  readonly canvas: RefObject<HTMLCanvasElement | null>;
  readonly edge: RefObject<SVGPathElement | null>;
}

/**
 * Stable refs for a capped control. Its layers, bottom up, all `aria-hidden`:
 * the well (`well`, holding the fill), the jelly's canvas (`canvas`), and an
 * `<svg>` whose `<path>` (`edge`) is traced along the cap's outline.
 */
export function useCapRefs(): CapRefs {
  const root = useRef<HTMLButtonElement>(null);
  const well = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const edge = useRef<SVGPathElement>(null);
  return useMemo(() => ({ root, well, canvas, edge }), []);
}
