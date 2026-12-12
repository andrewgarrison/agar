import { SelectSeparator as SelectSeparatorPart } from '@ui-sdk/react/select';
import type { ComponentPropsWithRef, CSSProperties, JSX } from 'react';

import { classNames } from '#internal/class-names';

export interface SelectSeparatorProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'dir'> {
  readonly id?: string;
  readonly className?: string;
  readonly style?: CSSProperties;
}

/** A line between options or groups, hidden from screen readers. */
export function SelectSeparator({ className, ...props }: SelectSeparatorProps): JSX.Element {
  return <SelectSeparatorPart {...props} className={classNames('agar-select-separator', className)} />;
}
