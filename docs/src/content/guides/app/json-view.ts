import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "folded",
      title: "Start folded",
      description:
        "`collapsedDepth` is the depth from which objects and arrays start folded. The root is 0, so `1` shows the first keys and folds what is inside them. A folded array says how many items it has.",
    },
    {
      id: "tool-call",
      title: "Two values on one screen",
      description:
        "`label` names each tree, `rootLabel` names its first row, which has no key, and `copyLabel` names its button. With them, a screen reader tells the arguments from the result.",
    },
    {
      id: "scroll",
      title: "A long value",
      description:
        "A height limit in `className` makes the tree scroll inside the box, and the copy button stays in the corner.",
    },
    {
      id: "copy-button",
      title: "The same text in your own button",
      description:
        "`stringifyJson` is the text that the copy button writes. Here `useCopy` copies two values as one JSON.",
    },
  ],
  api: [
    {
      component: "JsonView",
      description:
        "The box with the tree and the copy button. Strings, numbers, booleans and `null` each have their color. A value with `toJSON`, such as a `Date` or a `URL`, shows what `toJSON` returns, as the copy does, and a reference back to an ancestor shows as `[Circular]`.",
      props: [
        {
          name: "value",
          type: "unknown",
          required: true,
          description:
            "Any value, not only an object: a string or a number is a single row. When it changes, the branches that the reader opened or closed stay that way.",
        },
        {
          name: "collapsedDepth",
          type: "number",
          default: "Infinity",
          description:
            "Objects and arrays from this depth on start folded; the root is 0. Without it, everything starts open.",
        },
        {
          name: "label",
          type: "string",
          default: '"JSON"',
          description: "The tree's accessible name.",
        },
        {
          name: "rootLabel",
          type: "string",
          default: '"root"',
          description:
            "What screen readers hear for the first row, which has no key.",
        },
        {
          name: "copyLabel",
          type: "string",
          default: '"Copy JSON"',
          description: "The name of the copy button.",
        },
        {
          name: "copiedLabel",
          type: "string",
          default: '"Copied"',
          description:
            "The button's name and the announcement for 2 seconds after it copies.",
        },
      ],
    },
    {
      component: "stringifyJson",
      description:
        "A function: `stringifyJson(value)` returns the text that the copy button writes, indented by 2 spaces. It never throws on a cycle or a `bigint`, as `JSON.stringify` does.",
      props: [
        {
          name: "value",
          type: "unknown",
          required: true,
          description:
            "The value to write. A cycle becomes `[Circular]`, a `bigint` becomes a string, and an object that appears twice is written in full both times.",
        },
      ],
    },
  ],
  accessibility: [
    "The value is a `tree` with one tab stop. Up and Down move between the rows, Right opens a branch and then enters it, Left closes it and then goes to its parent, and Home and End go to the first and last rows.",
    "Typing goes to the next row whose key starts with that text. `*` opens every branch beside the current one, and Alt with Right or Left opens or closes a branch with everything in it.",
    'A branch is named by its key and a value by its key and text, such as "usage" and "cached: false"; a folded array adds how many items it has. Screen readers skip the brackets and commas, and hear an array\'s items by their index.',
    "The copy button comes after the tree in the Tab order. It copies the whole value, folded branches included, and announces it in a polite live region.",
    "The type of a value never depends on color alone: strings keep their quotes, and `null`, `true` and `false` are written out.",
  ],
}
