import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "while-working",
      title: "While the agent works",
      description:
        '`disabledActions` turns an action off and gives the reason, shown on hover. Here "Pedir ajuste" waits for the agent to finish, while "Citar na conversa" and "Copiar" still work. Turn the switch off and select again to ask for an adjustment.',
    },
    {
      id: "touch",
      title: "On touch screens",
      description:
        '`touch` opens the menu 24px below the last selected line, away from the system\'s handles, with 36px buttons and "Citar" for short. Without it, the menu follows the last pointer used in the area. `onCopy` gets the text "Copiar" put on the clipboard.',
    },
  ],
  api: [
    {
      component: "SelectionMenu",
      description:
        "Wraps a reply and opens a small menu over the passage the person selects in it. The menu opens only when both ends of the selection are inside. It takes the attributes of a `div`, and Cmd + C inside it copies plain text, with mentions in their text form.",
      props: [
        {
          name: "children",
          type: "ReactNode",
          required: true,
          description: "The reply, such as an `AgentMessage`.",
        },
        {
          name: "onQuote",
          type: "(text: string) => void",
          description:
            '"Citar na conversa": gets the passage as plain text, for the app to quote it in the composer.',
        },
        {
          name: "onAdjust",
          type: "(text: string) => void",
          description:
            '"Pedir ajuste": gets the passage, for the app to quote it in the composer with a request such as "Ajuste este trecho: ".',
        },
        {
          name: "onCopy",
          type: "(text: string) => void",
          description:
            '"Copiar" puts the passage on the clipboard by itself; this runs after it worked.',
        },
        {
          name: "disabledActions",
          type: 'Partial<Record<"quote" | "adjust" | "copy", string>>',
          description:
            'Actions to turn off, each with the reason shown on hover, such as `{ adjust: "Espere o agente terminar" }`.',
        },
        {
          name: "touch",
          type: "boolean",
          description:
            "The touch layout: below the selection, with bigger buttons. Without it, it follows whether the last pointer in the area was a finger.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the menu opens and closes.",
        },
      ],
    },
  ],
  accessibility: [
    'The menu is a toolbar named "Ações do trecho": one Tab stop, after the text, with the arrow keys moving between its buttons. Opening it does not take focus from where it is.',
    "A turned-off action stays focusable with `aria-disabled` and does nothing when pressed; its reason is in the `title`.",
    "Escape closes the menu and clears the selection. If focus was in the menu, it goes back to where it was before, or to the reply area.",
    'After an action the menu closes, and a polite live region says "Trecho citado", "Trecho citado com pedido de ajuste" or "Trecho copiado".',
    "Pressing a menu button with the mouse keeps the selection, and the menu also closes on a click outside or when the passage scrolls out of view.",
    "The menu's fade and scale are off under reduced motion.",
  ],
}
