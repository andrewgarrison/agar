import type { ComponentType } from 'react';

import { ButtonExamples } from './button';
import { CheckboxExamples } from './checkbox';
import { PopoverExamples } from './popover';
import { RadioExamples } from './radio';
import { SelectExamples } from './select';
import { SwitchExamples } from './switch';
import { TabsExamples } from './tabs';

/** The live demos, by the name a `<Demo name="…" />` line gives. Each is `demos/<name>.tsx`. */
export const DEMOS: Readonly<Partial<Record<string, ComponentType>>> = {
  button: ButtonExamples,
  checkbox: CheckboxExamples,
  popover: PopoverExamples,
  radio: RadioExamples,
  select: SelectExamples,
  switch: SwitchExamples,
  tabs: TabsExamples,
};
