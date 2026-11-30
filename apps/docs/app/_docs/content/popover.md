<Demo name="popover" />

Use it for a short explanation, a setting or two, or a quick form. For anything that needs the whole screen, or must be answered before going on, use a dialog.

## Import

```tsx
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@agar/react/popover';
import '@agar/react/styles.css';
```

## Anatomy

```tsx
<Popover>
  <PopoverTrigger />
  <PopoverContent>
    <PopoverTitle />
    <PopoverDescription />
    <PopoverClose />
  </PopoverContent>
</Popover>
```

## Usage

Put a `PopoverTrigger` and a `PopoverContent` inside a `Popover`. Give the content a `PopoverTitle`: it names the panel for screen readers. Add a `PopoverDescription` for context, and a `PopoverClose` for each way to finish.

```tsx
<Popover>
  <PopoverTrigger>What is agar?</PopoverTrigger>
  <PopoverContent>
    <PopoverTitle>Agar</PopoverTitle>
    <PopoverDescription>A seaweed gelatin that makes jelly set.</PopoverDescription>
    <PopoverClose>Done</PopoverClose>
  </PopoverContent>
</Popover>
```

### Controlled

Pass `open` and `onOpenChange` to own the state, for example to close after saving a form. The jelly shrinks back however it closes.

```tsx
const [open, setOpen] = useState(false);

<Popover open={open} onOpenChange={setOpen}>
  …
  <form onSubmit={(event) => { event.preventDefault(); save(); setOpen(false); }}>
</Popover>
```

### Placement and dismissal

`side` and `align` place the panel; it flips when there isn't room. `dismissible={false}` keeps it open on Escape or an outside press while it holds unsaved work, and `onDismissAttempt` tells you someone tried. The content stays in the page while closed, so fields keep what was typed between opens.

## Do's and don'ts

- Do keep it small: a few lines of text, or a field or two. Bigger tasks belong in a dialog or a page.
- Do always give it a title, even a short one. It's what a screen reader announces.
- Do label the trigger with what opens, like "Rename", not "More".
- Don't use a popover for a hint that shows on hover. That's a tooltip, and it holds no controls.
- Don't put the only way to do something important in a popover that people might not open.
- Don't rely on the jelly to say anything. It's decoration: the panel works the same without it.

## Accessibility

The behaviour comes from UI SDK. The trigger is a button with `aria-expanded`, and the panel is a non-modal `dialog` named by its title and described by its description. Opening moves focus to the first thing in the panel; closing returns it to the trigger. With `modal`, focus stays inside and the rest of the page is inert.

| Key | Does |
| --- | --- |
| Enter / Space | On the trigger, opens or closes the popover |
| Tab | Moves through the panel, then on to whatever follows the trigger, closing it |
| Shift + Tab | From the first thing in the panel, back to the trigger |
| Escape | Closes it and returns focus to the trigger |

The jelly is an `aria-hidden` canvas that ignores the pointer. By default it's opaque, and its text keeps 4.5:1. If you set your own colour, check the text against it, and adjust `--agar-popover-text` to match. Until the jelly is ready, and whenever it can't draw, a plain panel in the same colour shows instead. With reduced motion, the panel appears and disappears without growing or wobbling. In forced-colours mode a system-coloured panel replaces it.

## Theming

By default the panel is plain: white in light mode, charcoal in dark.

Set `--agar-jelly-tint` to change the panel's colour. It takes any CSS colour, including `light-dark()` and alpha, and recolours both the jelly and the plain panel that shows without it. Set it on one popover with `className`, or on `.agar-popover` for all of them. The jelly keeps its highlights and shadow, and reads the colour when it mounts and when the theme changes.

```css
.agar-popover {
  --agar-jelly-tint: light-dark(#d6f5e6, #124234);
  /* Optional: a gradient down the panel. */
  --agar-jelly-tint-bottom: light-dark(#c3ecd9, #0d3328);
  /* Keep text at 4.5:1 on your colour. */
  --agar-popover-text: light-dark(#0b2b1f, #fff);
}
```

Override the other custom properties to resize the panel and recolour its text:

