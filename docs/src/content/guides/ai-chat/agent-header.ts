import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "statuses",
      title: "What the agent is doing",
      description:
        "`status` adds a dot and a label after the name, and `working` pulses. The same state goes into the name of the button for screen readers. A `title` without `onTitleChange` is read-only.",
    },
    {
      id: "folded-menu",
      title: "Folded, with your own button and items",
      description:
        '`folded` moves every action into the ⋯ menu, as on a phone: "New conversation", "Past conversations" and the panel, which becomes a checkbox item. `leading` takes the button that opens the sidebar, and `menu` adds your items at the end.',
    },
    {
      id: "controlled-about",
      title: "Opening the profile from elsewhere",
      description:
        '`aboutOpen` and `onAboutOpenChange` let a button in the empty conversation open "About this agent". `onOpenSettings` adds "Agent settings" at its bottom, and `favorite` with `onFavoriteChange` controls the star.',
    },
  ],
  api: [
    {
      component: "AgentHeader",
      description:
        'The 48px top of the conversation, a `header`: the agent, the state, the title and the actions. The ⋯ menu always has "About this agent", and "Rename conversation" when the title can change.',
      props: [
        {
          name: "agent",
          type: "AgentProfile",
          required: true,
          description:
            'Who the agent is. The name opens "About this agent", built from the rest of the profile (see `AgentProfile` below).',
        },
        {
          name: "status",
          type: '"idle" | "working" | "waiting" | "failed" | "disconnected"',
          default: '"idle"',
          description: "What the agent is doing, as a dot and a short label.",
          values: [
            { name: "idle", description: "No label: the agent is free." },
            {
              name: "working",
              description: 'Pulsing blue dot and "Working".',
            },
            {
              name: "waiting",
              description: 'Amber, "Waiting for you": a request waits.',
            },
            { name: "failed", description: 'Red, "Failed".' },
            {
              name: "disconnected",
              description:
                'Amber, "Account disconnected": an account the agent uses lost access.',
            },
          ],
        },
        {
          name: "title",
          type: "string",
          description:
            "The conversation's title, after the name. Alone it is read-only; with `onTitleChange` it can be renamed. It takes only the space left, so a long title truncates and the agent's name stays whole.",
        },
        {
          name: "defaultTitle",
          type: "string",
          description:
            "The starting title when the header keeps it. Double-click, Enter or F2 rename it.",
        },
        {
          name: "onTitleChange",
          type: "(title: string) => void",
          description:
            "Called with the new title, trimmed, when a rename changes it.",
        },
        {
          name: "aboutOpen",
          type: "boolean",
          description: 'Whether "About this agent" is open, controlled.',
        },
        {
          name: "defaultAboutOpen",
          type: "boolean",
          default: "false",
          description: 'Whether "About this agent" starts open.',
        },
        {
          name: "onAboutOpenChange",
          type: "(open: boolean) => void",
          description: 'Called when "About this agent" opens or closes.',
        },
        {
          name: "favorite",
          type: "boolean",
          description:
            "The star, controlled. Any of the three favorite props makes the star show up.",
        },
        {
          name: "defaultFavorite",
          type: "boolean",
          description: "The star's starting state, when the header keeps it.",
        },
        {
          name: "onFavoriteChange",
          type: "(favorite: boolean) => void",
          description: "Called when the star is turned on or off.",
        },
        {
          name: "onNewConversation",
          type: "() => void",
          description: 'Adds "New conversation", the first action.',
        },
        {
          name: "onOpenHistory",
          type: "() => void",
          description:
            'Adds "Past conversations". Ignored when `history` is set.',
        },
        {
          name: "history",
          type: "ReactNode",
          description:
            "A `ConversationHistory`, with its own button, in place of the one from `onOpenHistory`. Folded, it stays beside ⋯, since a popover cannot go inside the menu.",
        },
        {
          name: "panelOpen",
          type: "boolean",
          default: "false",
          description:
            "Whether the side panel shows, for the button that `onPanelOpenChange` adds.",
        },
        {
          name: "onPanelOpenChange",
          type: "(open: boolean) => void",
          description:
            "Adds the side panel button. Inside a `SidePanelLayout`, or a `ChatScreen` with `panel`, the button shows up by itself, the layout keeps the state and this only reports the change.",
        },
        {
          name: "onOpenSettings",
          type: "() => void",
          description:
            'Adds "Agent settings" at the bottom of "About this agent"; the popover closes before it runs.',
        },
        {
          name: "leading",
          type: "ReactNode",
          description:
            "Before the agent, such as the button that opens the sidebar on a phone.",
        },
        {
          name: "menu",
          type: "ReactNode",
          description: "Your own `MenuItem`s, at the end of the ⋯ menu.",
        },
        {
          name: "folded",
          type: "boolean",
          description:
            "`true` puts the actions in ⋯ and `false` keeps them out. Without it, they fold under 480px of header width or when the `ChatScreen` is in its phone layout.",
        },
      ],
    },
    {
      component: "AgentProfile",
      description:
        'The shape of `agent`, and what "About this agent" shows. Only `name` is required; each group shows up when it has items.',
      props: [
        {
          name: "name",
          type: "string",
          required: true,
          description: "The agent's name, in the header and as the title.",
        },
        {
          name: "hue",
          type: '"uranus" | "tide" | "nebula" | "saturn" | "aurora" | "mars"',
          description: "The agent's color, on the avatar.",
        },
        {
          name: "description",
          type: "string",
          description: "Two lines on what the agent does.",
        },
        {
          name: "can",
          type: "string[]",
          description: 'The "Can do" list, with checks.',
        },
        {
          name: "cannot",
          type: "string[]",
          description: 'The "Doesn\'t do" list.',
        },
        {
          name: "accounts",
          type: "{ icon: Icon; label: string }[]",
          description:
            'The "Accounts" the agent uses, each with a Tabler icon and a label.',
        },
        {
          name: "autonomy",
          type: "string",
          description:
            'The autonomy line, such as "Asks for approval before publishing or spending".',
        },
      ],
    },
  ],
  accessibility: [
    'The agent\'s name is a button named with the state, such as "Reports, working. See what this agent does"; the visible label beside it is `aria-hidden`, so it is not read twice.',
    '"About this agent" is a popover titled with the agent\'s name and described by its description; its groups are `h3` headings.',
    'The title is a button described as "Double-click or press Enter to rename". Enter or F2 open the field "Conversation name" with the text selected; Enter saves and Esc cancels, both returning the focus to the title, and clicking away saves.',
    "Toggles such as the star and the panel button announce `aria-pressed`; folded, they become checkbox items of the menu.",
    'The items of ⋯ that open something, "About this agent" and "Rename conversation", wait for the menu to close, so the focus returning to ⋯ does not close what they opened.',
    "Folded inside a `SidePanelLayout`, ⋯ takes the panel button's place: the panel opened from its menu returns the focus to ⋯ when it closes.",
  ],
}
