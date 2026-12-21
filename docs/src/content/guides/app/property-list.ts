import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "rich-values",
      title: "Rich values",
      description:
        "A value can be any node, such as a `StatusDot` with its text. `mono` sets ids and model names in the monospaced face.",
    },
    {
      id: "copy-values",
      title: "Values worth copying",
      description:
        "`copyText` adds a copy button next to the value. `getCopyLabel` names each button from the item's label, and `copiedLabel` is the name while the check shows.",
    },
    {
      id: "empty",
      title: "Before there is anything to show",
      description:
        "With no items, `emptyLabel` takes the place of the list, such as while a request is still running.",
    },
  ],
  api: [
    {
      component: "PropertyList",
      description:
        "A `dl` with the labels on the left and the values on the right. A long value wraps inside its column, and the labels keep their width.",
      props: [
        {
          name: "items",
          type: "{ label, value, mono?, copyText? }[]",
          required: true,
          description:
            "The pairs, in order. `value` is any node; `mono` sets it in the monospaced face; `copyText` adds a button that copies that text, not the rendered value. A label can repeat.",
        },
        {
          name: "getCopyLabel",
          type: "(label: string) => string",
          default: '"Copy " + label',
          description: "The name of each copy button, from the item's label.",
        },
        {
          name: "copiedLabel",
          type: "string",
          default: '"Copied"',
          description:
            "The button's name and the announcement for 2 seconds after it copies.",
        },
        {
          name: "emptyLabel",
          type: "ReactNode",
          description:
            "Shown in a `p` in place of the list when `items` is empty; the other props go on it, and `ref` stays on the list. Without it, an empty list renders an empty `dl`.",
        },
      ],
    },
  ],
  accessibility: [
    "The list is a `dl`: screen readers announce each label as a term and the value after it as its definition.",
    'Each copy button has its own name from the label, such as "Copy Request ID", so a list with several of them still reads clearly.',
    'Copying swaps the icon for a check, renames the button to "Copied" and announces it in a polite live region.',
    "Labels use the faint text color, which still passes 4.5:1 on the page and on sunken surfaces.",
  ],
}
