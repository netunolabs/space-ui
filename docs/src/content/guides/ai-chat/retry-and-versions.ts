import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "custom-modifiers",
      title: "Your own adjustments",
      description:
        "`modifiers` replaces the menu next to retry. Keep the ones you want from `retryModifiers` and add your own: `onRetryWith` receives the `value` of the choice, and screen readers hear its `announcement`.",
    },
    {
      id: "locked-after-publish",
      title: "Locked after publishing",
      description:
        "`disabledReason` blocks retry and its menu with a reason in the tooltip, here once the caption is published or the versions are used up. Without `onValueChange` the switcher only shows the count, which fits a version that is already out.",
    },
  ],
  api: [
    {
      component: "RetryAction",
      description:
        'The "Tentar de novo" button, with the adjustments menu beside it when `onRetryWith` is set. Put it in a `MessageActions` bar; `AgentMessageActions` already includes it.',
      props: [
        {
          name: "onRetry",
          type: "() => void",
          description:
            "Asks for another version as it is. Without it, the retry button is disabled.",
        },
        {
          name: "onRetryWith",
          type: "(modifier: string) => void",
          description:
            'Adds the menu of adjustments and receives the chosen `value`, such as `"shorter"` or `"formal"`.',
        },
        {
          name: "modifiers",
          type: "RetryModifier[]",
          default: "retryModifiers",
          description:
            'The adjustments in the menu, each `{ value, label, icon, announcement }`. The defaults are "Mais curto", "Mais longo", "Mais formal", "Mais descontraído" and "Outra abordagem".',
        },
        {
          name: "disabledReason",
          type: "string",
          description:
            'Blocks both buttons and gives the reason in the tooltip, such as "Espere o agente terminar" or "A legenda já foi publicada".',
        },
        {
          name: "menuOpen",
          type: "boolean",
          description:
            "Whether the adjustments menu is open. Pass it with `onMenuOpenChange` to control it.",
        },
        {
          name: "defaultMenuOpen",
          type: "boolean",
          description: "Whether the menu starts open, when uncontrolled.",
        },
        {
          name: "onMenuOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the adjustments menu opens or closes.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the pair of buttons.",
        },
      ],
    },
    {
      component: "VersionSwitcher",
      description:
        "The ‹ 2/3 › control for a message with several versions, in the reply's bar or above an edited message. With fewer than two versions it renders nothing.",
      props: [
        {
          name: "value",
          type: "number",
          required: true,
          description: "The version in view, counting from 0.",
        },
        {
          name: "count",
          type: "number",
          required: true,
          description: "How many versions there are.",
        },
        {
          name: "onValueChange",
          type: "(value: number) => void",
          description:
            "Runs with the new version on the arrows and on Alt + ← →. Without it, the arrows are off and the count is read-only.",
        },
        {
          name: "generating",
          type: "boolean",
          description:
            "A new version is on its way: a spinner joins the count and the arrows stop. Count it already, with `value` on the last one.",
        },
      ],
    },
  ],
  accessibility: [
    '"Tentar de novo" and "Tentar de novo com ajuste" are icon buttons with those names; the second opens a menu that the arrow keys move through.',
    'Retrying announces "Gerando outra versão", and an adjustment announces its own `announcement`, such as "Gerando uma versão mais curta".',
    "`disabledReason` sets `aria-disabled` on both buttons, so they keep their Tab stops, and the tooltip gives the reason as its description.",
    'Screen readers hear the switcher as "Versão 2 de 3" instead of the visual "2/3", and a change is announced as "Mostrando a versão 3 de 3".',
    '"Versão anterior" and "Próxima versão" keep their Tab stops when they cannot move, at the ends or while `generating`.',
    "With focus anywhere in the message `article`, Alt + ← and Alt + → switch versions. In a text field they still move by word, and at the ends the key is held so the browser does not go back.",
  ],
}
