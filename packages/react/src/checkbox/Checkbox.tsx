import { Checkbox as CheckboxRoot } from '@ui-sdk/react/checkbox';
import type { ComponentPropsWithRef, CSSProperties, JSX, ReactNode } from 'react';

import { classNames } from '#internal/class-names';
import { useMergedRef } from '#internal/refs';
import { useCapRefs } from '#internal/use-cap-refs';

import { CheckboxIndicator } from './CheckboxIndicator';
import { useCheckboxJelly } from './use-checkbox-jelly';

/** Checked, unchecked, or `'indeterminate'`: partly checked, for a parent of a set. */
export type CheckboxCheckedState = boolean | 'indeterminate';

/** Why a checkbox changed. */
export type CheckboxChangeReason = 'press' | 'reset' | 'restore' | 'imperative';

export interface CheckboxChangeDetails {
  /** `press` for a click, tap or Space; `reset` for a form reset; `restore` when the browser restores state. */
  readonly reason: CheckboxChangeReason;
  /** The DOM event behind the change, when there is one. */
  readonly event?: Event | undefined;
  /** Keeps the current value. A controlled checkbox ignores it, since its value comes from you. */
  readonly cancel: () => void;
}

type ButtonProps = Omit<
  ComponentPropsWithRef<'button'>,
  'children' | 'defaultChecked' | 'defaultValue' | 'form' | 'name' | 'onChange' | 'onSelect' | 'type' | 'value'
>;

export interface CheckboxProps extends ButtonProps {
  /** Whether it's checked, or `'indeterminate'`. Pass it with `onCheckedChange` to control the checkbox. */
  readonly checked?: CheckboxCheckedState;
  /** Whether it's checked at first, when uncontrolled. A form reset returns to it. */
  readonly defaultChecked?: CheckboxCheckedState;
  /** Runs when a user or a form reset checks or unchecks it. */
  readonly onCheckedChange?: (checked: CheckboxCheckedState, details: CheckboxChangeDetails) => void;
  /** Stops focus and changes, and leaves it out of form submissions. */
  readonly disabled?: boolean;
  /** Keeps it focusable and submitted, but stops changes. */
  readonly readOnly?: boolean;
  /** Blocks form submission until it's checked. */
  readonly required?: boolean;
  /** The name it submits under. Without one, it submits nothing. Inside a group, the group's name wins. */
  readonly name?: string;
  /** What it submits while checked, and its value in a `CheckboxGroup`. Defaults to `"on"`. */
  readonly value?: string;
  /** The id of a form to join, when the checkbox isn't inside it. */
  readonly form?: string;
  /**
   * Makes it the parent of its `CheckboxGroup`: it checks or unchecks every
   * checkbox in the group, and shows checked, unchecked or indeterminate from them.
   */
  readonly parent?: boolean;
  readonly id?: string;
  readonly className?: string;
  readonly style?: CSSProperties;
  /** The check. Defaults to `<CheckboxIndicator />`. */
  readonly children?: ReactNode;
}

/**
 * A choice someone can check or uncheck: a box under a cap of jelly glass,
 * where grape wells up when it's checked. Put it in a `<label>` with text that
 * names the choice.
 */
export function Checkbox({ children, className, ref, ...props }: CheckboxProps): JSX.Element {
  const refs = useCapRefs();
  const { root, well, canvas, edge } = refs;
  // The jelly's handlers wrap the consumer's, so they replace them.
  const handlers = useCheckboxJelly(refs, props);
  return (
    <CheckboxRoot
      {...props}
      {...handlers}
      ref={useMergedRef(root, ref)}
      className={classNames('agar-checkbox', className)}
    >
      <span ref={well} aria-hidden="true" className="agar-checkbox-glass">
        <span className="agar-checkbox-fill" />
      </span>
      <canvas ref={canvas} aria-hidden="true" className="agar-jelly-canvas" />
      <svg aria-hidden="true" focusable="false" className="agar-checkbox-edge">
        <path ref={edge} />
      </svg>
      {children ?? <CheckboxIndicator />}
    </CheckboxRoot>
  );
}
