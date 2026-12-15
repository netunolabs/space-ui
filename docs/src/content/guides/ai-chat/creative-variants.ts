import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "generating",
      title: "While the variants are written",
      description:
        'A variant with `generating` shows a skeleton in its column, with no checkbox or actions, and each column fills in on its own. When one is ready, screen readers hear "Variação B pronta". Here Refazer todas sets them all back to `generating`.',
    },
    {
      id: "search-ad-limits",
      title: "Limits of another network",
      description:
        "A search ad allows 30 characters in the headline and 90 in the text, so `headlineLimit` and `textLimit` change the counters. B is over the limit: edit its headline with the pencil and save with Enter. The component does not keep the new headline, so `onHeadlineChange` writes it back into `variations`.",
    },
    {
      id: "recommended",
      title: "Selection driven by the app",
      description:
        "With `selected` and `compare` in your state, the agent's advice can select A and C and turn on Comparar, which marks each variant's `changes`. The person still changes both, and you hear it through `onSelectedChange` and `onCompareChange`.",
    },
  ],
  api: [
    {
      component: "CreativeVariations",
      description:
        "The variants side by side from a 640px container, one under the other below that, with a footer to select, redo, compare and create the test.",
      props: [
        {
          name: "variations",
          type: "CreativeVariation[]",
          required: true,
          description: "The variants, in the order of the columns.",
        },
        {
          name: "selected",
          type: "string[]",
          description:
            "The `id`s of the selected variants, when you control the selection. They come back in the order of `variations`.",
        },
        {
          name: "defaultSelected",
          type: "string[]",
          default: "[]",
          description: "The variants selected at first, when uncontrolled.",
        },
        {
          name: "onSelectedChange",
          type: "(ids: string[]) => void",
          description:
            "Runs when a checkbox changes, with every selected `id`.",
        },
        {
          name: "compare",
          type: "boolean",
          description:
            "Whether Comparar is on and the `changes` of each variant are marked, when you control it.",
        },
        {
          name: "defaultCompare",
          type: "boolean",
          default: "false",
          description: "Whether Comparar starts on, when uncontrolled.",
        },
        {
          name: "onCompareChange",
          type: "(compare: boolean) => void",
          description: "Runs when the person turns Comparar on or off.",
        },
        {
          name: "headlineLimit",
          type: "number",
          default: "40",
          description:
            "The headline's character limit. Over it, the counter turns red. The default is Meta Ads'.",
        },
        {
          name: "textLimit",
          type: "number",
          default: "125",
          description:
            "The text's character limit, with the same red counter. The default is Meta Ads'.",
        },
        {
          name: "onRedo",
          type: "(variation: CreativeVariation, redo: CreativeRedo) => void",
          description:
            "Runs when the person picks an option in a column's redo menu. Set `generating` on that variant while you write it again.",
          values: [
            {
              name: "shorter",
              description: "Mais curto: the same idea, with fewer words.",
            },
            {
              name: "angle",
              description: "Outro ângulo: a new argument for the same product.",
            },
          ],
        },
        {
          name: "onRedoAll",
          type: "() => void",
          description: "Runs when the person clicks Refazer todas.",
        },
        {
          name: "onHeadlineChange",
          type: "(variation: CreativeVariation, headline: string) => void",
          description:
            "Runs when an edited headline is saved with Enter or by leaving the field, only if it changed. Update `variations` with it.",
        },
        {
          name: "onCreateTest",
          type: "(ids: string[]) => void",
          description:
            "Runs when the person clicks Criar teste A/B, with the selected variants that are not generating. The button stays off until there are two.",
        },
        {
          name: "test",
          type: "CreativeTest",
          description:
            "The test that was created. The footer, with Comparar, gives way to its summary.",
        },
      ],
    },
    {
      component: "CreativeVariation",
      description: "The shape of each variant in `variations`.",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description:
            "What `selected`, `onSelectedChange` and `onCreateTest` use.",
        },
        {
          name: "label",
          type: "string",
          required: true,
          description:
            'The short name at the top of the column, such as `"A"`. It also names the column and its buttons.',
        },
        {
          name: "angle",
          type: "string",
          description: 'The argument, shown as "Ângulo: emoção".',
        },
        {
          name: "image",
          type: "{ src: string; alt: string }",
          description: "The ad's image, square, above the headline.",
        },
        {
          name: "headline",
          type: "string",
          required: true,
          description: "The headline, which the person can edit in place.",
        },
        {
          name: "text",
          type: "string",
          required: true,
          description: "The ad's text, cut at four lines.",
        },
        {
          name: "cta",
          type: "string",
          description: "The call to action, in an outlined tag under the text.",
        },
        {
          name: "changes",
          type: "string[]",
          description:
            "Passages of `headline` and `text` that set this variant apart. With Comparar on, each becomes a `<mark>`.",
        },
        {
          name: "generating",
          type: "boolean",
          description:
            "The variant is being written: a skeleton, no actions, and it does not count for the test.",
        },
        {
          name: "inTest",
          type: "boolean",
          description: 'Adds the "No teste" label to the column.',
        },
      ],
    },
    {
      component: "CreativeTest",
      description: "The shape of `test`.",
      props: [
        {
          name: "summary",
          type: "ReactNode",
          required: true,
          description:
            "What was created, such as the variants, the daily budget and the end date.",
        },
        {
          name: "actionLabel",
          type: "string",
          default: '"Ver o teste"',
          description: "The text of the button next to the summary.",
        },
        {
          name: "onAction",
          type: "() => void",
          description: "Adds that button, to open the test in the ad tool.",
        },
      ],
    },
  ],
  accessibility: [
    'Each variant is a `fieldset` named after it, such as "Variação B", with ", selecionada" or ", gerando" added to the name. A column that is generating is `aria-busy`, and its skeleton is hidden from screen readers.',
    'The checkbox reads "Selecionar a variação B". With the focus on it, ← and → move to the checkbox of the previous or next ready variant, and Space selects.',
    'Criar teste A/B stays in the tab order while it is off, and its text says what is missing, such as "Selecione 2 ou 3 para testar".',
    "Comparar is a toggle button with `aria-pressed`, and the passages it marks are `<mark>` elements.",
    'The redo button, "Refazer a variação B", opens a menu. While that column is generating, the focus waits on the column, and a live region announces "Variação B pronta" when it comes back.',
    'Editing a headline opens a field named "Título da variação B". Enter saves and Escape cancels, and both return the focus to the pencil. Over its limit, the headline counter adds "acima do limite" for screen readers.',
  ],
}
