import type { CapHandlers, CapJellyOptions, CapJellyRefs, ComposedCapHandlers } from '#internal/use-cap-jelly';
import { useCapJelly } from '#internal/use-cap-jelly';

// No corner radius, so the cap is a circle, rounded out by 4px like the
// checkbox's.
const RADIO: CapJellyOptions = {
  body: { round: 4 },
};

/**
 * Puts a cap of jelly glass on a radio. It never reads or changes whether
 * the radio is checked.
 */
export function useRadioJelly(refs: CapJellyRefs, handlers: CapHandlers): ComposedCapHandlers {
  return useCapJelly(refs, RADIO, handlers);
}
