import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "over-limit",
      title: "Over the platform limit",
      description:
        "`limit` adds a character counter to the header. Past the limit it turns red and says by how much, so the person knows before pasting.",
    },
    {
      id: "no-label",
      title: "Without a label",
      description:
        "With no `label` there is no header: the copy button floats in the top corner and the text leaves room for it. `announcement` is what screen readers hear after copying.",
    },
    {
      id: "long-script",
      title: "A long script",
      description:
        "Past 360px the block scrolls inside itself, with the end faded until you reach it. While it scrolls it becomes a region with a Tab stop, so the keyboard can read it too.",
    },
    {
      id: "shared-wrap",
      title: "One wrap choice for every link",
      description:
        '`variant="code"` sets links in mono on a single line, scrolling sideways, with a "Quebrar linhas" toggle. `wrap` and `onWrapChange` move that choice to your app: here both links wrap together.',
    },
  ],
  api: [
    {
      component: "CopyBlock",
      description:
        "A recessed box with text ready to copy, such as a caption, hashtags, a script or a link, in place of a code block in the reply.",
      props: [
        {
          name: "text",
          type: "string",
          required: true,
          description: "The text shown and copied, with its line breaks.",
        },
        {
          name: "label",
          type: "string",
          description:
            'What it is, at the top left: "Legenda", "Hashtags", "Link com UTM", "Roteiro". Without it, there is no header and the copy button floats in the corner.',
        },
        {
          name: "variant",
          type: '"prose" | "code"',
          default: '"prose"',
          description: "How the text is set.",
          values: [
            {
              name: "prose",
              description:
                "The reply's font, wrapping as text. For captions, hashtags and scripts.",
            },
            {
              name: "code",
              description:
                'Mono on a single line that scrolls sideways, with the "Quebrar linhas" toggle. For links, UTM parameters and code.',
            },
          ],
        },
        {
          name: "limit",
          type: "number",
          description:
            'The platform\'s character limit. It shows a counter such as "98/2.200", which turns red with "passou 33" past the limit.',
        },
        {
          name: "wrap",
          type: "boolean",
          description:
            'Whether a `code` block wraps its lines. Pass it with `onWrapChange` to control the "Quebrar linhas" toggle.',
        },
        {
          name: "defaultWrap",
          type: "boolean",
          default: "false",
          description:
            "Whether a `code` block starts wrapped, when uncontrolled.",
        },
        {
          name: "onWrapChange",
          type: "(wrap: boolean) => void",
          description: 'Runs when "Quebrar linhas" is pressed.',
        },
        {
          name: "announcement",
          type: "string",
          default: '"Copiado"',
          description:
            'What screen readers hear after copying, such as "Legenda copiada".',
        },
        {
          name: "onCopy",
          type: "(text: string) => void",
          description:
            "Runs after the text reached the clipboard, such as to count which suggestions people use.",
        },
      ],
    },
  ],
  accessibility: [
    'The copy button is named "Copiar". After a copy it is named "Copiado" with a check for 2 seconds, and screen readers hear the `announcement`; a failure reads "Não deu para copiar".',
    'When the text scrolls, its box becomes a `region` with a Tab stop, named after the label, such as "Roteiro, role para ler", so the keyboard can scroll it. A block that fits adds no Tab stop.',
    'Screen readers hear the counter as words, "313 de 280 caracteres, passou 33", instead of the visual "313/280".',
    '"Quebrar linhas" is a toggle button that reports its state with `aria-pressed`.',
    "The header is left out of a selection, so copying by hand takes only the text.",
    "The fade at the end of a scrolling block turns off its transition when the system asks for reduced motion.",
  ],
}
