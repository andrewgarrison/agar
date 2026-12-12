import { SelectGroup as SelectGroupPart } from '@ui-sdk/react/select';
import type { ComponentPropsWithRef, CSSProperties, JSX } from 'react';

import { classNames } from '#internal/class-names';

export interface SelectGroupProps extends Omit<ComponentPropsWithRef<'div'>, 'dir'> {
  readonly id?: string;
  readonly className?: string;
  readonly style?: CSSProperties;
}

/** A group of options, named by its `SelectGroupLabel`, and hidden while none of its options shows. */
export function SelectGroup({ className, ...props }: SelectGroupProps): JSX.Element {
  return <SelectGroupPart {...props} className={classNames('agar-select-group', className)} />;
}
