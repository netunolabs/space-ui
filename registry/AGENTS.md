# Agents in space-ui

## ui-sdk

The components in `ui/` are built on the [ui-sdk](https://ui-sdk.dev) (`@ui-sdk/react` and `@ui-sdk/core`). Before you change them:

1. Follow the ui-sdk skill if it is installed. If it is not, it ships in the package: `node_modules/@ui-sdk/core/skills/ui-sdk/SKILL.md`.
2. Read `node_modules/@ui-sdk/react/docs/llms.txt`.
3. To build a new component (with no equivalent in the catalog), search `node_modules/@ui-sdk/react/docs/core.md` for the section title (the file is large, don't read all of it) and read `rendering.md` next to it.

Each component in the catalog has its page in `node_modules/@ui-sdk/react/docs/components/<name>.md`, with the parts, the `data-*` state attributes and the CSS variables you can style.
