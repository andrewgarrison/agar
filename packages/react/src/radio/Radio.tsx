import { Radio as RadioRoot } from '@ui-sdk/react/radio';
import type { ComponentPropsWithRef, CSSProperties, JSX, ReactNode } from 'react';

import { classNames } from '#internal/class-names';
import { useMergedRef } from '#internal/refs';
import { useCapRefs } from '#internal/use-cap-refs';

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
 * One choice in a `RadioGroup`: a circle under a cap of jelly glass, where
 * grape wells up when it's checked as it drains from the last choice. Put it
 * in a `<label>` with text that names the choice.
 */
export function Radio({ children, className, ref, ...props }: RadioProps): JSX.Element {
  const refs = useCapRefs();
  const { root, well, canvas, edge } = refs;
  // The jelly's handlers wrap the consumer's, so they replace them.
  const handlers = useRadioJelly(refs, props);
  return (
    <RadioRoot {...props} {...handlers} ref={useMergedRef(root, ref)} className={classNames('agar-radio', className)}>
      <span ref={well} aria-hidden="true" className="agar-radio-glass">
        <span className="agar-radio-fill" />
      </span>
      <canvas ref={canvas} aria-hidden="true" className="agar-jelly-canvas" />
      <svg aria-hidden="true" focusable="false" className="agar-radio-edge">
        <path ref={edge} />
      </svg>
      {children ?? <RadioIndicator />}
    </RadioRoot>
  );
}
