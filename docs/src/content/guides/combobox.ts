import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "multiple",
      title: "Several values as chips",
      description:
        "`multiple` makes the value a list. `ComboboxValue` hands you the values and their labels, to draw a `ComboboxChip` for each inside `ComboboxChips`. Backspace in the empty input removes the last chip, and `maxSelected` turns the other items off once the list is full.",
    },
    {
      id: "groups",
      title: "Groups and keywords",
      description:
        "`keywords` let an item match words it doesn't show: type “miami” or “porto” to find the zone. When an item has more than plain text, `label` sets what the input shows once it is chosen. Groups with no match hide while filtering.",
    },
    {
      id: "in-a-form",
      title: "In a form",
      description:
        "With a `name`, the value submits as a field of the form, and `required` blocks an empty submit. When values are codes, `itemToLabel` gives the input the label of a `defaultValue` before the list has rendered.",
    },
  ],
  api: [
    {
      component: "Combobox",
      description:
        "The root: holds the value, the typed text and the open state, and renders no element. Wrap it in your own layout, such as a column with a gap.",
      props: [
        {
          name: "multiple",
          type: "boolean",
          default: "false",
          description:
            "Lets the user choose several items. The value becomes a list, the list stays open as items toggle, and the input empties after each choice.",
        },
        {
          name: "value",
          type: "string | string[] | null",
          description:
            "The chosen value, or values with `multiple`. Pass it with `onValueChange` to control it. `null` chooses nothing.",
        },
        {
          name: "defaultValue",
          type: "string | string[] | null",
          description:
            "The value chosen at first, when uncontrolled. A form reset goes back to it.",
        },
        {
          name: "onValueChange",
          type: "(value, details) => void",
          description:
            "Runs when a choice, Clear, a chip's remove button or a form reset wants to change the value.",
        },
        {
          name: "itemToLabel",
          type: "(value) => string",
          description:
            "The text a value shows when its item isn't rendered, such as a `defaultValue` before the list opens, or a chip.",
        },
        {
          name: "query",
          type: "string",
          description:
            "The text in the input, which filters the list. Pass it with `onQueryChange` to search on a server.",
        },
        {
          name: "onQueryChange",
          type: "(query, details) => void",
          description:
            "Runs as the text changes. While an input method composes, `details.composing` is `true`; search once it is `false`.",
        },
        {
          name: "filter",
          type: '"contains" | "startsWith" | false | (item, query) => boolean | number',
          description:
            "How typing narrows the list. Matching ignores case and accents. `false` keeps every item, for results a server already filtered.",
        },
        {
          name: "autoHighlight",
          type: 'boolean | "always" | "selected"',
          description:
            "Highlights the first match while typing, so Enter chooses it.",
        },
        {
          name: "allowCustomValue",
          type: "boolean",
          description:
            "Lets text that matches no item become the value, when Enter is pressed with nothing highlighted.",
        },
        {
          name: "maxSelected",
          type: "number",
          description:
            "With `multiple`, how many items can be chosen. Once reached, the other items are disabled.",
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the list is open. Pass it with `onOpenChange` to control it.",
        },
        {
          name: "onOpenChange",
          type: "(open, details) => void",
          description: "Runs when the list wants to open or close.",
        },
        {
          name: "name",
          type: "string",
          description:
            "The name the value submits under. With `multiple`, each value submits under it.",
        },
        {
          name: "required",
          type: "boolean",
          description: "Blocks the form submit until a value is chosen.",
        },
        {
          name: "disabled",
          type: "boolean",
          description:
            "Can't be focused or changed, and the value isn't submitted. The control fades.",
        },
        {
          name: "readOnly",
          type: "boolean",
          description: "Stays focusable and submitted, but can't be changed.",
        },
        {
          name: "announcement",
          type: "(change) => string | null",
          description:
            'What screen readers hear after typing pauses, such as "3 results", and when a chip is removed. The default is English; return your own words to translate it.',
        },
      ],
    },
    {
      component: "ComboboxLabel",
      description: "A `label` that names the input.",
      props: [],
    },
    {
      component: "ComboboxControl",
      description:
        "The box that holds the input, the chips and the buttons, with the border and the focus ring. A `div`.",
      props: [],
    },
    {
      component: "ComboboxInput",
      description:
        "The text field that filters the list and shows the chosen label. Takes the attributes of an `input`, such as `placeholder`.",
      props: [],
    },
    {
      component: "ComboboxTrigger",
      description:
        "Opens and closes the list. It stays out of the tab order, since the input already opens the list from the keyboard.",
      props: [
        {
          name: "aria-label",
          type: "string",
          required: true,
          description:
            "Its name, such as “Show cities”: it only shows an icon.",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "Replaces the chevron, which turns while the list is open.",
        },
      ],
    },
    {
      component: "ComboboxClear",
      description:
        "Empties the input and the value. It hides while there is nothing to clear.",
      props: [
        {
          name: "aria-label",
          type: "string",
          required: true,
          description: "Its name, such as “Clear city”: it only shows an icon.",
        },
        {
          name: "children",
          type: "ReactNode",
          description: "Replaces the X icon.",
        },
        {
          name: "keepMounted",
          type: "boolean",
          default: "false",
          description: "Keeps it in the page while there is nothing to clear.",
        },
      ],
    },
    {
      component: "ComboboxChips",
      description:
        "Wraps the chips and the input of a `multiple` combobox, so they flow on several lines.",
      props: [],
    },
    {
      component: "ComboboxValue",
      description:
        "Shows the current value and renders no element of its own. Without children, the labels joined with commas.",
      props: [
        {
          name: "children",
          type: "ReactNode | (state) => ReactNode",
          description:
            "A function receives `value`, `labels`, the label of each value in the same order, and `label`, the joined text.",
        },
        {
          name: "maxLabels",
          type: "number",
          description:
            "With `multiple`, how many labels `label` lists before it counts the rest, as in “Yoga, Running and 2 more”.",
        },
        {
          name: "getMoreLabel",
          type: "(count) => string",
          description:
            "The words for the labels past `maxLabels`. The default is English.",
        },
      ],
    },
    {
      component: "ComboboxChip",
      description: "One chosen value, as a small pill.",
      props: [
        {
          name: "value",
          type: "string",
          required: true,
          description: "The value this chip shows.",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "What the chip holds, such as the label and a `ComboboxChipRemove`. Without children, the value's label.",
        },
      ],
    },
    {
      component: "ComboboxChipRemove",
      description: "The X inside a chip, which removes its value.",
      props: [
        {
          name: "aria-label",
          type: "string",
          required: true,
          description: "Its name, such as “Remove Yoga”.",
        },
        {
          name: "children",
          type: "ReactNode",
          description: "Replaces the X icon.",
        },
      ],
    },
    {
      component: "ComboboxContent",
      description:
        "The popup, in the browser's top layer: it starts at the edge of `ComboboxControl` and is as wide as the box, with or without the clear button or chips, 12rem at least and 20rem tall at most.",
      props: [
        {
          name: "side",
          type: '"top" | "right" | "bottom" | "left"',
          default: '"bottom"',
          description:
            "Which side of the box it opens on. It flips when there isn't room.",
        },
        {
          name: "sideOffset",
          type: "number",
          default: "6",
          description: "The gap between the box and the list, in pixels.",
        },
        {
          name: "anchor",
          type: "string | Element | { x, y } | null",
          default: "the `ComboboxControl`",
          description:
            "What the list lines up with and takes its width from: an element, a CSS selector, a point or anything with `getBoundingClientRect()`. `null` goes back to the text field, or to the chips when there are any.",
        },
        {
          name: "keepMounted",
          type: "boolean",
          default: "false",
          description: "Keeps the list in the page, hidden, while closed.",
        },
      ],
    },
    {
      component: "ComboboxList",
      description:
        "The `listbox` that holds the items. It scrolls when they don't fit.",
      props: [],
    },
    {
      component: "ComboboxItem",
      description: "One option, with a check at the end while it is chosen.",
      props: [
        {
          name: "value",
          type: "string",
          required: true,
          description: "What the value becomes when it is chosen.",
        },
        {
          name: "label",
          type: "string",
          description:
            "The text the input shows once it is chosen, and that typing matches, when the children aren't plain text.",
        },
        {
          name: "keywords",
          type: "string[]",
          description: "More words that typing matches.",
        },
        {
          name: "disabled",
          type: "boolean",
          description: "Keeps it from being chosen. The arrow keys skip it.",
        },
      ],
    },
    {
      component: "ComboboxGroup",
      description: "Groups items under a `ComboboxGroupLabel`.",
      props: [],
    },
    {
      component: "ComboboxGroupLabel",
      description: "Names its group, in small muted text.",
      props: [],
    },
    {
      component: "ComboboxEmpty",
      description:
        "Shows while no item matches the text. It has the `status` role, so screen readers read it when it appears.",
      props: [],
    },
  ],
  accessibility: [
    "Follows the WAI-ARIA combobox pattern with list autocomplete: focus stays in the input, and `aria-activedescendant` points to the highlighted item.",
    "`ComboboxLabel` names the input. The trigger, the clear button and each chip's remove button only show icons, so pass each an `aria-label`.",
    "Typing filters and opens the list, the arrow keys move the highlight, Enter chooses and Escape closes. With chips, Backspace in the empty input removes the last one.",
    "The trigger stays out of the tab order. `ComboboxClear` is a Tab stop while it shows, so Tab goes from the input to it, then on to the next field.",
    'After typing pauses, screen readers hear how many items match, in English by default ("3 results"); pass `announcement` to say it in your language.',
    "The highlighted item gets a 2px ring when the keyboard moves it, and the popup animation turns off with reduced motion.",
  ],
}
