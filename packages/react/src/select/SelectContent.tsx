import { SelectContent as SelectContentPart } from '@ui-sdk/react/select';
import type { ComponentPropsWithRef, CSSProperties, JSX, ReactNode } from 'react';
import { use, useMemo, useRef } from 'react';

import { classNames } from '#internal/class-names';
import { useMergedRef } from '#internal/refs';
import { usePanelJelly } from '#internal/use-panel-jelly';

import { SelectTriggerContext } from './context';
import { SelectList } from './SelectList';

/** Which side of the trigger the list opens on. `start` and `end` follow the reading direction. */
export type SelectSide = 'top' | 'bottom' | 'left' | 'right' | 'start' | 'end';

/** How the list lines up with the trigger along that side. */
export type SelectAlign = 'start' | 'center' | 'end';

// A little more than UI SDK's default, so the jelly's wobble clears the trigger.
const SIDE_OFFSET = 10;

export interface SelectContentProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'dir'> {
  /** Defaults to `bottom`. It flips to the other side when there isn't room. */
  readonly side?: SelectSide;
  /** Defaults to `start`. */
  readonly align?: SelectAlign;
  /** The gap between the trigger and the list, in px. Defaults to 10. */
  readonly sideOffset?: number;
  /** A shift along the trigger, in px. */
  readonly alignOffset?: number;
  /** Space to keep from the edges of the viewport, in px. */
  readonly collisionPadding?: number;
  readonly id?: string;
  readonly className?: string;
  readonly style?: CSSProperties;
  /** The `SelectItem`s, in `SelectGroup`s if you like. */
  readonly children?: ReactNode;
}

/**
 * The floating list, placed against the trigger: a listbox, at least as wide
 * as the trigger, that scrolls when it's taller than the room it has. It
 * stays in the page while closed, hidden, so the jelly is ready to drip out
 * the moment it opens.
 */
export function SelectContent({
  children,
  className,
  ref,
  sideOffset = SIDE_OFFSET,
  ...props
}: SelectContentProps): JSX.Element {
  const triggerRef = use(SelectTriggerContext);
  if (triggerRef === null) {
    throw new Error('Agar: <SelectContent> must be inside a <Select>.');
  }
  const contentRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const refs = useMemo(() => ({ content: contentRef, canvas: canvasRef, trigger: triggerRef }), [triggerRef]);
  // The glass panel drips out of the trigger; `SelectList` holds the jelly
  // that follows the highlighted option.
  usePanelJelly(refs);
  return (
    <SelectContentPart
      {...props}
      keepMounted
      sideOffset={sideOffset}
      ref={useMergedRef(contentRef, ref)}
      className={classNames('agar-select-content', className)}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="agar-jelly-canvas" />
      <div className="agar-select-viewport">
        <SelectList>{children}</SelectList>
      </div>
    </SelectContentPart>
  );
}
