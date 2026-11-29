## Import

```tsx
import { VisuallyHidden } from '@agar/react/visually-hidden';
```

## Usage

Hides content visually while keeping it available to screen readers. Use it to name an icon-only control, or for context a sighted user gets from layout.

```tsx
<button type="button">
  <StarIcon aria-hidden="true" />
  <VisuallyHidden>Star Agar</VisuallyHidden>
</button>
```

## Do's and don'ts

- Do hide the icon itself with `aria-hidden`, so it isn't read as well.
- Do prefer visible text when there's room for it. Everyone benefits from a label.
- Don't hide content that's focusable. Someone tabbing to it would see nothing.

## API reference

### VisuallyHidden

A `<span>`. Every `<span>` prop passes through.
