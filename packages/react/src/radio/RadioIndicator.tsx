import { RadioIndicator as RadioIndicatorPart } from '@ui-sdk/react/radio';
import type { ComponentPropsWithRef, CSSProperties, JSX, ReactNode } from 'react';

import { classNames } from '#internal/class-names';

export interface RadioIndicatorProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** Keeps the indicator in the page while unchecked, with `data-unchecked`, to style both states. */
  readonly keepMounted?: boolean;
  readonly id?: string;
  readonly className?: string;
  readonly style?: CSSProperties;
  /** Your own mark. Defaults to a dot, drawn by CSS. */
  readonly children?: ReactNode;
}

/**
 * The dot, drawn over the jelly. It's in the page while its radio is
 * checked, and swells in as it appears.
 */
export function RadioIndicator({ className, ...props }: RadioIndicatorProps): JSX.Element {
  return <RadioIndicatorPart {...props} className={classNames('agar-radio-indicator', className)} />;
}
