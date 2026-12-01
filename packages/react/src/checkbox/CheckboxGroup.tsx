import { CheckboxGroup as CheckboxGroupRoot } from '@ui-sdk/react/checkbox';
import type { ComponentPropsWithRef, CSSProperties, JSX, ReactNode } from 'react';

import { classNames } from '#internal/class-names';

/** Why a group's checked values changed. */
export type CheckboxGroupChangeReason = 'item-press' | 'reset' | 'restore' | 'imperative';

export interface CheckboxGroupChangeDetails {
  /** `item-press` when someone checks a box; `reset` for a form reset; `restore` when the browser restores state. */
  readonly reason: CheckboxGroupChangeReason;
  /** The DOM event behind the change, when there is one. */
  readonly event?: Event | undefined;
  /** Keeps the current values. A controlled group ignores it, since its value comes from you. */
  readonly cancel: () => void;
}

type DivProps = Omit<ComponentPropsWithRef<'div'>, 'children' | 'defaultValue' | 'onChange' | 'onSelect'>;

export interface CheckboxGroupProps<Value extends string = string> extends DivProps {
  /** The checked checkboxes' values. Pass it with `onValueChange` to control the group. */
  readonly value?: Value[];
  /** The values checked at first, when uncontrolled. A form reset returns to them. */
  readonly defaultValue?: Value[];
  /** Runs when a user or a form reset changes the checked values. */
  readonly onValueChange?: (value: Value[], details: CheckboxGroupChangeDetails) => void;
  /**
   * Every value a parent checkbox checks. Without it, the parent learns them
   * once the checkboxes mount; pass it to render the parent right on the server.
   */
  readonly allValues?: Value[];
  /** Disables every checkbox in the group, and leaves them out of the form. */
  readonly disabled?: boolean;
  /** Makes every checkbox in the group read-only: focusable and submitted, but unchangeable. */
  readonly readOnly?: boolean;
  /** Blocks form submission until at least one checkbox is checked. */
  readonly required?: boolean;
  /** The name every checkbox in the group submits under. */
  readonly name?: string;
  /** The id of a form to join, when the group isn't inside it. */
  readonly form?: string;
  readonly id?: string;
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly children?: ReactNode;
}

/**
 * Checkboxes that share a name and one list of checked values. Name it with
 * `aria-label` or `aria-labelledby`. A `<Checkbox parent>` inside checks or
 * unchecks the rest.
 */
export function CheckboxGroup<Value extends string = string>({
  className,
  ...props
}: CheckboxGroupProps<Value>): JSX.Element {
  return <CheckboxGroupRoot<Value> {...props} className={classNames('agar-checkbox-group', className)} />;
}
