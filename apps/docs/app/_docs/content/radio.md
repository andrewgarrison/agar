<Demo name="radio" />

Use radio buttons for a short list of choices where exactly one can be picked, such as a shipping speed or a plan. For several choices that can each be made, use [checkboxes](/checkbox). For a long list, use a select.

## Import

```tsx
import { Radio, RadioGroup } from '@agar/react/radio';
import '@agar/react/styles.css';
```

## Anatomy

```tsx
<RadioGroup>
  <Radio>
    <RadioIndicator />
  </Radio>
</RadioGroup>
```

`Radio` renders its own `RadioIndicator`. Every radio goes in a `RadioGroup`.

## Usage

Give each radio a `value`, and wrap it and its text in a `<label>`, so clicking the text checks it and screen readers announce the name. Name the group with `aria-labelledby` or `aria-label`.

```tsx
<p id="speed">Shipping speed</p>
<RadioGroup aria-labelledby="speed" name="speed" defaultValue="standard">
  <label>
    <Radio value="standard" />
    Standard
  </label>
  <label>
    <Radio value="express" />
    Express
  </label>
</RadioGroup>
```

Without `defaultValue`, nothing starts checked, and Tab enters the group on its first enabled radio.

### Controlled

Pass `value` and `onValueChange` to own the choice. `null` checks nothing. `details.reason` says whether a press (`'item-press'`) or an arrow key (`'list-navigation'`) made the change, and `details.cancel()` keeps the current choice.

```tsx
const [plan, setPlan] = useState<string | null>('pro');

<RadioGroup aria-label="Plan" value={plan} onValueChange={setPlan}>
  …
</RadioGroup>
```

### Forms

Set `name` on the group to submit the checked value. `required` blocks submission until there's a choice, and a form reset returns to `defaultValue`. `form` joins a form elsewhere on the page.

### Disabled and read-only

`disabled` on a radio skips it: arrow keys pass it, and it can't be focused or checked. `disabled` on the group disables every radio, and the group submits nothing. `readOnly` on the group keeps every radio focusable and the value submitted, but nothing changes it.

## Do's and don'ts

- Do keep the list short, about two to six choices. For more, use a select.
- Do start with a sensible choice checked, unless picking nothing has to be a deliberate act.
- Do let the label be the target: the circle is 22px, and the label makes it easy to hit.
- Do name the group, so screen readers announce what the choices are for.
- Don't use radio buttons for choices that can each be made. Use checkboxes.
- Don't use a single radio button. It can't be unchecked: use a checkbox.
- Don't rely on the jelly to say anything. It's decoration: the state is in the markup.

## Accessibility

The behaviour comes from UI SDK and follows the WAI-ARIA radio group pattern: a `radiogroup` with one tab stop, and buttons with the `radio` role, each with a hidden native radio for forms.

| Key | Does |
| --- | --- |
| Tab | Moves into the group, onto the checked radio or the first enabled one, and out again |
| Arrow keys | Move to the next or previous radio and check it, skipping disabled ones, and wrap at the ends |
| Space | Checks the focused radio |
| Enter | Submits its form, and never checks a radio |

In right-to-left pages, Left moves to the next radio and Right to the previous one.

Each radio's jelly is an `aria-hidden` canvas that ignores the pointer: a cap of clear glass over the circle that leans toward the mouse and turns its rim light to it, swells a little on keyboard focus, and squishes when pressed. Whether it's checked shows under the glass, in plain CSS, so it shows the same when the jelly can't draw. With reduced motion, the cap swells without wobbling, the colour fills the circle at once, and the dot appears without swelling. In forced-colours mode the circle fills with the system highlight colour.

The empty circle's outline keeps 3:1 contrast against the page, and the dot keeps 4.5:1 against the fill.

## Theming

A checked radio fills with the system accent, `--agar-accent` (grape unless you set it), and the dot takes `--agar-accent-text`. Override the custom properties to restyle one radio, a group or all of them:

```css
.agar-radio {
  --agar-radio-checked: light-dark(#15803d, #16a34a);
  --agar-radio-mark: #fff;
}
```

The jelly is clear glass with no colour of its own: it shades and lights the circle under it, so `--agar-radio-checked` sets the colour you see. `--agar-jelly-tint` doesn't change it.

## API reference

### RadioGroup

Renders a `<div role="radiogroup">`. Other `<div>` props pass through.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string \| null` | | The checked radio's value. Pass it with `onValueChange` to control the group. |
| `defaultValue` | `string \| null` | `null` | The radio checked at first, when uncontrolled. A form reset returns to it. |
| `onValueChange` | `(value: string \| null, details: RadioGroupChangeDetails) => void` | | Runs when a user or a form reset changes the choice. |
| `disabled` | `boolean` | `false` | Disables every radio, and leaves the group out of form submissions. |
| `readOnly` | `boolean` | `false` | Keeps the radios focusable and the value submitted, but stops changes. |
| `required` | `boolean` | `false` | Blocks form submission until a radio is checked. |
| `name` | `string` | | The name the value submits under. |
| `form` | `string` | | The id of a form to join, when the group isn't inside it. |
| `loop` | `boolean` | `true` | Whether arrow keys wrap from the last radio to the first. |

`RadioGroupChangeDetails` has `reason` (`'item-press'`, `'list-navigation'`, `'reset'`, `'restore'` or `'imperative'`), the DOM `event` when there is one, and `cancel()`, which keeps the current choice.

### Radio

Renders a `<button role="radio">` and a hidden radio for forms. Other `<button>` props pass through.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | | What the group's value becomes when this radio is checked. Required. |
| `disabled` | `boolean` | `false` | Skips this radio: arrow keys pass it, and it can't be focused or checked. |
| `children` | `ReactNode` | `<RadioIndicator />` | The dot. |

### RadioIndicator

The dot, a `<span>` over the glass. It's in the page while its radio is checked. Pass `children` for your own mark, or `keepMounted` to keep it in the page while unchecked.

### Data attributes

| Attribute | Set when |
| --- | --- |
| `data-checked` | The radio is checked |
| `data-unchecked` | The radio isn't checked |
| `data-disabled` | It's disabled, by its own prop, the group or a `<fieldset>` |
| `data-readonly` | The group is read-only |
| `data-required` | The group is required |
| `data-jelly="ready"` | The jelly has drawn, so the glass cap is on the circle |

The group has `data-disabled`, `data-readonly` and `data-required`. The indicator has the radio's state attributes, plus `data-starting-style` as it appears and `data-ending-style` as it leaves.

### CSS custom properties

| Property | Controls |
| --- | --- |
| `--agar-radio-size` | The circle's width and height |
| `--agar-radio-dot` | The dot's width and height |
| `--agar-radio-well` | The well under the glass, empty |
| `--agar-radio-well-hover` | The well while hovered or focused |
| `--agar-radio-blur` | How much the well blurs the page behind it |
| `--agar-radio-edge` | The empty circle's outline, which keeps 3:1 against the page |
| `--agar-radio-checked` | The colour that wells up under the glass when checked. Defaults to `--agar-accent` |
| `--agar-radio-mark` | The dot. Defaults to `--agar-accent-text` |
| `--agar-radio-focus` | The focus ring. Defaults to `--agar-focus` |
