# space-ui

Um UI kit para apps com IA, sobre o ui-sdk, entregue como um registry do shadcn (`shadcn add @space-ui/<nome>`). Veja o [README](README.md) para o mapa das pastas e o roteiro de um componente novo.

O repo é público: nada de segredo, URL interna, dado de cliente ou nome de repositório privado no código, nos commits, nas PRs ou nas issues. Exemplos usam `example.com`, inclusive no lugar do domínio da marca.

Plano, spec e artifact não entram neste repo. Rascunho local pode ficar em `notes/`, que está no `.gitignore`; a pasta `docs/` é o app de documentação.

Os `CLAUDE.md` são mapa e regra, não diário: entra o que faria alguém agir diferente amanhã, numa linha, no lugar da que envelheceu. O porquê vai no commit e na descrição da PR.

Commits, PRs e comentários em português; arquivos e identificadores em inglês. Commits em Conventional Commits (`feat:`, `fix:`, `ci:`, `docs:`). `!` só quando quebra o código de quem já copiou um componente: prop, export ou token renomeado ou removido.

## Comentários

O padrão é não comentar: nome, tipo e teste dizem o que o código faz. Um comentário só existe quando diz o que o código não consegue dizer:

- uma armadilha ou fronteira invisível;
- o porquê de algo que parece errado ou redundante (contorno de bug externo, duplicação proposital);
- um contrato com algo fora do arquivo (o ui-sdk, o CLI do shadcn, o app que copia o componente).

Quando existe: **no máximo 2 linhas e 160 caracteres**, em português, no presente, uma ideia só. **Nunca**: data, histórico, o que já se tentou, medições, referência a spec como enfeite, título em caixa-alta, separador, cabeçalho que repete o caminho, JSDoc que repete a assinatura, código comentado, TODO sem issue. O raciocínio longo vai na descrição da PR. Na dúvida, apague ou renomeie.

## Comandos

O `justfile` é o índice de comandos: `just` lista todos. Depois de mexer em `registry/`, rode `just registry`: o `public/r` é gerado e commitado. Antes de dar algo por pronto: `just check`, `just quality` e `just comments`. Um hook roda o lint de comentários a cada arquivo editado. Os guards do CI (`just audit`, `just ci-lint`, `just secrets-scan`) também rodam na máquina; os dois últimos pedem Docker.

O Node vem do nvm (versão em `.nvmrc`). Em shells não interativos ele pode não estar no `PATH`; os comandos do `just` já resolvem isso.
