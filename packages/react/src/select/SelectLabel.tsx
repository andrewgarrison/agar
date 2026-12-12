import { SelectLabel as SelectLabelPart } from '@ui-sdk/react/select';
import type { ComponentPropsWithRef, CSSProperties, JSX } from 'react';

import { classNames } from '#internal/class-names';

export interface SelectLabelProps extends Omit<ComponentPropsWithRef<'div'>, 'dir'> {
  readonly id?: string;
  readonly className?: string;
  readonly style?: CSSProperties;
}

/** The select's visible label. It names the trigger, and pressing it focuses the trigger, like a native label. */
export function SelectLabel({ className, ...props }: SelectLabelProps): JSX.Element {
  return <SelectLabelPart {...props} className={classNames('agar-select-label', className)} />;
}
