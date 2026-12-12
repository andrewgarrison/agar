import { SelectGroupLabel as SelectGroupLabelPart } from '@ui-sdk/react/select';
import type { ComponentPropsWithRef, CSSProperties, JSX } from 'react';

import { classNames } from '#internal/class-names';

export interface SelectGroupLabelProps extends Omit<ComponentPropsWithRef<'div'>, 'dir'> {
  readonly id?: string;
  readonly className?: string;
  readonly style?: CSSProperties;
}

/** The group's heading, which names the group. */
export function SelectGroupLabel({ className, ...props }: SelectGroupLabelProps): JSX.Element {
  return <SelectGroupLabelPart {...props} className={classNames('agar-select-group-label', className)} />;
}
