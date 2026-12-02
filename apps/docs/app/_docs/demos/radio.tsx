import { Radio, RadioGroup } from '@agar/react/radio';
import type { JSX } from 'react';

const SPEEDS = [
  { value: 'standard', label: 'Standard (5 to 7 days)' },
  { value: 'express', label: 'Express (2 days)' },
  { value: 'overnight', label: 'Overnight (next day)' },
];

const PLANS = [
  { value: 'hobby', label: 'Hobby' },
  { value: 'pro', label: 'Pro' },
  { value: 'enterprise', label: 'Enterprise (ask sales)', disabled: true },
];

/** Two live radio groups: one with a choice made, and one with a disabled option. */
export function RadioExamples(): JSX.Element {
  return (
    <div className="demo">
      <p id="speed-label" className="demo-heading">
        Shipping speed
      </p>
      <RadioGroup aria-labelledby="speed-label" defaultValue="standard">
        {SPEEDS.map((speed) => (
          <label className="setting" key={speed.value}>
            <Radio value={speed.value} />
            {speed.label}
          </label>
        ))}
      </RadioGroup>

      <p id="plan-label" className="demo-heading">
        Plan
      </p>
      <RadioGroup aria-labelledby="plan-label">
        {PLANS.map((plan) => (
          <label className="setting" key={plan.value}>
            <Radio value={plan.value} disabled={plan.disabled ?? false} />
            {plan.label}
          </label>
        ))}
      </RadioGroup>
    </div>
  );
}
