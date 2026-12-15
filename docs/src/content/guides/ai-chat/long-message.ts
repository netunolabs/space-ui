import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "agent-side",
      title: "A quote inside a reply",
      description:
        '`lines` sets how much shows while folded, here 5, and the default `side="start"` puts the button on the left, as in a reply. The line height comes from `bodyClassName`, so set the `leading` there.',
    },
    {
      id: "controlled",
      title: "Keep what was opened",
      description:
        '`expanded` and `onExpandedChange` move the state to your app, for an "Abrir todas" button or for a virtualized list, where a message leaves the page as it scrolls away and should come back open.',
    },
    {
      id: "huge-paste",
      title: "A huge paste",
      description:
        'A string longer than `previewLength`, here 2,000, renders only its start while folded, cut at a space, so a pasted export of 400 orders does not put over 18,000 characters on the page. "Mostrar mais" renders all of it.',
    },
  ],
  api: [
    {
      component: "LongMessage",
      description:
        'Folds a long message to a few lines with a faded end and a "Mostrar mais" button. A message that fits shows no button and no fade.',
      props: [
        {
          name: "children",
          type: "ReactNode",
          required: true,
          description:
            "The message. Only a plain string is cut by `previewLength`.",
        },
        {
          name: "side",
          type: '"start" | "end"',
          default: '"start"',
          description: "Where the button sits.",
          values: [
            {
              name: "start",
              description: "On the left, under an agent's reply.",
            },
            {
              name: "end",
              description: "On the right, under the person's bubble.",
            },
          ],
        },
        {
          name: "lines",
          type: "number",
          default: "15",
          description:
            "How many lines show while folded, measured in the line height of `bodyClassName`.",
        },
        {
          name: "expanded",
          type: "boolean",
          description:
            "Whether it is open. Pass it with `onExpandedChange` to control it.",
        },
        {
          name: "defaultExpanded",
          type: "boolean",
          default: "false",
          description: "Whether it starts open, when uncontrolled.",
        },
        {
          name: "onExpandedChange",
          type: "(expanded: boolean) => void",
          description:
            'Runs on "Mostrar mais" and "Mostrar menos", and when focus opens it.',
        },
        {
          name: "bodyClassName",
          type: "string",
          description:
            "Classes for the box around the text, such as a bubble, with the font size and `leading`. The button stays outside it.",
        },
        {
          name: "previewLength",
          type: "number",
          default: "4000",
          description:
            "Past this many characters, a folded string renders only its start, cut at a space, so a huge paste does not weigh on the page.",
        },
      ],
    },
  ],
  accessibility: [
    '"Mostrar mais" is a button with `aria-expanded` and `aria-controls` pointing at the text, and it reads "Mostrar menos" once open.',
    "While folded, the whole text stays in the accessibility tree and only the screen clips it, so screen readers read all of it. A string past `previewLength` is the exception: only its start is on the page until it opens.",
    "Tabbing to a link hidden under the fade opens the message and scrolls the link into view, so focus never lands on something you cannot see.",
    "Folding a message whose top is above the screen keeps its end, and the button, in the same place, so the button does not run from the pointer or the finger.",
  ],
}
