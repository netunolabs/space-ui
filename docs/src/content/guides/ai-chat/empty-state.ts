import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "connect-first",
      title: "Before any account is connected",
      description:
        'With `accounts={[]}`, a "Conectar uma conta" tile comes first, with `connectHint` under it, and only the first three suggestions stay. Those whose `requires` is not connected are locked. Here `onConnect` connects Meta Ads after a moment, with `loading` on meanwhile, and the grid unlocks. The composer is a plain `Textarea`: any field works in `composerRef`.',
    },
    {
      id: "side-panel",
      title: "In a side panel",
      description:
        "Under 35rem wide the grid has one column, and the arrows move up and down. The composer is pinned to the bottom of the panel, outside the empty conversation, so only `composerRef` is passed; in the flex column above it, the empty conversation centers in the space left. ⌘ Enter or Ctrl Enter on a suggestion sends it, and the first message takes its place.",
    },
  ],
  api: [
    {
      component: "EmptyConversation",
      description:
        "The agent's introduction and the places to start, in a centered column up to 640px wide. Render it while the conversation has no messages, and swap it for the conversation after the first one.",
      props: [
        {
          name: "name",
          type: "string",
          required: true,
          description: "The agent's name, as the page's `h1`.",
        },
        {
          name: "description",
          type: "string",
          description:
            "One line under the name about what the agent does. It is cut with an ellipsis when it does not fit.",
        },
        {
          name: "hue",
          type: '"netuno" | "mare" | "nebulosa" | "saturno" | "aurora" | "marte"',
          default: '"netuno"',
          description: "The agent's color, on the 32px avatar.",
        },
        {
          name: "suggestions",
          type: "readonly EmptyConversationSuggestion[]",
          description:
            "The places to start. Four fill two rows of the two-column grid.",
        },
        {
          name: "loading",
          type: "boolean",
          default: "false",
          description:
            "Four skeleton rows take the place of the suggestions, while you fetch them or the accounts.",
        },
        {
          name: "accounts",
          type: "readonly ConnectedAccount[]",
          description:
            'The connected accounts. With some, a suggestion whose `requires` is missing is locked, and the footer lists them. Empty, "Conectar uma conta" comes first and only three suggestions stay. Without the prop, nothing locks and there is no footer.',
        },
        {
          name: "typing",
          type: "boolean",
          default: "false",
          description:
            "The person is writing in the composer: the suggestions dim.",
        },
        {
          name: "composer",
          type: "ReactNode",
          description:
            "The composer, under the suggestions and above the accounts line. Leave it out when your composer lives elsewhere, such as pinned to a panel.",
        },
        {
          name: "composerRef",
          type: "RefObject<HTMLTextAreaElement | HTMLInputElement | null>",
          description:
            "The composer's field. It gets the focus on mount and after a suggestion is chosen or sent, with the cursor at the end. With a `Composer`, pass the same `useRef` to its `editorRef`.",
        },
        {
          name: "autoFocusComposer",
          type: "boolean",
          default: "true",
          description:
            "Focuses `composerRef` on mount. Pass `false` when the empty conversation shares the page with other content or your app handles the first focus.",
        },
        {
          name: "onSuggestionSelect",
          type: "(suggestion: EmptyConversationSuggestion) => void",
          description:
            "A click or Enter on a suggestion. Put `suggestion.prompt` in the composer; the focus goes to the field on the next frame.",
        },
        {
          name: "onSuggestionSend",
          type: "(suggestion: EmptyConversationSuggestion) => void",
          description:
            "⌘ Enter or Ctrl Enter on a suggestion: send `suggestion.prompt` right away.",
        },
        {
          name: "onConnect",
          type: "() => void",
          description:
            'Runs from the "Conectar uma conta" tile and from the "Conectar" link of the footer.',
        },
        {
          name: "onManageAccounts",
          type: "() => void",
          description:
            'Adds "Gerenciar" to the footer when accounts are connected.',
        },
        {
          name: "connectHint",
          type: "string",
          default: '"Instagram, Facebook ou Meta Ads"',
          description: 'The hint under "Conectar uma conta".',
        },
      ],
    },
    {
      component: "EmptyConversationSuggestion",
      description: "The shape of each item of `suggestions`.",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description: "Unique in the list; it is the React key.",
        },
        {
          name: "icon",
          type: "Icon",
          required: true,
          description: "A Tabler icon, such as `IconChartBar`.",
        },
        {
          name: "title",
          type: "string",
          required: true,
          description: "The short request, in bold.",
        },
        {
          name: "hint",
          type: "string",
          required: true,
          description:
            'A line of context under the title, such as "32 novos desde ontem".',
        },
        {
          name: "prompt",
          type: "string",
          required: true,
          description:
            "The whole request that goes to the composer. Screen readers hear it as the button's description.",
        },
        {
          name: "requires",
          type: "string",
          description:
            'The platform it needs, matched against `ConnectedAccount.platform`, such as "Instagram". Without that account, the suggestion is locked and its hint becomes "Precisa do Instagram".',
        },
      ],
    },
    {
      component: "ConnectedAccount",
      description: "The shape of each item of `accounts`.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description:
            'How the footer names it, such as "@lumicosmeticos no Instagram".',
        },
        {
          name: "platform",
          type: "string",
          required: true,
          description: "What a suggestion's `requires` is matched against.",
        },
      ],
    },
  ],
  accessibility: [
    "The agent's name is an `h1`, so the empty conversation is the top of the page outline.",
    'The suggestions are a list named "Sugestões para começar" with a single Tab stop: the arrow keys move through the grid, in one or two columns, and Tab leaves it.',
    "Each suggestion is a `button` named by its title and hint and described by the whole prompt, which is what goes to the composer.",
    "Enter or a click puts the prompt in the composer through your handler and moves the focus to `composerRef`, with the cursor at the end. ⌘ Enter or Ctrl Enter sends it.",
    'A locked suggestion stays focusable with `aria-disabled`, so the arrows still reach it. It does nothing when pressed, and its hint says what it needs, such as "Precisa do Instagram".',
    'While `loading`, a `status` named "Carregando sugestões" takes the place of the list.',
    "The fade on entry and the hover transition stop with reduced motion.",
  ],
}
