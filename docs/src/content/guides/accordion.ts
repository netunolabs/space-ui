import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "multiple",
      title: "Several open at once",
      description:
        "With `multiple`, opening an item leaves the others as they are. `defaultValue` lists the items that start open.",
    },
    {
      id: "licenses",
      title: "Details in the row",
      description:
        "`description` goes beside the label and `end` before the arrow, such as an author and a license. Both are read as part of the button's name.",
    },
    {
      id: "controlled",
      title: "Controlled",
      description:
        "`value` and `onValueChange` keep the open items in your app, to open one from a link. The value is always an array.",
    },
  ],
  api: [
    {
      component: "Accordion",
      description: "The bordered list. Holds which items are open.",
      props: [
        {
          name: "value",
          type: "string[]",
          description:
            "The open items. Pass it with `onValueChange` to control the list.",
        },
        {
          name: "defaultValue",
          type: "string[]",
          description: "The items open at first, when uncontrolled.",
        },
        {
          name: "onValueChange",
          type: "(value, details) => void",
          description:
            "Runs when items want to open or close. `details.cancel()` stops it.",
        },
        {
          name: "multiple",
          type: "boolean",
          default: "false",
          description:
            "Lets several items stay open. Without it, opening one closes the others.",
        },
        {
          name: "collapsible",
          type: "boolean",
          default: "true",
          description:
            "Whether the open item can close. With `false`, one item always stays open.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description:
            "Stops every item from opening or closing. The headings stay focusable.",
        },
        {
          name: "hiddenUntilFound",
          type: "boolean",
          default: "false",
          description:
            "Keeps closed panels in the page, so the browser's find in page matches their text and opens them.",
        },
      ],
    },
    {
      component: "AccordionItem",
      description: "A heading and its panel.",
      props: [
        {
          name: "value",
          type: "string",
          description:
            "Identifies the item in the list's value. Without it, an id is generated.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description: "Stops the item from opening or closing.",
        },
      ],
    },
    {
      component: "AccordionTrigger",
      description:
        "The heading, with the button that opens the panel and its arrow.",
      props: [
        {
          name: "description",
          type: "ReactNode",
          description: "Beside the label, in the muted color.",
        },
        {
          name: "end",
          type: "ReactNode",
          description: "Before the arrow, such as a count.",
        },
        {
          name: "headingLevel",
          type: "2 | 3 | 4 | 5 | 6",
          default: "3",
          description:
            "The level of the heading around the button. Match it to the page's outline.",
        },
      ],
    },
    {
      component: "AccordionPanel",
      description:
        "The content. It animates its height, and `className` goes on the padded box inside.",
      props: [
        {
          name: "keepMounted",
          type: "boolean",
          default: "false",
          description:
            "Keeps the closed panel in the page, so it keeps its state.",
        },
      ],
    },
  ],
  accessibility: [
    "Follows the WAI-ARIA accordion pattern: each heading holds a button with `aria-expanded` that controls its panel.",
    "Tab moves through the headings, and Enter or Space opens and closes them.",
    "A disabled item stays in the tab order, marked with `aria-disabled`, so people still find it.",
    "The arrow is decorative, and the open and close animations turn off with reduced motion.",
  ],
}
