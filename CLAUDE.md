# space-ui

A UI kit for AI apps, built on the ui-sdk and delivered as a shadcn registry (`shadcn add @space-ui/<name>`). See [CONTRIBUTING](CONTRIBUTING.md#how-the-repository-works) for the map of the folders and the steps for a new component. The README is for the people who use the kit: keep technical details out of it.

The repo is public: no secret, internal URL, customer data or private repository name in the code, commits, PRs or issues. Examples use `example.com`, also in place of the brand's domain.

Everything is in English: code, identifiers, interface text, examples, docs, comments, commits, PRs and issues.

Plans, specs and artifacts stay out of this repo. A local draft can live in `notes/`, which is in `.gitignore`; the `docs/` folder is the documentation app.

`CLAUDE.md` files are a map and a set of rules, not a diary: add what would make someone act differently tomorrow, in one line, in place of the line that aged. The why goes in the commit and in the PR description.

Commits follow Conventional Commits (`feat:`, `fix:`, `ci:`, `docs:`). Use `!` only when the change breaks the code of someone who already copied a component: a prop, export or token renamed or removed.

## Comments

The default is no comment: names, types and tests say what the code does. A comment exists only when it says what the code cannot say:

- a trap or an invisible boundary;
- the why of something that looks wrong or redundant (a workaround for an external bug, a deliberate duplication);
- a contract with something outside the file (the ui-sdk, the shadcn CLI, the app that copies the component).

When it exists: **at most 2 lines and 160 characters**, in the present tense, one idea only. **Never**: a date, history, what was already tried, measurements, a spec reference as decoration, an all-caps title, a separator, a header that repeats the path, JSDoc that repeats the signature, commented-out code, a TODO without an issue. Long reasoning goes in the PR description. When in doubt, delete it or rename something.

## Commands

The `justfile` is the index of commands: `just` lists them all. After a change in `registry/`, run `just registry`: `public/r` is generated and committed. Before you call something done: `just check`, `just quality` and `just comments`. A hook runs the comment lint on every edited file. The CI guards (`just audit`, `just ci-lint`, `just secrets-scan`) also run locally; the last two need Docker.

Node comes from nvm (version in `.nvmrc`). In non-interactive shells it may not be on the `PATH`; the `just` commands already handle that.
