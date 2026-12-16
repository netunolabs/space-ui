import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "brand-library",
      title: "Your own picker for the brand library",
      description:
        "`onSelect` gets the action, and \"From the brand library\" is yours to handle: here it opens a dialog, outside the composer's form, the chosen file joins the tray and the dialog's `finalFocus` puts the focus back in the editor. `actions` keeps only the items this agent uses.",
    },
    {
      id: "attachment-limit",
      title: "Blocking items with a reason",
      description:
        "`disabledReasons` blocks an item and says why. With three attachments, attaching is blocked and the reason shows in the tooltip; removing one unblocks it. Dropped or pasted files skip the menu and still reach the composer's `onFiles`, which trims them to the limit and names the ones left out in the tray's `error`.",
    },
    {
      id: "start-a-plan",
      title: "Commands at the start of the request",
      description:
        'Inside a `Composer`, "Start a briefing" and "Ask for a plan first" put their command at the start of the draft, replacing the one already there, and "Mention a campaign or post" types an @ at the caret, with a space after it when a word follows.',
    },
  ],
  api: [
    {
      component: "ComposerMenu",
      description:
        'The "+" at the start of the action row: attaching files, mentioning and starting a request in a mode. Inside a `Composer` it reaches the editor and `onFiles` by itself.',
      props: [
        {
          name: "actions",
          type: "ComposerMenuAction[]",
          default: '["file", "media", "brand", "mention", "briefing", "plan"]',
          description:
            "Which items show. They keep the catalog order, in two groups: attaching, then mentioning and modes.",
          values: [
            {
              name: "file",
              description:
                "Attach file: opens the system file picker; the files go to `onFiles`.",
            },
            {
              name: "media",
              description:
                "Photo or video: the same picker, limited to images and videos.",
            },
            {
              name: "brand",
              description:
                "From the brand library: only calls `onSelect`, so your app opens its library.",
            },
            {
              name: "mention",
              description:
                "Mention a campaign or post: types an @ at the caret, with a space before it and after it when needed. A `MentionMenu` around the composer opens right away with its hint.",
            },
            {
              name: "briefing",
              description:
                "Start a briefing: starts the request with `/briefing `.",
            },
            {
              name: "plan",
              description:
                "Ask for a plan first: starts the request with `/plan `.",
            },
          ],
        },
        {
          name: "disabledReasons",
          type: "Partial<Record<ComposerMenuAction, string>>",
          description:
            'Blocks the items listed and says why, such as `{ media: "Limit of 10 attachments per message" }`.',
        },
        {
          name: "onSelect",
          type: "(action: ComposerMenuAction) => void",
          description:
            "Runs after the menu has done its part, for every action that is not blocked.",
        },
        {
          name: "onFiles",
          type: "(files: File[]) => void",
          description:
            "The files picked in the system picker. Without it, inside a `Composer`, they go to the composer's `onFiles`.",
        },
        {
          name: "open",
          type: "boolean",
          description: "Whether the menu is open, controlled.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          description: "Whether the menu starts open, uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the menu opens or closes.",
        },
        {
          name: "presentation",
          type: '"popover" | "sheet" | "auto"',
          default: '"popover"',
          description: "How the menu opens.",
          values: [
            { name: "popover", description: "Above the +." },
            {
              name: "sheet",
              description:
                'From the bottom of the screen, titled "Add", with 44px items. Use it with `touch` on a phone.',
            },
            {
              name: "auto",
              description: "A sheet on small touch screens, else a popover.",
            },
          ],
        },
        {
          name: "touch",
          type: "boolean",
          description: "Phone layout: a 40px + with a 20px icon.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the + button.",
        },
      ],
    },
  ],
  accessibility: [
    'The + is a button named "Add to the request" that opens a menu. The arrow keys move through the items, Enter chooses, and a separator splits attaching from mentioning and modes.',
    "After a choice the focus goes back to the editor; Escape closes the menu and gives it back to the +.",
    "A blocked item stays in reach of the arrow keys with `aria-disabled`. Its reason is part of its accessible name and shows in a tooltip.",
    "File and media open the system picker in the same press, the gesture browsers require. The file inputs are hidden.",
    "A mouse press on the + does not take the focus from the editor, so the caret stays where the person was typing.",
  ],
}
