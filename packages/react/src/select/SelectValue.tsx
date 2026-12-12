import { SelectValue as SelectValuePart } from '@ui-sdk/react/select';
import type { ComponentPropsWithRef, CSSProperties, JSX } from 'react';

import { classNames } from '#internal/class-names';

export interface SelectValueProps extends Omit<ComponentPropsWithRef<'span'>, 'children' | 'dir'> {
  /** What shows while nothing is selected. Overrides the select's `placeholder`. */
  readonly placeholder?: string;
  readonly id?: string;
  readonly className?: string;
  readonly style?: CSSProperties;
}

/**
 * The selected option's label, or the placeholder, inside the trigger. It
 * takes `data-placeholder` while nothing is selected.
 */
export function SelectValue({ className, ...props }: SelectValueProps): JSX.Element {
  return <SelectValuePart {...props} className={classNames('agar-select-value', className)} />;
}
