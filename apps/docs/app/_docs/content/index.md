Agar is a design system and React component library. Its signature is jelly: soft-body surfaces that squash, stretch, wobble and settle on real spring physics, drawn with WebGL2 behind accessible components.

## How it's built

Every component has two layers.

- **Behaviour comes from [UI SDK](https://ui-sdk.dev).** Keyboard support, focus, dismissal, form participation and ARIA are UI SDK's. Agar never re-implements them.
- **The look comes from Agar.** Tokens, CSS and the jelly. Agar styles UI SDK's parts through the state they expose, and drives the jelly from the same state.

The jelly is decoration only. It never carries meaning: every state is in the markup, and every component works without it.

## Principles

- **Accessible first.** WCAG 2.2 AA, full keyboard support, and correct focus and ARIA. Every component is checked with axe, and under reduced motion and forced colours.
- **One WebGL context.** All the jelly on a page is drawn by one shared renderer and one animation loop, which sleeps once everything settles.
- **Progressive.** Without WebGL, Canvas 2D draws the jelly. Without any canvas, plain CSS takes over, and the component still works.
- **Themed with CSS.** Light and dark follow the OS or `data-theme` on `<html>`. Three custom properties re-theme the whole system.

## Next steps

- [Install Agar](/installation) and render your first component.
- [Theme it](/theming) with your own accent colour.
- Browse the components: [Button](/button), [Popover](/popover), [Switch](/switch) and [Tabs](/tabs).
- Using an AI agent? Point it at [/llms.txt](/llms.txt). See [Agents](/agents).
