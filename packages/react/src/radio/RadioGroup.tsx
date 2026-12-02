import { RadioGroup as RadioGroupRoot } from '@ui-sdk/react/radio';
import type { ComponentPropsWithRef, CSSProperties, JSX, ReactNode } from 'react';

import { classNames } from '#internal/class-names';

/** Why the group's choice changed. */
export type RadioGroupChangeReason = 'item-press' | 'list-navigation' | 'reset' | 'restore' | 'imperative';

export interface RadioGroupChangeDetails {
  /**
   * `item-press` for a click, tap or Space; `list-navigation` for an arrow
   * key; `reset` for a form reset; `restore` when the browser restores state.
   */
  readonly reason: RadioGroupChangeReason;
  /** The DOM event behind the change, when there is one. */
  readonly event?: Event | undefined;
  /** Keeps the current choice. A controlled group ignores it, since its value comes from you. */
  readonly cancel: () => void;
}

type DivProps = Omit<ComponentPropsWithRef<'div'>, 'children' | 'defaultValue' | 'onChange' | 'onSelect'>;

export interface RadioGroupProps<Value extends string = string> extends DivProps {
  /** The checked radio's value, or `null` for none. Pass it with `onValueChange` to control the group. */
  readonly value?: Value | null;
  /** The radio checked at first, when uncontrolled. A form reset returns to it. */
  readonly defaultValue?: Value | null;
  /** Runs when a user or a form reset changes the choice. */
  readonly onValueChange?: (value: Value | null, details: RadioGroupChangeDetails) => void;
  /** Disables every radio, and leaves the group out of form submissions. */
  readonly disabled?: boolean;
  /** Keeps the radios focusable and the value submitted, but stops changes. */
  readonly readOnly?: boolean;
  /** Blocks form submission until a radio is checked. */
  readonly required?: boolean;
  /** The name the value submits under. Without one, the group submits nothing. */
  readonly name?: string;
  /** The id of a form to join, when the group isn't inside it. */
  readonly form?: string;
  /** Whether arrow keys wrap from the last radio to the first. Defaults to `true`. */
  readonly loop?: boolean;
  readonly id?: string;
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly children?: ReactNode;
}

/**
 * Radios that share one value, with one tab stop and arrow keys between
 * them. Name it with `aria-label` or `aria-labelledby`.
 */
export function RadioGroup<Value extends string = string>({
  className,
  ...props
}: RadioGroupProps<Value>): JSX.Element {
  return <RadioGroupRoot<Value> {...props} className={classNames('agar-radio-group', className)} />;
}
