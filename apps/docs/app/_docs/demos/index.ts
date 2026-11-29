import type { ComponentType } from 'react';

import { ButtonExamples } from './button';
import { PopoverExamples } from './popover';
import { SwitchExamples } from './switch';
import { TabsExamples } from './tabs';

/** The live demos, by the name a `<Demo name="…" />` line gives. Each is `demos/<name>.tsx`. */
export const DEMOS: Readonly<Partial<Record<string, ComponentType>>> = {
  button: ButtonExamples,
  popover: PopoverExamples,
  switch: SwitchExamples,
  tabs: TabsExamples,
};
