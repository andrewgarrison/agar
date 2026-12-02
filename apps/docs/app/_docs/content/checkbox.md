<Demo name="checkbox" />

Use a checkbox for a choice that's either made or not, where the choice applies when a form is submitted. Use a group when several choices make up one value. For a setting that takes effect straight away, use a switch.

## Import

```tsx
import { Checkbox, CheckboxGroup } from '@agar/react/checkbox';
import '@agar/react/styles.css';
```

## Anatomy

```tsx
<CheckboxGroup>
  <Checkbox>
    <CheckboxIndicator />
  </Checkbox>
</CheckboxGroup>
```

`Checkbox` renders its own `CheckboxIndicator`, and a single checkbox needs no group.

## Usage

Wrap the checkbox and its text in a `<label>`, so clicking the text checks it and screen readers announce the name.

```tsx
<label>
  <Checkbox />
  Accept the terms
</label>
```

### Controlled

Pass `checked` and `onCheckedChange` to own the value. `name` and `value` take part in a native form, and a form reset returns it to `defaultChecked`.

```tsx
const [accepted, setAccepted] = useState<CheckboxCheckedState>(false);

<label>
  <Checkbox checked={accepted} onCheckedChange={setAccepted} />
  Accept the terms
</label>
```

### Indeterminate

`'indeterminate'` shows a dash for a partly checked set. A press checks it; only your code puts it back.

```tsx
<Checkbox defaultChecked="indeterminate" aria-label="Select all" />
```

### Group

`CheckboxGroup` keeps one list of checked values, in the order the checkboxes appear, and submits each under its `name`. Name the group with `aria-labelledby` or `aria-label`. A `<Checkbox parent>` checks or unchecks the rest, and is indeterminate in between. Pass `allValues` so the parent shows the right state on the first render.

```tsx
<p id="toppings">Toppings</p>
<CheckboxGroup aria-labelledby="toppings" name="toppings" allValues={['cheese', 'olives']}>
  <label>
    <Checkbox parent />
    All toppings
  </label>
  <label>
    <Checkbox value="cheese" />
    Cheese
  </label>
  <label>
    <Checkbox value="olives" />
    Olives
  </label>
</CheckboxGroup>
```

## Do's and don'ts

- Do name the choice in the label as a positive statement ("Email me the weekly digest"), so checked means yes.
- Do let the label be the target: the box is 22px, and the label makes it easy to hit.
- Do use `readOnly`, not `disabled`, for a choice that's managed elsewhere, so keyboard users can still reach it and read its state.
- Don't use a checkbox for a choice that takes effect straight away. Use a switch.
- Don't use checkboxes for choices that rule each other out. Use [radio buttons](/radio).
- Don't rely on the jelly to say anything. It's decoration: the state is in the markup.

## Accessibility

The behaviour comes from UI SDK and follows the WAI-ARIA checkbox pattern: a button with the `checkbox` role, and a hidden native checkbox for forms. A parent checkbox follows the pattern's mixed checkbox, and points to the rest with `aria-controls`.

| Key | Does |
| --- | --- |
| Tab | Moves to the next checkbox |
| Space | Checks or unchecks it, or checks a mixed one |
| Enter | Submits its form, and never toggles it |

The jelly is an `aria-hidden` canvas that ignores the pointer: a cap of clear glass over the box that leans toward the mouse and turns its rim light to it, swells a little on keyboard focus, and squishes when pressed. Whether it's checked shows under the glass, in plain CSS, so it shows the same when the jelly can't draw. With reduced motion, the cap swells without wobbling, the colour fills the box at once, and the check appears without drawing in. In forced-colours mode the box fills with the system highlight colour.

The empty box's outline keeps 3:1 contrast against the page, and the check keeps 4.5:1 against the fill.

## Theming

A checked box fills with the system accent, `--agar-accent` (grape unless you set it), and the check takes `--agar-accent-text`. Override the custom properties to restyle one or all checkboxes:

```css
.agar-checkbox {
  --agar-checkbox-checked: light-dark(#15803d, #16a34a);
  --agar-checkbox-mark: #fff;
}
```

The jelly is clear glass with no colour of its own: it shades and lights the box under it, so `--agar-checkbox-checked` sets the colour you see. `--agar-jelly-tint` doesn't change it.

