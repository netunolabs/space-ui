<p align="center">
  <a href="https://space-ui.netuno.studio">
    <img src=".github/assets/cover.webp" alt="space-ui, UI components for the AI age. A chat where an agent shows the results of a campaign and asks for approval to activate an ad." width="100%">
  </a>
</p>

<p align="center">
  <strong>More than 120 accessible React components for AI apps.</strong><br>
  You copy the code into your app, and it is yours.
</p>

<p align="center">
  <a href="https://space-ui.netuno.studio/demo">Demo</a> ·
  <a href="https://space-ui.netuno.studio/components">Components</a> ·
  <a href="https://space-ui.netuno.studio/introduction">Docs</a>
</p>

## Use with AI

Paste this into Claude Code, Cursor or any other coding agent:

```text
Set up space-ui in this app by following
https://space-ui.netuno.studio/llms.txt
Then build a chat screen with its components.
```

Change the last line to whatever you want to build.

## Install it yourself

You need an app with Vite, React and Tailwind CSS.

**1.** Add space-ui to your `components.json`:

```json
{
  "style": "ui-sdk-space",
  "registries": {
    "@space-ui": "https://raw.githubusercontent.com/netunolabs/space-ui/v0.4.0/public/r/{name}.json"
  }
}
```

**2.** Add the setup, then your first component:

```bash
npx shadcn@latest add @space-ui/setup
npx shadcn@latest add @space-ui/button
```

**3.** Follow the [quick start](https://space-ui.netuno.studio/quick-start) to connect the styles.

## Contributing

Issues and pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md), and report security problems through [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE). It does not cover the space-ui name, logo and brand. Some components adapt [shadcn/ui](THIRD_PARTY_NOTICES.md).

<sub>Painting on the cover: <a href="https://commons.wikimedia.org/wiki/File:Frederic_Edwin_Church_-_Twilight_in_the_Wilderness.jpg">Twilight in the Wilderness</a>, Frederic Edwin Church, 1860. Public domain.</sub>
