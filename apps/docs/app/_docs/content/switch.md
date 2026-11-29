<Demo name="switch" />

Use a switch for a setting that takes effect as soon as it changes. For a choice that only applies when a form is submitted, use a checkbox.

## Import

```tsx
import { Switch } from '@agar/react/switch';
import '@agar/react/styles.css';
```

## Usage

Wrap the switch and its text in a `<label>`, so clicking the text toggles it and screen readers announce the name.

```tsx
<label>
  Airplane mode
  <Switch />
</label>
```

### Controlled

Pass `checked` and `onCheckedChange` to own the value. `name` and `value` take part in a native form, and a form reset returns it to `defaultChecked`.

```tsx
const [on, setOn] = useState(false);

<label>
  Wi-Fi
  <Switch checked={on} onCheckedChange={setOn} />
</label>
```

## Do's and don'ts

- Do keep the label the same in both states. The label names the setting; the switch shows its state.
- Do apply the change immediately. If it needs a Save button, use a checkbox instead.
- Do use `readOnly`, not `disabled`, for a setting that's managed elsewhere, so keyboard users can still reach it and read its state.
- Don't write "on" or "off" into the label, or change the label when it toggles.
- Don't rely on the jelly to say anything. It's decoration: the state is in the markup.

## Accessibility

The behaviour comes from UI SDK and follows the WAI-ARIA switch pattern: a button with the `switch` role, and a hidden checkbox for forms.

| Key | Does |
| --- | --- |
| Tab | Moves to the switch |
| Space | Turns it on or off |
| Enter | Submits its form, and never toggles it |

The jelly thumb is an `aria-hidden` canvas that ignores the pointer. Until it's ready, and whenever it can't draw, a plain CSS thumb shows instead. With reduced motion, the thumb moves without wobbling. In forced-colours mode the system-coloured thumb replaces the jelly.

The track's outline keeps 3:1 contrast against the page, and the thumb keeps 3:1 against the on fill. When off, the thumb sits on a pale track and contrasts with it less, as on iOS: the off state also shows as the thumb's position and the missing fill.

## Theming

The jelly's milk palette follows the page's theme. A switch that's on fills with the system accent, `--agar-accent` (grape unless you set it). Override the custom properties to restyle the track:

```css
.agar-switch {
  --agar-switch-track: light-dark(rgb(100 115 135 / 0.2), rgb(255 255 255 / 0.1));
  --agar-switch-track-checked: var(--agar-accent);
  --agar-switch-edge: light-dark(#7b8594, #737d8c);
}
```

Set `--agar-jelly-tint` to recolour the jelly itself, with any CSS colour, including `light-dark()` and alpha. `--agar-jelly-tint-bottom` adds a gradient. The jelly keeps its highlights and shadow. It reads the colour when it mounts and when the theme changes.

```css
.agar-switch {
  --agar-jelly-tint: light-dark(#fff, #e8ecf2);
}
```

## API reference

### Switch

Renders a `<button role="switch">` and a hidden checkbox for forms. Other `<button>` props pass through.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `checked` | `boolean` | | Whether it's on. Pass it with `onCheckedChange` to control the switch. |
| `defaultChecked` | `boolean` | `false` | Whether it's on at first, when uncontrolled. A form reset returns to it. |
| `onCheckedChange` | `(checked: boolean, details: SwitchChangeDetails) => void` | | Runs when a user or a form reset turns it on or off. |
| `disabled` | `boolean` | `false` | Stops focus and changes, and leaves it out of form submissions. |
| `readOnly` | `boolean` | `false` | Keeps it focusable and submitted, but stops changes. |
| `required` | `boolean` | `false` | Blocks form submission until it's on. |
| `name` | `string` | | The name it submits under. Without one, it submits nothing. |
| `value` | `string` | `'on'` | What it submits while on. |
| `form` | `string` | | The id of a form to join, when the switch isn't inside it. |
| `children` | `ReactNode` | `<SwitchThumb />` | The thumb. |

`SwitchChangeDetails` has `reason` (`'press'`, `'reset'`, `'restore'` or `'imperative'`), the DOM `event` when there is one, and `cancel()`, which keeps the current value.

### SwitchThumb

The thumb, a `<span>`. You only need it to pass your own props to the thumb.

### Data attributes

| Attribute | Set when |
| --- | --- |
| `data-checked` | It's on |
| `data-disabled` | It's disabled |
| `data-readonly` | It's read-only |
| `data-jelly="ready"` | The jelly has drawn, so the CSS thumb is hidden |

### CSS custom properties

| Property | Controls |
| --- | --- |
| `--agar-switch-width`, `--agar-switch-height` | The track's size |
| `--agar-switch-inset` | The gap between the thumb and the track |
| `--agar-switch-border` | The track's outline width |
| `--agar-switch-track` | The track's fill when off |
| `--agar-switch-track-checked` | The track's fill when on. Defaults to `--agar-accent` |
| `--agar-switch-edge` | The track's outline |
| `--agar-switch-thumb` | The thumb's diameter, worked out from the height, inset and border |
| `--agar-switch-focus` | The focus ring. Defaults to `--agar-focus` |
| `--agar-jelly-tint`, `--agar-jelly-tint-bottom` | The jelly's colour |
