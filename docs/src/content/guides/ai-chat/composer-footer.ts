import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "pick-a-brand",
      title: "Before a brand is picked",
      description:
        'With `brandId={null}` the trigger asks to "Escolher marca" and the accounts wait for the pick. Pass the accounts of the picked brand in `accounts`. `onOpenBrandGuide` adds the "Guia da marca" shortcut once there is a brand, and `onManageBrands` adds "Gerenciar marcas" to the menu.',
    },
    {
      id: "new-conversation",
      title: "Switching brands mid-conversation",
      description:
        "With `conversationStarted` and `onNewConversation`, picking another brand asks first, because a conversation does not mix accounts. Confirming calls `onNewConversation` and the current brand stays as it is; your app opens the new conversation. In an empty conversation the pick goes straight to `onBrandChange`.",
    },
    {
      id: "narrow",
      title: "In a narrow column",
      description:
        'In a footer under 480px, `shortName` takes the place of the brand name, and the chevrons and the "Guia da marca" shortcut leave. If the row still does not fit, the labels leave too and only the icons stay. Here the Facebook page is `broken`: the red dot marks it, its `note` says what stops, and `onReconnect` adds the button that fixes it.',
    },
  ],
  api: [
    {
      component: "ComposerFooter",
      description:
        "The row under the composer: the brand picker and its accounts on the left, `end` on the right. It also takes the props of a `div`.",
      props: [
        {
          name: "brands",
          type: "ComposerBrand[]",
          required: true,
          description:
            'The brands in the menu, under "Marcas da agência". A single brand still opens the menu.',
        },
        {
          name: "brandId",
          type: "string | null",
          description:
            "The current brand, to control it with `onBrandChange`. `null` means none was picked.",
        },
        {
          name: "defaultBrandId",
          type: "string | null",
          default: "null",
          description: "The brand it starts with, when uncontrolled.",
        },
        {
          name: "onBrandChange",
          type: "(id: string) => void",
          description:
            "Runs when the brand changes. It does not run when the pick becomes a new conversation.",
        },
        {
          name: "accounts",
          type: "ConnectedAccount[]",
          default: "[]",
          description:
            "The accounts of the current brand, as icons after its name. Each one opens a popover with its state.",
        },
        {
          name: "onReconnect",
          type: "(account: ConnectedAccount) => void",
          description:
            'Adds "Reconectar" to the popover of an `expired` or `broken` account. Update its `status` when it comes back.',
        },
        {
          name: "onManageBrands",
          type: "() => void",
          description: 'Adds "Gerenciar marcas" at the end of the brand menu.',
        },
        {
          name: "onOpenBrandGuide",
          type: "() => void",
          description:
            'Adds the "Guia da marca" shortcut after the accounts, once a brand is picked.',
        },
        {
          name: "conversationStarted",
          type: "boolean",
          description:
            "The conversation has messages. With `onNewConversation`, picking another brand asks to start a new conversation.",
        },
        {
          name: "onNewConversation",
          type: "(brandId: string) => void",
          description:
            "Runs when the person confirms the switch, with the brand picked. Without it, the brand switches right away.",
        },
        {
          name: "agentName",
          type: "string",
          default: '"o agente"',
          description:
            'Who works with the accounts, with the article: "a Mídia paga". It goes in the note of an account that needs attention: "Sem ele, a Mídia paga não lê nem publica no TikTok."',
        },
        {
          name: "collapsed",
          type: "boolean",
          default: "false",
          description:
            "Folds the row to zero height and makes it `inert`, as under the compact composer.",
        },
        {
          name: "end",
          type: "ReactNode",
          description:
            "The right side, such as the `AutonomyPicker` and the `CreditsMeter`.",
        },
        {
          name: "presentation",
          type: '"popover" | "sheet" | "auto"',
          default: '"auto"',
          description: "How the brand menu opens.",
          values: [
            { name: "popover", description: "Always above the trigger." },
            {
              name: "sheet",
              description:
                "Always from the bottom of the screen, with 44px rows.",
            },
            {
              name: "auto",
              description:
                "A sheet on small touch screens, a popover elsewhere.",
            },
          ],
        },
      ],
    },
    {
      component: "ComposerBrand",
      description: "The shape of each item in `brands`.",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description: "What `brandId` and `onBrandChange` carry.",
        },
        {
          name: "name",
          type: "string",
          required: true,
          description: "The full name, in the trigger and in the menu.",
        },
        {
          name: "logo",
          type: "string",
          description:
            "The URL of the logo. Without it, a square with the initial over the color of `hue`.",
        },
        {
          name: "hue",
          type: '"netuno" | "mare" | "nebulosa" | "saturno" | "aurora" | "marte"',
          description: "The color of the initial when there is no `logo`.",
        },
        {
          name: "initial",
          type: "string",
          description:
            'The letter of that square, when the first letter of the name is not the right one: "F" for "Ateliê Flor de Sal".',
        },
        {
          name: "shortName",
          type: "string",
          description:
            "The name in a footer under 480px. Screen readers still hear the full name.",
        },
        {
          name: "accountsLabel",
          type: "string",
          description:
            'A summary next to the name in the menu, such as "3 contas".',
        },
      ],
    },
    {
      component: "ConnectedAccount",
      description: "The shape of each item in `accounts`.",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description: "Unique among the accounts.",
        },
        {
          name: "platform",
          type: '"instagram" | "meta" | "facebook" | "tiktok" | "youtube" | "linkedin" | "google" | "pinterest"',
          required: true,
          description:
            'Picks the icon and the name, such as "Meta Ads" for `meta` and "Google Ads" for `google`.',
        },
        {
          name: "handle",
          type: "string",
          description:
            'The profile or the ad account: "@lumicosmeticos". It titles the popover.',
        },
        {
          name: "label",
          type: "string",
          description: "Replaces the name of the platform.",
        },
        {
          name: "status",
          type: '"connected" | "expired" | "broken"',
          required: true,
          description: "Whether the agent can use the account.",
          values: [
            {
              name: "connected",
              description: "Working. No dot, and the popover only confirms it.",
            },
            {
              name: "expired",
              description:
                "The access ran out and needs a new login. Amber dot.",
            },
            {
              name: "broken",
              description: "The connection stopped working. Red dot.",
            },
          ],
        },
        {
          name: "since",
          type: "Date | number | string",
          description:
            'When it expired or broke, as in "Acesso expirado em ter, 8 dez".',
        },
        {
          name: "note",
          type: "string",
          description:
            "What stops working without the account. Without it, a default sentence that uses `agentName`.",
        },
      ],
    },
  ],
  accessibility: [
    'The brand trigger is a menu button named "Marca: Lumi Cosméticos", or "Escolher marca" with no brand. The menu lists the brands as radio items, so screen readers hear which one is checked.',
    'Each account is a button named with the platform, the profile and the state, such as "TikTok @lumicosmeticos, acesso expirado". The dot is never the only sign of a problem.',
    'The account popover is titled with the account; Escape closes it and returns focus to its button. When the account comes back and "Reconectar" leaves, focus moves to the popover instead of falling to the page.',
    "When the labels do not fit, they stay for screen readers: the brand and the autonomy keep their names with only the icons on screen.",
    'Switching brands mid-conversation opens an alert dialog. Focus starts on "Cancelar", and canceling keeps the brand.',
    "`collapsed` makes the row `inert`, out of the Tab order and of screen readers. The fold has no animation when reduced motion is on.",
  ],
}
