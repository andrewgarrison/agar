These docs are written to be read by AI agents as easily as by people. Every page is available as plain Markdown, and the whole site is indexed for agents.

## llms.txt

[/llms.txt](/llms.txt) lists every page, with a one-line summary and a link to its Markdown, in the [llms.txt](https://llmstxt.org) format. Give it to your agent as the starting point.

[/llms-full.txt](/llms-full.txt) is every page in one file, for agents that would rather read everything at once.

## Markdown pages

Add `.md` to any page's address to get its Markdown: [/button.md](/button.md), [/switch.md](/switch.md). The home page is [/index.md](/index.md). Live examples become their source code.

Agents that send `Accept: text/markdown` get Markdown from the page's own address, too:

```bash
curl -H 'Accept: text/markdown' https://<docs-host>/button
```

## On every page

Each page has a **Copy page** button, which copies its Markdown, ready to paste into a chat, and a **View as Markdown** link.

## Tips for agents

- Import each component from its own entry point, such as `@agar/react/button`, and import `@agar/react/styles.css` once.
- Don't add ARIA that a component already sets. The API reference lists what each part renders.
- Style through the custom properties and data attributes in each page's API reference, not internal class names.
- Never put meaning in the jelly. It's decoration.