```css
.agar-popover {
  --agar-popover-width: 18rem;
  --agar-popover-text: light-dark(#0b1b2b, #fff);
  --agar-popover-muted: light-dark(#3d4654, rgb(255 255 255 / 0.78));
}
```

## API reference

### Popover

The root. It renders nothing itself.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | | Whether it's open. Pass it with `onOpenChange` to control the popover. |
| `defaultOpen` | `boolean` | `false` | Whether it starts open, when uncontrolled. |
| `onOpenChange` | `(open: boolean, details: PopoverOpenChangeDetails) => void` | | Runs when the popover wants to open or close. |
| `onOpenChangeComplete` | `(open: boolean) => void` | | Runs once it has finished opening or closing, after the jelly has shrunk away. |
| `modal` | `boolean \| 'trap-focus'` | `false` | `true` traps focus, locks scroll and makes the rest of the page inert. `'trap-focus'` traps focus but leaves the page usable. |
| `dismissible` | `boolean` | `true` | Whether Escape, an outside press or focus leaving can close it. The trigger and `PopoverClose` always can. |
| `onDismissAttempt` | `(details: PopoverDismissAttemptDetails) => void` | | Runs when `dismissible={false}` refused an Escape or outside press. |

`PopoverOpenChangeDetails` has `reason` (`'trigger-press'`, `'close-press'`, `'escape-key'`, `'outside-press'`, `'focus-out'` and others), the DOM `event` when there is one, and `cancel()`, which keeps it as it is.

### PopoverTrigger

A `<button>` that opens and closes the popover. It is an Agar [button](/button): jelly glass that squishes when pressed, so it takes the button's `--agar-button-*` properties, and the panel grows out of it.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | Stops it opening the popover. |
| `focusableWhenDisabled` | `boolean` | `false` | Keeps a disabled trigger focusable, with `aria-disabled`, so it can say why. |

### PopoverContent

The panel, a `<div>` with the `dialog` role. It renders the jelly, and stays mounted while closed.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | `'top' \| 'bottom' \| 'left' \| 'right' \| 'start' \| 'end'` | `'bottom'` | Which side of the trigger it opens on. It flips when there isn't room. |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | How it lines up with the trigger along that side. |
| `sideOffset` | `number` | `10` | The gap between the trigger and the panel, in px. |
| `alignOffset` | `number` | `0` | A shift along the trigger, in px. |
| `collisionPadding` | `number` | | Space to keep from the edges of the viewport, in px. |
| `initialFocus` | `'auto' \| 'content' \| 'none' \| HTMLElement \| () => HTMLElement` | `'auto'` | Where focus goes on opening. |
| `finalFocus` | `'trigger' \| 'none' \| HTMLElement \| () => HTMLElement` | `'trigger'` | Where focus goes on closing, when it was inside. |

### PopoverTitle, PopoverDescription and PopoverClose

`PopoverTitle` is an `<h2>` that names the panel. `PopoverDescription` is a `<p>` that describes it. `PopoverClose` is a `<button>` that closes it, and takes `disabled`.

### Data attributes

| Attribute | On | Set when |
| --- | --- | --- |
| `data-open` | `PopoverContent` | It's open |
| `data-starting-style` | `PopoverContent` | It has just started opening |
| `data-ending-style` | `PopoverContent` | It's closing |
| `data-jelly="ready"` | `PopoverContent` | The jelly has drawn, so the plain panel is hidden |

### CSS custom properties

| Property | Controls |
| --- | --- |
| `--agar-popover-width` | The panel's width |
| `--agar-popover-radius` | The panel's corner radius |
| `--agar-popover-panel` | The plain panel's fill |
| `--agar-popover-edge` | The plain panel's edge |
| `--agar-popover-text`, `--agar-popover-muted` | The title's and description's colours |
| `--agar-button-*` | The trigger, as for [Button](/button) |
| `--agar-popover-close`, `--agar-popover-close-hover`, `--agar-popover-close-edge` | Close buttons |
| `--agar-popover-focus` | Close buttons' focus ring. Defaults to `--agar-focus` |
| `--agar-jelly-tint`, `--agar-jelly-tint-bottom` | The jelly's and plain panel's colour |
