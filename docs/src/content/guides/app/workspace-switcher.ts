import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "environments",
      title: "Environments with a status",
      description:
        "`status` puts a dot in place of the initial: green online, amber and pulsing while checking, red offline, gray unknown. `statusLabels` gives each one its words, and `label`, `placeholder` and `groupLabel` turn it into an environment switcher. The actions read the current item, such as Edit and Remove.",
    },
    {
      id: "sidebar-header",
      title: "In a sidebar header",
      description:
        '`variant="ghost"` is a plain row for the 44px header of a `Sidebar`, with the role in `meta` on the right of each item.',
    },
    {
      id: "first-workspace",
      title: "Before the first workspace",
      description:
        "With no items, the trigger shows the `placeholder` and the menu holds only the actions. Creating a workspace adds it to `items` and picks it.",
    },
  ],
  api: [
    {
      component: "WorkspaceSwitcher",
      description:
        "A trigger with the current item that opens a menu to pick another one. The items are a single-choice list with a check on the current one; your `MenuItem`s come after a separator.",
      props: [
        {
          name: "items",
          type: "{ id, label, description?, meta?, avatar?, status? }[]",
          required: true,
          description:
            'The workspaces, in order. `description` is the trigger\'s second line, such as the plan or an address. `meta` is short text on the right of the item in the menu. `avatar` replaces the initial square with a logo sized for 16px. `status` replaces it with a dot: `"online"`, `"offline"`, `"checking"` or `"unknown"`.',
        },
        {
          name: "value",
          type: "string | null",
          description:
            "The current item's id. The switcher is controlled: update it in `onValueChange`. Without a match, the trigger shows the `placeholder` and nothing is checked.",
        },
        {
          name: "onValueChange",
          type: "(id: string) => void",
          description:
            "Runs with the id of the item picked. The menu closes; picking the current item again doesn't call it.",
        },
        {
          name: "actions",
          type: "ReactNode",
          description:
            'The kit\'s `MenuItem`s after the list, such as "Create workspace". They get the compact rows of the menu.',
        },
        {
          name: "variant",
          type: '"control" | "ghost"',
          default: '"control"',
          description: "The trigger's look.",
          values: [
            {
              name: "control",
              description:
                "A raised control with a shadow, for the top of a sidebar or a toolbar.",
            },
            {
              name: "ghost",
              description:
                "A plain row that tints on hover, for a sidebar header.",
            },
          ],
        },
        {
          name: "label",
          type: "string",
          default: '"Switch workspace"',
          description:
            "Read by screen readers before the current item, as the start of the trigger's name.",
        },
        {
          name: "placeholder",
          type: "string",
          default: '"No workspace"',
          description: "The trigger's text when no item is current.",
        },
        {
          name: "groupLabel",
          type: "ReactNode",
          default: '"Workspaces"',
          description:
            "The title above the list in the menu and the name of its group. `null` hides it.",
        },
        {
          name: "statusLabels",
          type: "Partial<Record<WorkspaceStatus, string>>",
          default: '"Online", "Offline", "Checking", "Unknown"',
          description:
            "What screen readers hear after the name of an item with a `status`, by status. Pass only the ones you change.",
        },
        {
          name: "disabled",
          type: "boolean",
          description: "Stops the trigger from opening the menu.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the trigger, which fills the width of its parent; set a `max-w-*` here.",
        },
      ],
    },
  ],
  accessibility: [
    'The trigger is a menu button named after the current item, such as "Switch workspace: Northwind Pro plan"; `label` changes the first part.',
    "The items are radio items in a group named by `groupLabel`. The current one is checked; arrows move, Enter picks and closes, focus returns to the trigger, and typing a letter jumps to an item by its label.",
    'A status is not shown by color alone: screen readers hear its word after the name, such as "Staging, Checking".',
    "The initial square and the dot are decorative; the checking dot stops pulsing off screen and with reduced motion.",
  ],
}
