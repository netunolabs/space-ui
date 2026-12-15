# Agentes no space-ui

## ui-sdk

Os componentes de `ui/` são construídos sobre o [ui-sdk](https://ui-sdk.dev) (`@ui-sdk/react` e `@ui-sdk/core`). Antes de mexer neles:

1. Siga a skill do ui-sdk se ela estiver instalada. Se não estiver, ela vem no pacote: `node_modules/@ui-sdk/core/skills/ui-sdk/SKILL.md`.
2. Leia `node_modules/@ui-sdk/react/docs/llms.txt`.
3. Para construir um componente novo (sem equivalente no catálogo), busque em `node_modules/@ui-sdk/react/docs/core.md` pelo título da seção (o arquivo é grande, não leia inteiro) e leia `rendering.md` ao lado dele.

Cada componente do catálogo tem a sua página em `node_modules/@ui-sdk/react/docs/components/<nome>.md`, com as partes, os atributos `data-*` de estado e as variáveis CSS que dá para estilizar.
