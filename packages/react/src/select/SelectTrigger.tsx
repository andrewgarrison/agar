import { SelectTrigger as SelectTriggerPart } from '@ui-sdk/react/select';
import type { ComponentPropsWithRef, CSSProperties, JSX, ReactNode } from 'react';
import { use, useMemo, useRef } from 'react';

import { classNames } from '#internal/class-names';
import { useGlassButton } from '#internal/glass-button';

import { SelectTriggerContext } from './context';
import { SelectValue } from './SelectValue';

export interface SelectTriggerProps extends Omit<
  ComponentPropsWithRef<'button'>,
  'children' | 'defaultValue' | 'dir' | 'disabled' | 'onChange' | 'onSelect' | 'type' | 'value'
> {
  readonly id?: string;
  readonly className?: string;
  readonly style?: CSSProperties;
  /** A `SelectValue`, and any icons. Defaults to a `SelectValue`. */
  readonly children?: ReactNode;
}

// UI SDK's own default: the value, or the placeholder.
const VALUE = <SelectValue />;

// Points down at the list.
const CHEVRON = (
  <svg aria-hidden="true" className="agar-select-chevron" viewBox="0 0 16 16">
    <path d="M4.5 6.5 8 10l3.5-3.5" />
  </svg>
);

/**
 * The button that opens the list: a combobox, named by the `SelectLabel` (or
 * `aria-label`). Typing on it selects the option that matches. It is an Agar
 * button: jelly glass that squishes when pressed, and the list drips out of it.
 */
export function SelectTrigger({
  children = VALUE,
  className,
  ref,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  onKeyDown,
  onKeyUp,
  onBlur,
  ...props
}: SelectTriggerProps): JSX.Element {
  const triggerRef = use(SelectTriggerContext);
  const strayRef = useRef<HTMLButtonElement>(null);
  const glassRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // The list measures the trigger to drip out of it, so the button's jelly uses the same ref.
  const rootRef = triggerRef ?? strayRef;
  const refs = useMemo(() => ({ root: rootRef, glass: glassRef, canvas: canvasRef }), [rootRef]);
  const { ref: rootRefCallback, handlers } = useGlassButton(refs, ref, {
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerLeave,
    onPointerCancel,
    onKeyDown,
    onKeyUp,
    onBlur,
  });
  if (triggerRef === null) {
    throw new Error('Agar: <SelectTrigger> must be inside a <Select>.');
  }
  return (
    <SelectTriggerPart
      {...props}
      {...handlers}
      ref={rootRefCallback}
      className={classNames('agar-button agar-select-trigger', className)}
    >
      <span ref={glassRef} aria-hidden="true" className="agar-button-glass" />
      <canvas ref={canvasRef} aria-hidden="true" className="agar-jelly-canvas" />
      <span className="agar-button-label">
        {children}
        {CHEVRON}
      </span>
    </SelectTriggerPart>
  );
}
