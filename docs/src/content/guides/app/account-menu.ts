import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "in-the-rail",
      title: "At the bottom of the rail",
      description:
        "The default trigger is the 36px face for the footer of a `NavRail`. The menu opens to its right, aligned to the bottom, so it grows upward from the face.",
    },
    {
      id: "sidebar-footer",
      title: "In a sidebar footer",
      description:
        '`variant="row"` shows the face, the name and the email, for the footer of a `Sidebar`; open the menu above it with `side="top"`. Without workspaces, the header leads straight into your own items.',
    },
    {
      id: "workspace-logos",
      title: "Workspaces with logos and roles",
      description:
        "`icon` replaces the initial with a logo, `end` puts the role on the right and `disabled` keeps a suspended workspace in the list without letting it be picked. `label` renames the group.",
    },
  ],
  api: [
    {
      component: "AccountMenu",
      description:
        "The root: the kit's `Menu`, with the same props. It renders no element; put the trigger and the content inside it.",
      attributes: false,
      props: [
        {
          name: "open",
          type: "boolean",
          description: "Whether the menu is open, to control it.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          description: "Whether it starts open, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean, details) => void",
          description: "Runs when the menu opens or closes.",
        },
      ],
    },
    {
      component: "AccountMenuTrigger",
      description:
        "The button with the person's face. A photo shows once it loads; until then, or if it fails, the initials.",
      props: [
        {
          name: "name",
          type: "string",
          required: true,
          description:
            "The person's name: the initials, the row's first line and the trigger's name.",
        },
        {
          name: "email",
          type: "string",
          description: 'The second line of the `"row"` variant.',
        },
        {
          name: "image",
          type: "string",
          description: "The photo's URL.",
        },
        {
          name: "face",
          type: "ReactNode",
          description:
            "Drawn in place of the photo and the initials, such as an `OrbFace`. It fills the circle.",
        },
        {
          name: "hue",
          type: '"uranus" | "tide" | "nebula" | "saturn" | "aurora" | "mars"',
          description: "Colors the circle of the initials. Without it, gray.",
        },
        {
          name: "variant",
          type: '"avatar" | "row"',
          default: '"avatar"',
          description: "Where the trigger sits.",
          values: [
            {
              name: "avatar",
              description:
                "A 36px button with the face, for the footer of the rail.",
            },
            {
              name: "row",
              description:
                "The face, the name and the email in a full-width row, for the footer of a sidebar.",
            },
          ],
        },
        {
          name: "label",
          type: "string",
          default: '"Account"',
          description:
            "Read by screen readers before the name, as the start of the trigger's name.",
        },
      ],
    },
    {
      component: "AccountMenuContent",
      description:
        "The 224px menu with compact rows: 30px tall, 12.5px text and the pointer on every item, your `MenuItem`s included. It takes the props of `MenuContent`.",
      props: [
        {
          name: "side",
          type: '"top" | "right" | "bottom" | "left"',
          default: '"right"',
          description:
            'Which side of the trigger it opens on. Use `"top"` for a trigger at the bottom of a sidebar.',
        },
        {
          name: "align",
          type: '"start" | "center" | "end"',
          default: '"end"',
          description: "How it lines up with the trigger along that side.",
        },
        {
          name: "sideOffset",
          type: "number",
          default: "12",
          description: "The gap from the trigger, in pixels.",
        },
      ],
    },
    {
      component: "AccountMenuHeader",
      description:
        "The face with the name and the email at the top of the menu. It is not an item: the arrows skip it.",
      props: [
        {
          name: "name",
          type: "string",
          required: true,
          description: "The person's name, in 13px.",
        },
        {
          name: "email",
          type: "string",
          description: "The line below the name, in 11.5px.",
        },
        {
          name: "image",
          type: "string",
          description: "The photo's URL, as in the trigger.",
        },
        {
          name: "face",
          type: "ReactNode",
          description:
            "Drawn in place of the photo and the initials, such as an `OrbFace`. It fills the circle.",
        },
        {
          name: "hue",
          type: '"uranus" | "tide" | "nebula" | "saturn" | "aurora" | "mars"',
          description: "The color of the initials, as in the trigger.",
        },
      ],
    },
    {
      component: "AccountMenuWorkspaces",
      description:
        "The single-choice group of workspaces, with its title. Your actions, such as Create workspace, go right after it.",
      props: [
        {
          name: "value",
          type: "string | null",
          description: "The current workspace's `value`, to control it.",
        },
        {
          name: "defaultValue",
          type: "string | null",
          description: "The workspace it starts on, when uncontrolled.",
        },
        {
          name: "onValueChange",
          type: "(value: string, details) => void",
          description: "Runs with the `value` of the workspace picked.",
        },
        {
          name: "label",
          type: "ReactNode",
          default: '"Workspaces"',
          description: "The title above the list; `null` hides it.",
        },
      ],
    },
    {
      component: "AccountMenuWorkspace",
      description:
        "A workspace: the initial in a square on the left, the check on the right when it is current. The same row as in the `WorkspaceSwitcher`.",
      props: [
        {
          name: "value",
          type: "string",
          required: true,
          description: "Picked in the group when the item is chosen.",
        },
        {
          name: "label",
          type: "string",
          required: true,
          description:
            "The name; its first letter fills the square, and typing it jumps to the item.",
        },
        {
          name: "icon",
          type: "ReactNode",
          description:
            "In place of the initial: a logo or a colored `PersonAvatar`, sized for 16px.",
        },
        {
          name: "end",
          type: "ReactNode",
          description: "Short text on the right, such as the role.",
        },
        {
          name: "disabled",
          type: "boolean",
          description:
            "Keeps the item in the list but stops it from being picked.",
        },
        {
          name: "closeOnSelect",
          type: "boolean",
          default: "true",
          description: "Whether picking it closes the menu.",
        },
      ],
    },
  ],
  accessibility: [
    'The trigger is a menu button named "Account: Maya Chen", with the email after it in the row variant. The face is decorative.',
    "The header is not an item: arrows go from the first workspace to the last item, and the person's name is already in the trigger's name.",
    'Workspaces are radio items in a group named "Workspaces". The current one is checked; picking another closes the menu and returns focus to the trigger.',
    "A photo that fails to load keeps the initials, so the face never shows a broken image.",
  ],
}