The jelly's corners are 7px, to match the box. Changing `--agar-checkbox-radius` changes the well under it, not the jelly.

## API reference

### Checkbox

Renders a `<button role="checkbox">` and a hidden checkbox for forms. Other `<button>` props pass through.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `checked` | `boolean \| 'indeterminate'` | | Whether it's checked. Pass it with `onCheckedChange` to control the checkbox. |
| `defaultChecked` | `boolean \| 'indeterminate'` | `false` | Whether it's checked at first, when uncontrolled. A form reset returns to it. |
| `onCheckedChange` | `(checked: CheckboxCheckedState, details: CheckboxChangeDetails) => void` | | Runs when a user or a form reset checks or unchecks it. |
| `disabled` | `boolean` | `false` | Stops focus and changes, and leaves it out of form submissions. |
| `readOnly` | `boolean` | `false` | Keeps it focusable and submitted, but stops changes. |
| `required` | `boolean` | `false` | Blocks form submission until it's checked. |
| `name` | `string` | | The name it submits under. Inside a group, the group's name wins. |
| `value` | `string` | `'on'` | What it submits while checked, and its value in a group. |
| `form` | `string` | | The id of a form to join, when the checkbox isn't inside it. |
| `parent` | `boolean` | `false` | Makes it its group's parent: it checks or unchecks the rest, and is indeterminate in between. |
| `children` | `ReactNode` | `<CheckboxIndicator />` | The check. |

`CheckboxChangeDetails` has `reason` (`'press'`, `'reset'`, `'restore'` or `'imperative'`), the DOM `event` when there is one, and `cancel()`, which keeps the current value.

### CheckboxIndicator

The check, a `<span>` over the glass. It's in the page while the checkbox is checked or indeterminate, and draws a check or a dash. Pass `children` for your own mark, or `keepMounted` to keep it in the page while unchecked.

### CheckboxGroup

Renders a `<div role="group">`. Other `<div>` props pass through.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string[]` | | The checked values. Pass it with `onValueChange` to control the group. |
| `defaultValue` | `string[]` | `[]` | The values checked at first, when uncontrolled. A form reset returns to them. |
| `onValueChange` | `(value: string[], details: CheckboxGroupChangeDetails) => void` | | Runs when a user or a form reset changes the checked values. |
| `allValues` | `string[]` | | Every value a parent checkbox checks, so it renders right on the server. |
| `disabled` | `boolean` | `false` | Disables every checkbox in the group. |
| `readOnly` | `boolean` | `false` | Makes every checkbox in the group read-only. |
| `required` | `boolean` | `false` | Blocks form submission until at least one is checked. |
| `name` | `string` | | The name every checkbox in the group submits under. |
| `form` | `string` | | The id of a form to join, when the group isn't inside it. |

`CheckboxGroupChangeDetails` is like `CheckboxChangeDetails`, with `'item-press'` in place of `'press'`.

### Data attributes

| Attribute | Set when |
| --- | --- |
| `data-checked` | It's checked |
| `data-unchecked` | It's unchecked |
| `data-indeterminate` | It's indeterminate |
| `data-disabled` | It's disabled |
| `data-readonly` | It's read-only |
| `data-required` | It's required |
| `data-jelly="ready"` | The jelly has drawn, so the glass cap is on the box |

The indicator has the same state attributes, plus `data-starting-style` as it appears and `data-ending-style` as it leaves.

### CSS custom properties

| Property | Controls |
| --- | --- |
| `--agar-checkbox-size` | The box's width and height |
| `--agar-checkbox-radius` | The plain box's corners |
| `--agar-checkbox-well` | The well under the glass, empty |
| `--agar-checkbox-well-hover` | The well while hovered or focused |
| `--agar-checkbox-blur` | How much the well blurs the page behind it |
| `--agar-checkbox-edge` | The empty box's outline, which keeps 3:1 against the page |
| `--agar-checkbox-checked` | The colour that wells up under the glass when checked. Defaults to `--agar-accent` |
| `--agar-checkbox-mark` | The check. Defaults to `--agar-accent-text` |
| `--agar-checkbox-focus` | The focus ring. Defaults to `--agar-focus` |
