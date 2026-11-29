## Requirements

Agar needs React 19 or later. Its behaviour comes from UI SDK, which it lists as a peer dependency, pinned to an exact version while UI SDK is in beta.

## Install the packages

```bash
bun add @agar/react @ui-sdk/react@0.1.0-beta.14 @ui-sdk/core@0.1.0-beta.14
```

Or with npm:

```bash
npm install @agar/react @ui-sdk/react@0.1.0-beta.14 @ui-sdk/core@0.1.0-beta.14
```

`@agar/core`, the framework-free jelly engine, comes with `@agar/react`.

## Add the stylesheet

Import Agar's stylesheet once, at the top of your app, before your own CSS.

```tsx
// app/layout.tsx
import '@agar/react/styles.css';
```

It declares `@layer ui-sdk, agar;`, so Agar's styles win over UI SDK's and your own unlayered CSS wins over both. You don't need to declare the layers yourself.

## Use a component

Each component is its own entry point, so you only ship what you import.

```tsx
'use client';

import { Switch } from '@agar/react/switch';

export function Settings() {
  return (
    <label>
      Airplane mode
      <Switch />
    </label>
  );
}
```

Agar's components are client components, marked `'use client'`. You can render them from a server component.

## Server rendering

Importing Agar has no side effects. The jelly's renderer and animation loop start with the first component that mounts in the browser, so Agar is safe to server-render. Until the jelly draws, each component shows a plain CSS version of itself.
