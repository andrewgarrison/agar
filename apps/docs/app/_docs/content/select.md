<Demo name="select" />

Use it to pick one option from a list of about five to fifteen. For two or three options people should see at once, use radio buttons. For a long list people will search, use a combobox.

## Import

```tsx
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
} from '@agar/react/select';
import '@agar/react/styles.css';
```

## Anatomy

```tsx
<Select>
  <SelectLabel />
  <SelectTrigger />
  <SelectContent>
    <SelectItem />
    <SelectGroup>
      <SelectGroupLabel />
      <SelectItem />
    </SelectGroup>
    <SelectSeparator />
  </SelectContent>
</Select>
```

## Usage

Put a `SelectLabel`, a `SelectTrigger` and a `SelectContent` inside a `Select`, and a `SelectItem` in the content for each option. The trigger shows the chosen option's text, or the `placeholder` until there is one.

```tsx
<Select defaultValue="grape">
  <SelectLabel>Flavour</SelectLabel>
  <SelectTrigger />
  <SelectContent>
    <SelectItem value="grape">Grape</SelectItem>
    <SelectItem value="lime">Lime</SelectItem>
    <SelectItem value="peach" disabled>Peach (sold out)</SelectItem>
  </SelectContent>
</Select>
```

### Controlled

Pass `value` and `onValueChange` to own the value. Values are strings; `null` means nothing is chosen.

```tsx
const [flavour, setFlavour] = useState<string | null>('grape');

<Select value={flavour} onValueChange={setFlavour}>…</Select>
```

### In a form

Give it a `name` and it submits its value with the form, like a native `<select>`. `required` stops the form submitting until something is chosen.

### Groups

Wrap related options in a `SelectGroup` with a `SelectGroupLabel`, and put a `SelectSeparator` between groups.

## Do's and don'ts

- Do always give it a `SelectLabel`. It names the trigger for screen readers.
- Do order options in a way people expect: alphabetically, by size, or most used first.
- Do use a placeholder that says what to do, like "Pick a flavour", not an option that looks chosen.
- Don't use a select for two or three options. Radio buttons show them all at once.
- Don't put actions in it. It picks a value; for commands, use a menu.
- Don't rely on the jelly to say anything. The selected option has a check, and the highlight is drawn without the jelly too.

## Accessibility

The behaviour comes from UI SDK. The trigger is a `combobox` named by the label, with `aria-expanded`, and the list is a `listbox` of `option`s with `aria-selected`. Opening moves focus to the chosen option, or the first one; choosing returns it to the trigger.

| Key | Does |
| --- | --- |
| Enter / Space / Down arrow | On the trigger, opens the list |
| Down arrow / Up arrow | Moves through the options, skipping disabled ones |
| Home / End | Moves to the first or last option |
| Typing | Moves to the next option that starts with what was typed |
| Enter / Space | Chooses the highlighted option and closes the list |
| Escape | Closes the list without choosing, and returns focus to the trigger |

The jellies are `aria-hidden` canvases that ignore the pointer. The list's text keeps 4.5:1 on the panel. Until the jelly is ready, and whenever it can't draw, a plain panel and a plain highlight show instead. With reduced motion, the list appears without growing, and the highlight moves without wobbling. In forced-colours mode, system colours replace both.

## Theming

The trigger is an Agar [button](/button), so it takes the `--agar-button-*` properties. The list's panel works like a [popover](/popover)'s: set `--agar-jelly-tint` on `.agar-select-content` to recolour it, and `--agar-select-text` to keep its text at 4.5:1. The highlight is a separate, tinted jelly: set `--agar-select-highlight-tint` to recolour it.

```css
.agar-select-content {
  --agar-jelly-tint: light-dark(#f3e8ff, #2e1a47);
  --agar-select-highlight-tint: light-dark(#d8b4fe, #6b21a8);
  --agar-select-text: light-dark(#2e1065, #fff);
}
```

## API reference

### Select

