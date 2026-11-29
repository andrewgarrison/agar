<Demo name="tabs" />

Use tabs when people move between the sections without leaving the page. For steps that go in order, or pages of their own, use something else.

## Import

```tsx
import { Tabs, TabsList, TabsPanel, TabsTab } from '@agar/react/tabs';
import '@agar/react/styles.css';
```

## Anatomy

`TabsList` draws the jelly and places UI SDK's indicator itself, so there's no indicator part to add.

```tsx
<Tabs>
  <TabsList>
    <TabsTab />
  </TabsList>
  <TabsPanel />
</Tabs>
```

## Usage

Give each `TabsTab` a `value`, and a `TabsPanel` with the same value. Name the list with `aria-label`, or `aria-labelledby` pointing at a visible heading.

```tsx
<Tabs defaultValue="tokens">
  <TabsList aria-label="Agar topics">
    <TabsTab value="tokens">Tokens</TabsTab>
    <TabsTab value="motion">Motion</TabsTab>
  </TabsList>
  <TabsPanel value="tokens">Colour, spacing, radius and motion.</TabsPanel>
  <TabsPanel value="motion">Springs, not tweens.</TabsPanel>
</Tabs>
```

### Controlled

Pass `value` and `onValueChange` to own the selection. The value type is inferred, so a union of tab values stays typed.

```tsx
const [tab, setTab] = useState<'tokens' | 'motion'>('tokens');

<Tabs value={tab} onValueChange={(next) => next && setTab(next)}>
  …
</Tabs>
```

### Vertical and manual

`orientation="vertical"` stacks the tabs and moves between them with Up and Down. `activation="manual"` waits for Enter or Space before showing a panel, for panels that are slow to render.

## Do's and don'ts

- Do keep tab labels short, one or two words, so the row fits without wrapping.
- Do keep the sections parallel: views of the same thing, that people can visit in any order.
- Don't use tabs for steps that must go in order. Use a stepper or separate pages instead.
- Don't use tabs as site navigation. Links that change the URL belong in a nav, not a tablist.
- Don't hide a tab that's unavailable. Disable it, and say why in its label or nearby.
- Don't rely on the jelly to say anything. It's decoration: the selection is in the markup.

## Accessibility

The behaviour comes from UI SDK and follows the WAI-ARIA tabs pattern: a `tablist` of `tab`s with one tab stop, each tab linked to its `tabpanel`. Arrow keys still reach a disabled tab, so its label can be read, but it can't be selected. With automatic activation, moving focus selects the tab.

| Key | Does |
| --- | --- |
| Tab | Moves into the tab list, onto the selected tab, then on to its panel |
| Left / Right | Moves between tabs (Up and Down when vertical), wrapping at the ends |
| Home / End | Moves to the first or last tab |
| Enter / Space | Selects the focused tab, with manual activation |

The jelly is an `aria-hidden` canvas that ignores the pointer. Until it's ready, and whenever it can't draw, a plain CSS pill marks the selected tab instead. The selected tab's text is also darker (lighter in dark mode), so the selection shows without either. With reduced motion, the jelly moves without wobbling. In forced-colours mode a system-coloured pill replaces it.

## Theming

The jelly's tint palette, the dock's glassy tint, follows the page's theme. Override the custom properties to restyle the list and labels:

```css
.agar-tabs {
  --agar-tabs-list: light-dark(rgb(100 115 135 / 0.12), rgb(255 255 255 / 0.08));
  --agar-tabs-text: light-dark(#4b5563, #a7b0bd);
  --agar-tabs-text-selected: light-dark(#0b1b2b, #fff);
}
```

Set `--agar-jelly-tint` to recolour the jelly itself, with any CSS colour, including `light-dark()` and alpha. `--agar-jelly-tint-bottom` adds a gradient. The jelly keeps its highlights and shadow. It reads the colour when it mounts and when the theme changes.

```css
.agar-tabs-list {
  --agar-jelly-tint: light-dark(rgb(3 30 55 / 0.14), rgb(255 255 255 / 0.16));
}
```

## API reference

### Tabs

The root, a `<div>`. Other `<div>` props pass through.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `Value \| null` | | The selected tab's value. Pass it with `onValueChange` to control the tabs. |
| `defaultValue` | `Value \| null` | The first enabled tab | The tab selected at first, when uncontrolled. |
| `onValueChange` | `(value: Value \| null, details: TabsChangeDetails) => void` | | Runs when the selected tab changes. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Horizontal moves with Left and Right; vertical with Up and Down. |
| `activation` | `'automatic' \| 'manual'` | `'automatic'` | Automatic selects a tab as soon as an arrow key focuses it. Manual waits for Enter or Space. |
| `loop` | `boolean` | `true` | Whether arrow keys wrap from the last tab to the first. |
| `hiddenUntilFound` | `boolean` | `false` | Hides unselected panels with `hidden="until-found"`, so find-in-page can reveal them. |

`TabsChangeDetails` has `reason` (`'item-press'`, `'list-navigation'`, `'find-in-page'`, `'item-removed'` or `'imperative'`), the DOM `event` when there is one, and `cancel()`, which keeps the current tab.

### TabsList

The `tablist`, which also renders the jelly. Name it with `aria-label` or `aria-labelledby`.

### TabsTab

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | | Required. Matches the `TabsPanel` this tab shows. |
| `disabled` | `boolean` | `false` | Stops the tab being selected. Arrow keys still reach it, so its label can say why. |

### TabsPanel

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | | Required. Matches the `TabsTab` that shows this panel. |
| `keepMounted` | `boolean` | `false` | Keeps the panel in the DOM, hidden, while its tab isn't selected. |
| `hiddenUntilFound` | `boolean` | `false` | Hides it with `hidden="until-found"`, so find-in-page can reveal it. |

### Data attributes

| Attribute | On | Set when |
| --- | --- | --- |
| `data-selected` | `TabsTab` | It's the selected tab |
| `data-disabled` | `TabsTab` | It's disabled |
| `data-orientation` | `Tabs`, `TabsList` | `horizontal` or `vertical` |
| `data-jelly="ready"` | `TabsList` | The jelly has drawn, so the CSS pill is hidden |

### CSS custom properties

| Property | Controls |
| --- | --- |
| `--agar-tabs-list` | The list's fill |
| `--agar-tabs-edge` | The list's edge |
| `--agar-tabs-text` | Tab labels |
| `--agar-tabs-text-hover` | A hovered tab's label |
| `--agar-tabs-text-selected` | The selected tab's label |
| `--agar-tabs-indicator` | The CSS pill, before the jelly draws |
| `--agar-tabs-focus` | The focus ring. Defaults to `--agar-focus` |
| `--agar-jelly-tint`, `--agar-jelly-tint-bottom` | The jelly's colour |
