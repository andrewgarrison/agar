import { Select as SelectRoot } from '@ui-sdk/react/select';
import type { JSX, ReactNode } from 'react';
import { useRef } from 'react';

import { SelectTriggerContext } from './context';

/** Why the list opened or closed. */
export type SelectOpenChangeReason =
  | 'trigger-press'
  | 'item-press'
  | 'outside-press'
  | 'escape-key'
  | 'close-press'
  | 'focus-out'
  | 'window-blur'
  | 'back'
  | 'swipe'
  | 'imperative';

/** Why the value changed. */
export type SelectValueChangeReason =
  'item-press' | 'list-navigation' | 'clear-press' | 'reset' | 'restore' | 'imperative';

export interface SelectChangeDetails<Reason extends string> {
  /**
   * For the value: `item-press` for a click, Enter or Space on an item,
   * `list-navigation` for typing on the closed trigger, `reset` for a form
   * reset. For opening and closing: `trigger-press`, `item-press`, and
   * `escape-key`, `outside-press` and `focus-out` for the ways it's dismissed.
   */
  readonly reason: Reason;
  /** The DOM event behind the change, when there is one. */
  readonly event?: Event | undefined;
  /** Keeps it as it is. A controlled select ignores it, since its state comes from you. */
  readonly cancel: () => void;
}

export interface SelectProps {
  /** The selected item's value. Pass it with `onValueChange` to control the select. `null` selects nothing. */
  readonly value?: string | null;
  /** The value selected at first, when uncontrolled. A form reset returns to it. */
  readonly defaultValue?: string | null;
  /** Runs when a user, or a form reset, wants to change the value. */
  readonly onValueChange?: (value: string | null, details: SelectChangeDetails<SelectValueChangeReason>) => void;
  /** Whether the list is open. Pass it with `onOpenChange` to control it. */
  readonly open?: boolean;
  /** Whether the list starts open, when uncontrolled. */
  readonly defaultOpen?: boolean;
  /** Runs when the list wants to open or close. */
  readonly onOpenChange?: (open: boolean, details: SelectChangeDetails<SelectOpenChangeReason>) => void;
  /** Runs once the list has finished opening or closing, after the jelly has tucked back in. */
  readonly onOpenChangeComplete?: (open: boolean) => void;
  /** What the trigger shows while nothing is selected. `SelectValue`'s own `placeholder` wins. */
  readonly placeholder?: string;
  /** The name the value submits under. Without one, the select submits nothing. */
  readonly name?: string;
  /** The id of a form to belong to, when the select isn't inside that form. */
  readonly form?: string;
  /** Blocks form submission until a value is selected, with the browser's own message. */
  readonly required?: boolean;
  /** Like a native select's: it can't be focused or changed, and the value isn't submitted. */
  readonly disabled?: boolean;
  /** Keeps it focusable and its value submitted, but stops changes. */
  readonly readOnly?: boolean;
  /** A hint for the browser's autofill, like `"country"`. */
  readonly autoComplete?: string;
  /** A `SelectTrigger` and a `SelectContent`, with a `SelectLabel` if it has a visible label. */
  readonly children?: ReactNode;
}

/**
 * Picks one option from a list in a floating glass panel, like a native
 * select. The list drips out of the trigger, and a jelly follows the
 * highlighted option. Compose it from `SelectTrigger` (holding a
 * `SelectValue`) and `SelectContent` (holding `SelectItem`s).
 */
export function Select({ children, ...props }: SelectProps): JSX.Element {
  const triggerRef = useRef<HTMLButtonElement>(null);
  return (
    <SelectTriggerContext value={triggerRef}>
      <SelectRoot {...props}>{children}</SelectRoot>
    </SelectTriggerContext>
  );
}
