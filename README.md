# space-ui

O UI kit da Netuno: componentes sobre o [ui-sdk](https://ui-sdk.dev) (comportamento e acessibilidade), com o visual do [shadcn/ui](https://ui.shadcn.com) calibrado para a marca. Storybook para desenvolver e uma doc em Vite para documentar.

Documentação: [space-ui.netuno.studio](https://space-ui.netuno.studio).

O kit é um **registry do shadcn**: o app roda `shadcn add @space-ui/<componente>` e recebe o código-fonte, que passa a ser dele. Como configurar o app está na página Installation da doc ([`docs/src/pages/installation.tsx`](docs/src/pages/installation.tsx)).

| Pasta | O que é | Porta |
| --- | --- | --- |
| [`registry/`](registry/) | **O kit**: componentes e stories em `ui/`, o `partClass` em `lib/`, os tokens e o plugin do Vite em `setup/`, e o Storybook. | `:6106` |
| [`registry.json`](registry.json) e [`public/r/`](public/r/) | **O que o app recebe.** Gerados por `just registry` a partir de `registry/` e commitados: o app os lê pela tag. | |
| [`docs/`](docs/) | **A documentação**, uma SPA em Vite + React. As páginas de componente saem dos dados em `docs/src/content/`. Importa o kit por `@/components/ui/*`, como um app depois do `shadcn add`. | `:3106` |

## Comandos

```bash
just               # lista os comandos
just storybook     # Storybook em :6106
just docs          # documentação em :3106
just dev           # os dois juntos
just lint          # Biome: lint e formatação, sem alterar nada
just format        # corrige o que o Biome sabe corrigir
just registry      # gera registry.json e public/r depois de mexer no kit
just check         # lint, stories, registry, typecheck e build: o portão de correção
just quality       # tamanho, complexidade, código morto, camadas e as regras da casa
just comments      # a regra de comentários do CLAUDE.md
just audit         # vulnerabilidades nas dependências de produção
just ci-lint       # actionlint e shellcheck (Docker)
just secrets-scan  # gitleaks no histórico (Docker)
```

As portas mudam com `SPACE_UI_STORYBOOK_PORT` e `SPACE_UI_DOCS_PORT`. Elas não são as 6006/3006 de costume para não colidir com outro Storybook na mesma máquina.

## CI

Todo PR e todo push na `main` rodam [`ci.yml`](.github/workflows/ci.yml): `repo / secrets` (gitleaks), `repo / lint` (actionlint e shellcheck), `repo / comments`, `check`, `quality`, `stories 1/4` a `4/4` e `audit`. Todos são obrigatórios no ruleset da `main` ([`.github/rulesets/main.json`](.github/rulesets/main.json)). As tags `v*` não mudam nem saem depois de criadas ([`tags.json`](.github/rulesets/tags.json)), porque os apps instalam por elas. As actions são fixadas pelo commit.

Não há pacote: o release é só tag e notas. No push da `main`, depois dos checks, o job `release` roda o semantic-release ([`.releaserc.json`](.releaserc.json)), que cria a tag `vX.Y.Z` e a Release. Só contam os commits que mudaram `public/r/`, o que o app recebe: um commit só da doc não gera tag. A versão vem do Conventional Commit (`feat` é minor, `!` é major, o resto é patch). `just release-dry-run` mostra a próxima versão.

## Como está montado

- **Workspace pnpm na raiz.** `registry/` e `docs/` dividem um lockfile e uma store. As versões do ui-sdk, do `cn` e do `cva` ficam no catálogo, e o item `setup` as declara exatas.
- **Um item por componente.** [`scripts/registry/build.mjs`](scripts/registry/build.mjs) gera o `registry.json`: cada arquivo de `ui/` vira um item, e as dependências saem dos imports. O `just check-registry` recusa o `public/r` desatualizado e o import fora do contrato.
- **O contrato dos imports.** `@/lib/part-class` (o CLI reescreve para o alias do app), `./<componente>` entre componentes (todos caem na mesma pasta) e pacotes npm declarados em `registry/package.json`. O resto o CLI não reescreve, e quebraria no app.
- **`partClass`** (`@/lib/part-class`): no ui-sdk, o `className` de uma parte pode ser função do estado. Todo wrapper junta a classe base com a de quem usa por ele.
- **`cn` vem do pacote [`cn`](https://github.com/shadcn-ui/cn)** (o substituto oficial do shadcn para `clsx` + `tailwind-merge`).
- **A doc é uma SPA estática.** O `just build` grava `docs/dist/`. Quem servir precisa responder na raiz do domínio e devolver o `index.html` em qualquer rota que não seja arquivo, porque as rotas são do React Router.
- **Tokens num arquivo só** (`registry/setup/space-ui.css`), com `light-dark()`. O tema vem de `data-theme` no `<html>`: `light` (padrão), `dark` ou `system`.

## Componente novo

O componente é um wrapper fino sobre o ui-sdk.

1. Ler a página do componente em `registry/node_modules/@ui-sdk/react/docs/components/<nome>.md` (partes, atributos `data-*`, variáveis CSS). O [`registry/AGENTS.md`](registry/AGENTS.md) tem o roteiro para agentes.
2. Escrever `registry/ui/<nome>.tsx`: o visual do shadcn calibrado para a marca, com os estados do ui-sdk como variantes do Tailwind (`data-open:`, `data-checked:`, …) e `partClass` para aceitar `className` como função. As decisões de desenho vão na descrição da PR, não num comentário de cabeçalho.
3. Escrever `registry/ui/<nome>.stories.tsx`
4. Na doc, a página de uso (Showcase, Installation, Usage, Examples, API reference e Accessibility; no chat, também In the product e States). O kit fica em `general/` e o chat em `ai-chat/`, e o nome do arquivo é o slug da página:
   - **Entrada:** um componente do kit ganha página pela entrada em `docs/src/content/general-entries.ts` (slug, nome, descrição e `imports`, o que a página mostra no import). Um do chat preenche o `registry` da entrada dele em `docs/src/content/ai-chat/<seção>.ts`, que já traz os estados e o exemplo do produto.
   - **Showcase:** `docs/src/demos/general/<slug>.tsx` ou `docs/src/demos/ai-chat/<slug>.tsx`, com `export default`. É o demo vivo sobre a pintura, e o código dele é o bloco Usage: curto e idiomático, porque é o primeiro que o leitor copia. Texto em inglês no kit e em pt-BR no chat.
   - **Guia:** `docs/src/content/guides/<slug>.ts` ou `docs/src/content/guides/ai-chat/<slug>.ts`, só dados (o `just check-docs` o lê no Node): `export const guide: Guide = { examples, api, accessibility }`. Os modelos são `guides/dialog.ts` e `guides/ai-chat/agent-message.ts`.
   - **Exemplos:** um arquivo por exemplo do guia, em `docs/src/demos/examples/<slug>/<id>.tsx` ou `docs/src/demos/examples/ai-chat/<slug>/<id>.tsx`. O código mostrado é o do arquivo, então ele se escreve como código de app.
   - **Imports de demo e exemplo:** só `react`, `cn`, `class-variance-authority`, `@tabler/icons-react`, `@ui-sdk/*`, `@/components/ui/…` e `@/lib/…`, como um app depois do `shadcn add`.
   - **Demo do produto** (uma tela composta, nas visões gerais e na Introduction): `docs/src/demos/products/<nome>.tsx`, com as partes em `<nome>.<parte>.tsx`, registrado em `docs/src/content/products.ts` e posto na página com o `ProductShowcase`.
   - **`just check-docs`** recusa item do registry sem página, página que aponta para item que não existe ou importa o que ele não exporta, página sem guia, guia sem as três listas, id de exemplo fora de kebab-case ou repetido, exemplo sem arquivo e arquivo sem exemplo, componente da API que o item não exporta, prop ou valor que não aparece no código do item, das dependências diretas dele ou na doc do ui-sdk, e demo com import fora da lista.
5. `just registry`, para o item entrar no `registry.json` e no `public/r`
6. `just check`, `just quality` e `just comments`: recusam lint quebrado, componente sem story, registry desatualizado, import fora do contrato, código morto, cor fora dos tokens e comentário longo

Componente que não existe no ui-sdk se constrói com `definePrimitive` (`@ui-sdk/core`) + `createParts` (`@ui-sdk/react/primitive`), como o `PlatformPicker`.

## Requisitos

Node 26 (`.nvmrc`), pnpm 12 (versão em `packageManager`), [just](https://just.systems) e Docker para `ci-lint` e `secrets-scan`. Se o Node vem do nvm e não está no `PATH` (shells não interativos), o `justfile` encontra a v26 instalada sozinho.

## Contribuir

Veja o [`CONTRIBUTING.md`](CONTRIBUTING.md). Falha de segurança não vai em issue: siga o [`SECURITY.md`](SECURITY.md).

## Licença

O código é [MIT](LICENSE). Parte dos componentes adapta o [shadcn/ui](https://github.com/shadcn-ui/ui), também MIT: o aviso está em [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

A licença não cobre o nome, o logo e a marca Netuno. As pinturas da doc estão em domínio público, com a fonte de cada uma em [`docs/src/content/scenery.ts`](docs/src/content/scenery.ts).
