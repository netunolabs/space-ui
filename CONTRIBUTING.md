# Contributing

Thanks for helping! Issues and pull requests are welcome in English or Portuguese.

Found a security problem? Don't open an issue. Follow [SECURITY.md](SECURITY.md).

## Before you start

- **Bugs:** open an issue with the component, the version, and the steps to reproduce it.
- **New components or bigger changes:** open an issue first, so we can agree on the idea before you write code.
- **Small fixes:** go straight to a pull request.

## Setup

You need Node 26, pnpm 12 and [just](https://just.systems).

```bash
just install
just storybook   # components, on :6106
just docs        # documentation, on :3106
```

The [README](README.md) explains the folders and how to add a component.

## Before you open a pull request

```bash
just registry    # only if you changed registry/: commit the generated files too
just check
just quality
just comments
```

- Add or update a story for every change in behavior. Each story runs as a test, with accessibility checks, in light and dark themes.
- Write the title as a [Conventional Commit](https://www.conventionalcommits.org), such as `fix: keep focus in the menu`. It becomes the commit message and sets the next version.
- Keep code comments rare and short: at most 2 lines, in Portuguese, like the rest of the code.
- Use `example.com` for sample URLs, and never include secrets or customer data.

## What happens next

A maintainer approves the CI run for pull requests from forks, then reviews the change. Every check must pass, and we squash on merge.

By contributing, you agree that your work is released under the [MIT license](LICENSE).
