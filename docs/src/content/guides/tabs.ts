import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "manual-activation",
      title: "Manual activation",
      description:
        '`activation="manual"` makes the arrow keys only move focus between tabs; Enter or Space selects the focused one. Use it when showing a panel is slow, such as a preview that loads media.',
    },
    {
      id: "keep-mounted",
      title: "Keep panels mounted",
      description:
        "A hidden panel leaves the page by default, and with it anything typed in it. `keepMounted` keeps it in the page, hidden, so each caption keeps its edits while you switch tabs.",
    },
    {
      id: "vertical",
      title: "Vertical, with icons",
      description:
        '`orientation="vertical"` puts the list beside the panels, and Up and Down move between tabs. Icons go in as children and get `size-4`.',
    },
  ],
  api: [
    {
      component: "Tabs",
      description:
        "The root: holds the selected value, and stacks the list over the panels, or beside them when vertical.",
      props: [
        {
          name: "value",
          type: "string | null",
          description:
            "The selected tab. Pass it with `onValueChange` to control the tabs.",
        },
        {
          name: "defaultValue",
          type: "string | null",
          default: "the first enabled tab",
          description: "The tab selected at first, when uncontrolled.",
        },
        {
          name: "onValueChange",
          type: "(value, details) => void",
          description:
            "Runs when the selection wants to change. `details.cancel()` keeps the current tab.",
        },
        {
          name: "orientation",
          type: '"horizontal" | "vertical"',
          default: '"horizontal"',
          description:
            "Lays the list out in a row with Left and Right, or in a column with Up and Down.",
        },
        {
          name: "activation",
          type: '"automatic" | "manual"',
          default: '"automatic"',
          description: "When a focused tab gets selected:",
          values: [
            {
              name: "automatic",
              description:
                "As soon as the arrow keys reach it. For panels that show at once.",
            },
            {
              name: "manual",
              description:
                "Only on Enter or Space. For panels that take a while to load.",
            },
          ],
        },
        {
          name: "loop",
          type: "boolean",
          default: "true",
          description:
            "Whether the arrow keys wrap from the last tab to the first.",
        },
        {
          name: "hiddenUntilFound",
          type: "boolean",
          default: "false",
          description:
            "Keeps hidden panels findable by the browser's find in page, which selects their tab. Implies `keepMounted`.",
        },
        {
          name: "controller",
          type: "TabsController",
          description:
            "From `createTabsController()`, to select or focus a tab from code.",
        },
      ],
    },
    {
      component: "TabsList",
      description:
        "The row of tabs on a faint track, a tint of the text that shows on the page and on a gray such as a sidebar, with the indicator that slides under the selected tab. Children as a function drop the indicator, so you can render `TabsIndicator` yourself.",
      props: [],
    },
    {
      component: "TabsTab",
      description: "A tab. Text and icons go in as children.",
      props: [
        {
          name: "value",
          type: "string",
          required: true,
          description: "Pairs the tab with the panel of the same `value`.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description:
            "Keeps the tab focusable, as the tabs pattern asks, but it can't be selected.",
        },
      ],
    },
    {
      component: "TabsPanel",
      description:
        "The content of one tab, shown while it is selected. Tab reaches the panel itself, unless it holds a field, which takes that stop.",
      props: [
        {
          name: "value",
          type: "string",
          required: true,
          description: "The `value` of the tab it belongs to.",
        },
        {
          name: "keepMounted",
          type: "boolean",
          default: "false",
          description:
            "Keeps the panel in the page, hidden, while its tab isn't selected, so its state survives.",
        },
        {
          name: "hiddenUntilFound",
          type: "boolean",
          description:
            "Keeps this panel findable by find in page while hidden. Overrides the one on `Tabs`.",
        },
      ],
    },
    {
      component: "TabsIndicator",
      description:
        "The background under the selected tab, sized from the `--active-tab-*` variables. `TabsList` brings one.",
      props: [
        {
          name: "followHover",
          type: "boolean",
          default: "false",
          description:
            "Follows the tab under the pointer, and returns to the selected one when the pointer leaves the list.",
        },
      ],
    },
  ],
  accessibility: [
    "Follows the WAI-ARIA tabs pattern: the list is a `tablist`, each tab controls its panel, and each panel is named by its tab. Name the list with `aria-label`.",
    "Tab enters the list on the selected tab, and the next Tab moves into the selected panel.",
    "Left and Right move between tabs and select them, or Up and Down when vertical; Home and End reach the first and last tab, and focus wraps at the ends. With manual activation, the arrows only move focus and Enter or Space selects.",
    "A disabled tab stays focusable, so it can be found, but it is never selected.",
    "Tabs and panels show a 3px focus ring, and the indicator's slide turns off with reduced motion.",
  ],
}
