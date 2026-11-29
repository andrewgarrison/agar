import { PopoverTrigger as PopoverTriggerPart } from '@ui-sdk/react/popover';
import type { ComponentPropsWithRef, CSSProperties, JSX, ReactNode } from 'react';
import { use, useMemo, useRef } from 'react';

import { classNames } from '#internal/class-names';
import { useGlassButton } from '#internal/glass-button';

import { TriggerContext } from './context';

export interface PopoverTriggerProps extends Omit<
  ComponentPropsWithRef<'button'>,
  'children' | 'defaultValue' | 'dir' | 'onChange' | 'type' | 'value'
> {
  /** Stops it opening the popover. */
  readonly disabled?: boolean;
  /** Keeps a disabled trigger focusable, with `aria-disabled`, so it can say why. */
  readonly focusableWhenDisabled?: boolean;
  readonly id?: string;
  readonly className?: string;
  readonly style?: CSSProperties;
  /** The label, and any icons. */
  readonly children?: ReactNode;
}

/**
 * The button that opens and closes the popover. It is an Agar button:
 * jelly glass that squishes when pressed, and the panel grows out of it.
 */
export function PopoverTrigger({
  children,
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
}: PopoverTriggerProps): JSX.Element {
  const triggerRef = use(TriggerContext);
  const strayRef = useRef<HTMLButtonElement>(null);
  const glassRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // The popover measures the trigger to grow out of it, so the button's jelly uses the same ref.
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
    throw new Error('Agar: <PopoverTrigger> must be inside a <Popover>.');
  }
  return (
    <PopoverTriggerPart
      {...props}
      {...handlers}
      ref={rootRefCallback}
      className={classNames('agar-button agar-popover-trigger', className)}
    >
      <span ref={glassRef} aria-hidden="true" className="agar-button-glass" />
      <canvas ref={canvasRef} aria-hidden="true" className="agar-jelly-canvas" />
      <span className="agar-button-label">{children}</span>
    </PopoverTriggerPart>
  );
}
