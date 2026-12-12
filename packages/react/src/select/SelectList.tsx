import type { JSX, ReactNode } from 'react';
import { useMemo, useRef } from 'react';

import { useHighlightJelly } from './use-highlight-jelly';

export interface SelectListProps {
  readonly children?: ReactNode;
}

/**
 * The options' own box, inside the list's scrolling viewport, with the jelly
 * that follows the highlighted option behind them. It scrolls with the
 * options, and clips the jelly to itself. Internal: `SelectContent` renders it.
 */
export function SelectList({ children }: SelectListProps): JSX.Element {
  const listRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const refs = useMemo(() => ({ list: listRef, canvas: canvasRef }), []);
  const handlers = useHighlightJelly(refs);
  return (
    <div {...handlers} ref={listRef} className="agar-select-list">
      <canvas ref={canvasRef} aria-hidden="true" className="agar-jelly-canvas" />
      {children}
    </div>
  );
}
