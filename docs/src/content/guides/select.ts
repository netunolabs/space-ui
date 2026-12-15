import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "multiple",
      title: "Several values",
      description:
        "With `multiple` the value is an array, and the list stays open while items toggle. `maxLabels` on `SelectValue` sums up the rest, and `SelectClear` beside the trigger empties the choice and returns focus to the trigger.",
    },
    {
      id: "search",
      title: "Search with groups",
      description:
        "A `SelectInput` inside the content filters the items as you type, while the arrow keys keep moving through them. Put the items in a `SelectList` and move the scroll to it (`min-h-0 overflow-y-auto`, in a `flex flex-col overflow-y-hidden` content), so the field stays in view. Groups with no match hide, `SelectEmpty` shows when nothing matches, and `SelectItemText` wraps the matched letters in `mark`.",
    },
    {
      id: "toolbar",
      title: "Small, in a toolbar",
      description:
        '`size="sm"` is the 32px trigger for toolbars and table headers. With no visible label, give the trigger an `aria-label`. `align="end"` lines the list up with the trigger\'s right edge.',
    },
  ],
  api: [
    {
      component: "Select",
      description: "The root: holds the state and renders no element.",
      props: [
        {
          name: "value",
          type: "string | string[] | null",
          description:
            "The chosen value, or an array with `multiple`. Pass it with `onValueChange` to control the select.",
        },
        {
          name: "defaultValue",
          type: "string | string[] | null",
          description: "The value chosen at first, when uncontrolled.",
        },
        {
          name: "onValueChange",
          type: "(value, details) => void",
          description:
            "Runs when someone, a form reset or a controller changes the value. `details.cancel()` keeps the old one.",
        },
        {
          name: "placeholder",
          type: "string",
          description: "What the trigger shows while nothing is chosen.",
        },
        {
          name: "multiple",
          type: "boolean",
          default: "false",
          description:
            "Lets several items be chosen. The value becomes an array and the list stays open as items toggle.",
        },
        {
          name: "open",
          type: "boolean",
          description: "Whether the list is open, with `onOpenChange`.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Whether the list starts open, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open, details) => void",
          description: "Runs when it opens or closes, with `details.reason`.",
        },
        {
          name: "name",
          type: "string",
          description: "The name the value submits under in a form.",
        },
        {
          name: "required",
          type: "boolean",
          default: "false",
          description: "Blocks the form submit until something is chosen.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description: "It can't be focused or changed, and submits nothing.",
        },
        {
          name: "readOnly",
          type: "boolean",
          default: "false",
          description: "Keeps it focusable and submitted, but stops changes.",
        },
        {
          name: "form",
          type: "string",
          description: "The id of its form, when it sits outside that form.",
        },
        {
          name: "autoComplete",
          type: "string",
          description: 'An autofill hint, such as `"country"`.',
        },
        {
          name: "items",
          type: "ListData",
          description:
            'The options as data, with groups as `{ type: "group", label, items }`. The trigger knows the labels before the list first opens.',
        },
        {
          name: "itemToValue",
          type: "(value) => string",
          description:
            "The string an object value submits as and is compared by. Objects use their `value` or `id` by default.",
        },
        {
          name: "itemToLabel",
          type: "(value) => string",
          description: "The trigger text for a value with no rendered item.",
        },
        {
          name: "query",
          type: "string",
          description: "The search text. Closing the list empties it.",
        },
        {
          name: "onQueryChange",
          type: "(query, details) => void",
          description: "Runs when the search text changes.",
        },
        {
          name: "filter",
          type: '"contains" | "startsWith" | (item, query) => boolean | number | false',
          default: '"contains"',
          description:
            "How the search narrows the items. `false` keeps every item, for results a server already filtered.",
        },
        {
          name: "emptyItems",
          type: "ListData",
          description: "Items for an empty search, such as recent choices.",
        },
        {
          name: "status",
          type: '"idle" | "loading" | "error"',
          default: '"idle"',
          description:
            "Whether async results are loading or failed. Sets `aria-busy` on the list while loading.",
        },
        {
          name: "onLoadMore",
          type: "() => void",
          description: "Runs at the last item, to load the next page.",
        },
        {
          name: "announcement",
          type: "(change) => string | null",
          description:
            'What screen readers hear after typing pauses in the search, such as "3 results". The default is in English.',
        },
        {
          name: "loop",
          type: "boolean",
          default: "true",
          description: "Whether the arrow keys wrap at the ends of the list.",
        },
        {
          name: "virtualFocus",
          type: "boolean",
          default: "false",
          description:
            "Keeps focus on the trigger while the list is open, as a native select does, and points at the highlighted item with `aria-activedescendant`.",
        },
        {
          name: "modal",
          type: 'boolean | "pointer"',
          default: '"pointer"',
          description:
            '`"pointer"`: a click outside only closes the list. `true` also locks the scroll and makes the page inert. `false` lets the click reach what it hits. A sheet defaults to `true`.',
        },
        {
          name: "presentation",
          type: '"popover" | "sheet" | "auto"',
          default: '"popover"',
          description:
            '`"sheet"` slides the list up from the bottom of the screen, and `"auto"` does that on small touch screens.',
        },
        {
          name: "controller",
          type: "SelectController",
          description: "From `createSelectController()`, to drive it in code.",
        },
      ],
    },
    {
      component: "SelectTrigger",
      description:
        "The button with the `combobox` role. Without children it shows a `SelectValue` and a chevron; your children replace the value and keep the chevron.",
      props: [
        {
          name: "size",
          type: '"sm" | "default"',
          default: '"default"',
          description: "The height:",
          values: [
            {
              name: "default",
              description: "36px, for forms, matching `Input`.",
            },
            {
              name: "sm",
              description: "32px, for toolbars, filters and table headers.",
            },
          ],
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description: "Stops the trigger from opening the list.",
        },
        {
          name: "controller",
          type: "SelectController",
          description: "Connects a trigger placed outside the `Select` to it.",
        },
      ],
    },
    {
      component: "SelectValue",
      description:
        "The chosen label inside the trigger, or the placeholder. Its children can be a function of `{ label, labels, placeholder }`.",
      props: [
        {
          name: "placeholder",
          type: "string",
          description: "Overrides the select's `placeholder`.",
        },
        {
          name: "maxLabels",
          type: "number",
          description:
            'With `multiple`, how many labels show before the rest are counted, as in "Instagram, TikTok, and 1 more".',
        },
        {
          name: "getMoreLabel",
          type: "(count) => string",
          description: 'The text for labels past `maxLabels`, like "1 more".',
        },
      ],
    },
    {
      component: "SelectContent",
      description:
        "The popup with the `listbox` role, at least as wide as the trigger and scrollable when taller than the room it has.",
      props: [
        {
          name: "side",
          type: '"top" | "right" | "bottom" | "left"',
          default: '"bottom"',
          description: "Where the list opens. It flips when there's no room.",
        },
        {
          name: "align",
          type: '"start" | "center" | "end"',
          default: '"start"',
          description: "Lines it up with the trigger's start, center or end.",
        },
        {
          name: "sideOffset",
          type: "number",
          default: "4",
          description: "Pixels between the trigger and the list.",
        },
        {
          name: "alignOffset",
          type: "number",
          default: "0",
          description: "Pixels to shift the list along the trigger.",
        },
        {
          name: "collisionPadding",
          type: "number",
          description: "Pixels to keep between the list and the window edges.",
        },
        {
          name: "anchor",
          type: "string | Element | { x, y } | null",
          description: "Places the list against an element, selector or point.",
        },
        {
          name: "alignItemWithTrigger",
          type: "boolean",
          default: "false",
          description:
            "Opens the list over the trigger with the chosen item on it, like a native select on macOS.",
        },
        {
          name: "keepMounted",
          type: "boolean",
          default: "false",
          description:
            "Keeps the list in the page, and its state, while closed.",
        },
      ],
    },
    {
      component: "SelectItem",
      description: "An option, checked while chosen. Children are its label.",
      props: [
        {
          name: "value",
          type: "string",
          required: true,
          description:
            "What the value becomes when it is chosen. Any value works with `itemToValue`.",
        },
        {
          name: "label",
          type: "string",
          description:
            "The text the trigger shows and typing finds, when the children aren't plain text.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description: "It can't be chosen, and the keyboard skips it.",
        },
      ],
    },
    {
      component: "SelectGroup",
      description:
        "Groups items under a `SelectGroupLabel`. It hides while a search matches none of them.",
      props: [],
    },
    {
      component: "SelectGroupLabel",
      description: "The small heading of a group, which names it.",
      props: [],
    },
    {
      component: "SelectSeparator",
      description: "A line between items or groups.",
      props: [],
    },
    {
      component: "SelectInput",
      description: "A field that filters the items. Needs an `aria-label`.",
      props: [],
    },
    {
      component: "SelectList",
      description:
        "Wraps the items, with no style of its own. Under a `SelectInput`, give it the scroll so the field stays in view.",
      props: [],
    },
    {
      component: "SelectEmpty",
      description: "Shows only while the search matches nothing.",
      props: [],
    },
    {
      component: "SelectItemText",
      description:
        "The item's text, with each matched part in a `mark`. Its children can be a function of `{ segments }` to mark them your way.",
      props: [],
    },
    {
      component: "SelectClear",
      description:
        "A button that clears the choice and returns focus to the trigger. Place it beside the trigger, not inside, and give it an `aria-label`.",
      props: [
        {
          name: "keepMounted",
          type: "boolean",
          default: "false",
          description: "Keeps it in the page while nothing is chosen.",
        },
      ],
    },
    {
      component: "SelectLabel",
      description:
        "Names the trigger outside a `Field`. Inside one, use `FieldLabel`.",
      props: [],
    },
  ],
  accessibility: [
    "Follows the WAI-ARIA select-only combobox pattern: the trigger has the `combobox` role and the popup is a `listbox`.",
    "Name it with a `FieldLabel` inside a `Field`, a `SelectLabel`, or an `aria-label` on `SelectTrigger`.",
    "Enter, Space or ArrowDown on the trigger open the list on the chosen item, or the first one. The arrow keys move through it and skip disabled items, Home and End reach its ends, typing jumps to the next item that starts with those letters, and Enter chooses. Escape closes without choosing and returns focus to the trigger.",
    "With a `SelectInput`, focus stays in the field and the arrow keys move the highlight. After typing pauses, screen readers hear how many items match, in English unless you pass `announcement`.",
    "The open and close animations turn off with reduced motion.",
  ],
}
