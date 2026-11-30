import { CheckboxIndicator as CheckboxIndicatorPart } from '@ui-sdk/react/checkbox';
import type { ComponentPropsWithRef, CSSProperties, JSX, ReactNode } from 'react';

import { classNames } from '#internal/class-names';

export interface CheckboxIndicatorProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** Keeps the indicator in the page while unchecked, with `data-unchecked`, to style both states. */
  readonly keepMounted?: boolean;
  readonly id?: string;
  readonly className?: string;
  readonly style?: CSSProperties;
  /** Your own mark. Defaults to a check, and a dash while indeterminate. */
  readonly children?: ReactNode;
}

// A check, and a dash for indeterminate; CSS shows one. Drawn with
// `pathLength` 1, so CSS can draw each stroke in from its start.
const MARKS = (
  <>
    <svg className="agar-checkbox-check" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" pathLength={1} />
    </svg>
    <svg className="agar-checkbox-dash" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M4 8h8" pathLength={1} />
    </svg>
  </>
);

/**
 * The check, drawn over the jelly. It's in the page while the checkbox is
 * checked or indeterminate, and draws itself in as it appears.
 */
export function CheckboxIndicator({ className, children, ...props }: CheckboxIndicatorProps): JSX.Element {
  return (
    <CheckboxIndicatorPart {...props} className={classNames('agar-checkbox-indicator', className)}>
      {children ?? MARKS}
    </CheckboxIndicatorPart>
  );
}