The root. It renders nothing itself.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string \| null` | | The chosen value. Pass it with `onValueChange` to control the select. |
| `defaultValue` | `string \| null` | `null` | The value it starts with, when uncontrolled. |
| `onValueChange` | `(value: string \| null, details: SelectChangeDetails) => void` | | Runs when an option is chosen. |
| `open` | `boolean` | | Whether the list is open. Pass it with `onOpenChange` to control it. |
| `defaultOpen` | `boolean` | `false` | Whether the list starts open. |
| `onOpenChange` | `(open: boolean, details: SelectChangeDetails) => void` | | Runs when the list wants to open or close. |
| `onOpenChangeComplete` | `(open: boolean) => void` | | Runs once the list has finished opening or closing. |
| `placeholder` | `string` | | What the trigger shows before anything is chosen. |
| `name` | `string` | | The field name it submits its value under. |
| `form` | `string` | | The `id` of a form to belong to, outside it. |
| `required` | `boolean` | `false` | Whether a value must be chosen before the form submits. |
| `disabled` | `boolean` | `false` | Stops it opening. |
| `readOnly` | `boolean` | `false` | Shows the value but stops it changing. |
| `autoComplete` | `string` | | An autofill hint, as on a native `<select>`. |

`SelectChangeDetails` has `reason` (for a value: `'item-press'` and others; for opening: `'trigger-press'`, `'item-press'`, `'outside-press'`, `'escape-key'` and others), the DOM `event` when there is one, and `cancel()`, which keeps it as it is.

### SelectLabel

The label, which names the trigger.

### SelectTrigger

A `<button>` with the `combobox` role that opens the list. It's an Agar [button](/button) with the chosen value and a chevron. Pass children to show something other than the value.

### SelectContent

The list's panel. It renders the jelly, and stays mounted while closed.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | `'top' \| 'bottom' \| 'left' \| 'right' \| 'start' \| 'end'` | `'bottom'` | Which side of the trigger it opens on. It flips when there isn't room. |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | How it lines up with the trigger. |
| `sideOffset` | `number` | `10` | The gap between the trigger and the panel, in px. |
| `alignOffset` | `number` | `0` | A shift along the trigger, in px. |
| `collisionPadding` | `number` | | Space to keep from the edges of the viewport, in px. |

### SelectItem

An option.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | | The value it chooses. |
| `label` | `string` | | The text the trigger shows when it's chosen, if not its children's text. |
| `disabled` | `boolean` | `false` | Stops it being chosen. Arrow keys skip it. |

### SelectGroup, SelectGroupLabel and SelectSeparator

`SelectGroup` groups options under a `SelectGroupLabel`, which names the group. `SelectSeparator` is a line between groups.

### Data attributes

| Attribute | On | Set when |
| --- | --- | --- |
| `data-open` | `SelectTrigger`, `SelectContent` | The list is open |
| `data-placeholder` | `SelectTrigger` | Nothing is chosen |
| `data-highlighted` | `SelectItem` | It's highlighted, by the keyboard or the pointer |
| `data-selected` | `SelectItem` | It's the chosen option |
| `data-disabled` | `SelectTrigger`, `SelectItem` | It's disabled |
| `data-jelly="ready"` | `SelectContent`, the list | The jelly has drawn, so the plain panel or highlight is hidden |

### CSS custom properties

| Property | Controls |
| --- | --- |
| `--agar-select-radius` | The panel's corner radius |
| `--agar-select-max-height` | The tallest the list gets before it scrolls |
| `--agar-select-panel`, `--agar-select-edge` | The plain panel's fill and edge |
| `--agar-select-text`, `--agar-select-muted` | The options' and group labels' colours |
| `--agar-select-placeholder` | The placeholder's colour |
| `--agar-select-highlight` | The plain highlight's fill |
| `--agar-select-highlight-tint` | The highlight jelly's colour |
| `--agar-button-*` | The trigger, as for [Button](/button) |
| `--agar-jelly-tint`, `--agar-jelly-tint-bottom` | The panel's jelly and plain panel colour |
