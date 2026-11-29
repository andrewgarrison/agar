## Light and dark

Agar follows the OS setting through `color-scheme`. To choose a theme yourself, set `data-theme` on `<html>`:

```html
<html data-theme="dark">
```

Use `"light"` or `"dark"`. Remove the attribute to follow the OS again. The jelly's palettes switch with the page, including jelly that has settled and gone to sleep. There's no provider and no `theme` prop.

## Accent colours

Agar's accent is grape, because jelly means grape jelly. Every colour that isn't neutral comes from three custom properties on `:root`. Set them to re-theme the whole system, or on any element to re-theme what's inside it.

```css
:root {
  --agar-accent: light-dark(#7e22ce, #9333ea);
  --agar-accent-text: #fff;
  --agar-focus: light-dark(#7e22ce, #d8b4fe);
}
```

Keep 4.5:1 between the accent and its text, and 3:1 between the focus ring and the page.

| Property | Used for |
| --- | --- |
| `--agar-accent` | Fills that mark a selected or on state, such as a switch that's on |
| `--agar-accent-text` | Text and icons on the accent |
| `--agar-focus` | Every focus ring |

## Jelly colour

Set `--agar-jelly-tint` on a component, or any ancestor, to recolour its jelly. It takes any CSS colour, including `light-dark()`, `var()` and alpha. Add `--agar-jelly-tint-bottom` for a gradient. The jelly keeps its own highlights, rim and shadow.

```css
.my-settings .agar-switch {
  --agar-jelly-tint: light-dark(#fff7ed, #431407);
}
```

The jelly reads the colour when it mounts and when the theme changes.

## Component properties

Each component has its own custom properties, such as `--agar-switch-track` and `--agar-button-height`, listed in the API reference on its page. They default to the system properties above, so you can override one component without touching the rest.

## Motion and transparency

You don't need to do anything for these:

- With `prefers-reduced-motion`, every spring is critically damped, so jelly moves without wobbling, and idle motion stops.
- With `prefers-reduced-transparency`, glass turns opaque.
- In forced-colours mode, system colours replace the jelly.
