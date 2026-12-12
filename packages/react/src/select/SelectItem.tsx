import { SelectItem as SelectItemPart, SelectItemIndicator } from '@ui-sdk/react/select';
import type { ComponentPropsWithRef, CSSProperties, JSX, ReactNode } from 'react';

import { classNames } from '#internal/class-names';

export interface SelectItemProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'children' | 'defaultValue' | 'dir' | 'onChange' | 'onSelect'
> {
  /** What the select's value becomes when this option is chosen. */
  readonly value: string;
  /**
   * The text the trigger shows and typing finds, when the content isn't
   * plain text. Not the accessible name: use `aria-label` for that.
   */
  readonly label?: string;
  /** Keeps it from being chosen. The keyboard and the pointer skip it. */
  readonly disabled?: boolean;
  readonly id?: string;
  readonly className?: string;
  readonly style?: CSSProperties;
  /** The option's label. */
  readonly children?: ReactNode;
}

/**
 * An option. Pressing it selects it and closes the list. It takes
 * `data-highlighted` while the keyboard or pointer is on it, and
 * `data-selected` and a check while it's the value.
 */
export function SelectItem({ children, className, ...props }: SelectItemProps): JSX.Element {
  return (
    <SelectItemPart {...props} className={classNames('agar-select-item', className)}>
      <span className="agar-select-item-text">{children}</span>
      <SelectItemIndicator className="agar-select-item-indicator">
        <svg aria-hidden="true" viewBox="0 0 16 16">
          <path d="m3.5 8.5 3 3 6-7" />
        </svg>
      </SelectItemIndicator>
    </SelectItemPart>
  );
}
