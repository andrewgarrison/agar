import { Checkbox, CheckboxGroup } from '@agar/react/checkbox';
import type { JSX } from 'react';

const TOPPINGS = [
  { value: 'cheese', label: 'Cheese' },
  { value: 'mushrooms', label: 'Mushrooms' },
  { value: 'olives', label: 'Olives' },
];
const ALL_TOPPINGS = TOPPINGS.map((topping) => topping.value);
const SOME_TOPPINGS = ['cheese'];

/** Live checkboxes in each state, and a group with a parent that checks them all. */
export function CheckboxExamples(): JSX.Element {
  return (
    <div className="demo">
      <label className="setting">
        <Checkbox />
        Accept the terms
      </label>
      <label className="setting">
        <Checkbox defaultChecked />
        Email me the weekly digest
      </label>
      <label className="setting">
        <Checkbox defaultChecked disabled />
        Security alerts (always on)
      </label>

      <p id="toppings-label" className="demo-heading">
        Toppings
      </p>
      <CheckboxGroup aria-labelledby="toppings-label" defaultValue={SOME_TOPPINGS} allValues={ALL_TOPPINGS}>
        <label className="setting">
          <Checkbox parent />
          All toppings
        </label>
        <div className="demo-nested">
          {TOPPINGS.map((topping) => (
            <label className="setting" key={topping.value}>
              <Checkbox value={topping.value} />
              {topping.label}
            </label>
          ))}
        </div>
      </CheckboxGroup>
    </div>
  );
}
