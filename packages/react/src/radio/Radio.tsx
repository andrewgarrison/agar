import { Radio as RadioRoot } from '@ui-sdk/react/radio';
import type { ComponentPropsWithRef, CSSProperties, JSX, ReactNode } from 'react';
import { useMemo, useRef } from 'react';

import { classNames } from '#internal/class-names';
import { useMergedRef } from '#internal/refs';

import { RadioIndicator } from './RadioIndicator';
import { useRadioJelly } from './use-radio-jelly';

type ButtonProps = Omit<
  ComponentPropsWithRef<'button'>,
  'children' | 'defaultChecked' | 'defaultValue' | 'form' | 'name' | 'onChange' | 'onSelect' | 'type' | 'value'
>;

export interface RadioProps extends ButtonProps {
  /** What the group's value becomes when this radio is checked. */
  readonly value: string;
  /** Skips this radio: arrow keys pass it, and it can't be focused or checked. */
  readonly disabled?: boolean;
  readonly id?: string;
  readonly className?: string;
  readonly style?: CSSProperties;
  /** The dot. Defaults to `<RadioIndicator />`. */
  readonly children?: ReactNode;
}

/**
 * One choice in a `RadioGroup`. Checking it pops a drop of grape jelly into
 * the circle, as the last choice's jelly shrinks away. Put it in a `<label>`
 * with text that names the choice.
 */
export function Radio({
  children,
  className,
  ref,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  onKeyDown,
  onKeyUp,
  onBlur,
  ...props
}: RadioProps): JSX.Element {
  const rootRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const refs = useMemo(() => ({ root: rootRef, canvas: canvasRef }), []);
  const handlers = useRadioJelly(refs, {
    onPointerDown,
    onPointerUp,
    onPointerLeave,
    onPointerCancel,
    onKeyDown,
    onKeyUp,
    onBlur,
  });
  return (
    <RadioRoot
      {...props}
      {...handlers}
      ref={useMergedRef(rootRef, ref)}
      className={classNames('agar-radio', className)}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="agar-jelly-canvas" />
      {children ?? <RadioIndicator />}
    </RadioRoot>
  );
}
