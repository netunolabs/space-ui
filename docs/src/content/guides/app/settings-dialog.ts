import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "open-from-menu",
      title: "Opened from a menu",
      description:
        "Without a trigger, `open` and `onOpenChange` open it from code, such as after a choice in the `AccountMenu`.",
    },
    {
      id: "open-section",
      title: "Straight to a section",
      description:
        "`section` and `onSectionChange` keep the open section in your app, so a link can lead to a given one.",
    },
    {
      id: "help",
      title: "A help window",
      description:
        "It works with a single section and grows with the app. Only the panel scrolls: the menu and the close button stay in place.",
    },
  ],
  api: [
    {
      component: "SettingsDialog",
      description:
        "The root: the kit's `Dialog`, with the same props. It renders no element.",
      attributes: false,
      props: [
        {
          name: "open",
          type: "boolean",
          description:
            "Whether it is open. Pass it with `onOpenChange` to control the dialog.",
        },
        {
          name: "onOpenChange",
          type: "(open, details) => void",
          description: "Runs when it wants to open or close.",
        },
        {
          name: "dismissible",
          type: "boolean",
          default: "true",
          description:
            "Whether Escape and a click outside close it. Turn it off while a form has unsaved changes.",
        },
      ],
    },
    {
      component: "SettingsDialogTrigger",
      description:
        "The button that opens the dialog, the same as `DialogTrigger`.",
      props: [
        {
          name: "render",
          type: "ReactElement | (props, state) => ReactElement",
          description:
            "Renders the trigger as another element, such as `<Button />`.",
        },
      ],
    },
    {
      component: "SettingsDialogContent",
      description:
        "The window, 46rem wide and 32.5rem tall at most. Put one `SettingsDialogMenu` and the panels inside.",
      props: [
        {
          name: "section",
          type: "string",
          description: "The open section, to control it.",
        },
        {
          name: "defaultSection",
          type: "string",
          description:
            "The section that shows each time the dialog opens, when uncontrolled.",
        },
        {
          name: "onSectionChange",
          type: "(section: string) => void",
          description: "Runs when someone picks another section.",
        },
        {
          name: "closeLabel",
          type: "string",
          default: '"Close"',
          description: "The accessible name of the X in the corner.",
        },
      ],
    },
    {
      component: "SettingsDialogMenu",
      description:
        "The column with the title and the sections; a row on top on small screens.",
      props: [
        {
          name: "title",
          type: "ReactNode",
          required: true,
          description: "Shows above the sections and names the dialog.",
        },
      ],
    },
    {
      component: "SettingsDialogItem",
      description: "A section in the menu.",
      props: [
        {
          name: "value",
          type: "string",
          required: true,
          description: "The section it opens, the same as the panel's.",
        },
        {
          name: "icon",
          type: "ReactNode",
          description: "A 16px icon before the name.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description: "Fades the section and skips it.",
        },
      ],
    },
    {
      component: "SettingsDialogPanel",
      description:
        "The content of a section, with its title. It scrolls by itself.",
      props: [
        {
          name: "value",
          type: "string",
          required: true,
          description: "The section it belongs to.",
        },
        {
          name: "title",
          type: "ReactNode",
          required: true,
          description: "The heading of the panel, an `h3`.",
        },
        {
          name: "description",
          type: "ReactNode",
          description: "A line below the title.",
        },
        {
          name: "keepMounted",
          type: "boolean",
          default: "false",
          description:
            "Keeps the panel in the page while another one shows, so a draft in it is not lost.",
        },
      ],
    },
  ],
  accessibility: [
    "A modal dialog named by the title of its menu: focus stays inside, Escape closes it and focus goes back to the trigger.",
    "The sections are tabs: a single tab stop, with the up and down arrows in the column and left and right in the row on small screens.",
    "Each panel is named by its section, and its title is an `h3` under the dialog's `h2`.",
    "The icons are hidden from screen readers. Pass `closeLabel` if your app speaks another language.",
  ],
}
