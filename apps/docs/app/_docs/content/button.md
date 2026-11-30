<Demo name="button" />

Press it, by pointer or key, and the glass squishes; it breathes while an action it started is still running. To go somewhere else, use a link.

## Import

```tsx
import { Button } from '@agar/react/button';
import '@agar/react/styles.css';
```

## Usage

The button's content is its name. It's jelly glass: it frosts what's behind it, and squishes like gelatin when it's pressed.

```tsx
<Button onClick={publish}>Publish</Button>
<Button onClick={saveDraft}>Save draft</Button>
```

### Pending actions

Return a Promise from `onClick` to keep the button pending until it settles. It ignores presses meanwhile, so nothing runs twice. Mark content `data-show="pending"` or `"idle"` to show it in one state only. When the state changes, that content swells in on a gelatin spring while the label opens to make room, and the jelly wobbles out to the new width. Leaving content shrinks away. Put it directly inside the button: content nested deeper just appears and disappears.

```tsx
<Button onClick={async () => save()} pendingAnnouncement="Saving">
  <Spinner data-show="pending" aria-hidden="true" />
  Save changes
</Button>
```

### In a form

It defaults to `type="button"`, which does nothing in a form. Set `submit` or `reset` to submit or reset it.

```tsx
<form onSubmit={subscribe}>
  …
  <Button type="submit">Subscribe</Button>
  <Button type="reset">Reset</Button>
</form>
```

## Do's and don'ts

- Do name the action with a verb: "Save changes", not "OK".
- Do keep the label the same while pending, and change only an icon. Screen readers hear `pendingAnnouncement` instead.
- Do use `focusableWhenDisabled` with `aria-describedby` when people need to find out why an action is unavailable.
- Don't put the glass over a busy, high-contrast picture. The frost softens what's behind it, but the label can still lose contrast. Give it a calmer backdrop.
- Don't use a button to go to another page. Use a link.
- Don't give an icon-only button no name. Add an `aria-label`, and hide the icon with `aria-hidden`.
- Don't rely on the jelly to say anything. It's decoration: the state is in the markup.

## Accessibility

The behaviour comes from UI SDK: a native `<button>`. While its action runs, it sets `aria-busy` and `aria-disabled`, keeps focus, and after a second announces `pendingAnnouncement` through a polite live region.

| Key | Does |
| --- | --- |
| Tab | Moves to the button, unless it is disabled |
| Enter | Presses it |
| Space | Presses it when released |

The jelly is an `aria-hidden` canvas that ignores the pointer. Until it's ready, and whenever it can't draw, a pill of frosted glass shows instead. With reduced motion, the squish doesn't wobble and the pending button doesn't breathe. With reduced transparency, the glass turns opaque. In forced-colours mode a system-coloured button replaces the glass.

On the page's own background, the label keeps 4.5:1 against the glass in both themes. Over a picture, contrast depends on the picture: check it.

## Theming

The glass has no colour of its own: like a lens, it blurs what's behind it a little, shades it slightly and catches a bright line of light round its rim. Override the custom properties to resize the button, or change its blur or text colour. Check that the text keeps 4.5:1 against the glass. The glass's lighting follows [liquid-glass](https://github.com/bilalgursen/liquid-glass) by Bilal Gürsen (MIT).

```css
.agar-button {
  --agar-button-height: 40px;
  --agar-button-padding: 18px;
  --agar-button-blur: 2px;
  --agar-button-text: light-dark(#171717, #fff);
  /* The plain pill, before the jelly draws and without a canvas. */
  --agar-button-frost: light-dark(rgb(255 255 255 / 0.6), rgb(0 0 0 / 0.5));
  --agar-button-edge: light-dark(rgb(0 0 0 / 0.1), rgb(255 255 255 / 0.15));
}
```

## API reference

### Button

Renders a native `<button>`. Other `<button>` props, such as `aria-*` and event handlers, pass through.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `onClick` | `(event: MouseEvent) => unknown` | | Runs when it's pressed. Return a Promise to keep it pending until the Promise settles. |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | `submit` submits its form and `reset` resets it. |
| `disabled` | `boolean` | `false` | Stops presses, and takes it out of the tab order unless `focusableWhenDisabled` is set. |
| `focusableWhenDisabled` | `boolean` | `false` | Keeps a disabled button focusable, with `aria-disabled`, so it can say why it's unavailable. |
| `pendingAnnouncement` | `string` | `'Loading'` | What screen readers hear once it has been pending for a second. `""` says nothing. |
| `children` | `ReactNode` | | The label, and any icons. Mark content `data-show="idle"` or `"pending"` to show it in one state only. |

### Data attributes

| Attribute | Set when |
| --- | --- |
| `data-pending` | Its action is running |
| `data-disabled` | It's disabled |
| `data-jelly="ready"` | The jelly has drawn, so the CSS fallback is hidden |

### CSS custom properties

| Property | Controls |
| --- | --- |
| `--agar-button-height` | The button's height |
| `--agar-button-padding` | The space either side of the label |
| `--agar-button-blur` | How much the glass blurs what's behind it |
| `--agar-button-text` | The label's colour |
| `--agar-button-frost` | The fallback pill's fill |
| `--agar-button-edge` | The fallback pill's edge |
| `--agar-button-focus` | The focus ring. Defaults to `--agar-focus` |
