import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "grouped",
      title: "In groups",
      description:
        "With children, you place the slots. A pasted `731-204` fills all six: the dash is only visual and never part of the value.",
    },
    {
      id: "wrong-code",
      title: "Wrong code",
      description:
        "`onValueCommit` runs when the last slot fills, the moment to check the code. `invalid` on the `Field` turns the slots red and shows the `FieldError`, and the controller clears the code to start over.",
    },
  ],
  api: [
    {
      component: "OTPInput",
      description:
        "The root, with one real `input` over the slots. Without children it renders a slot per character. `id`, `autoFocus` and `aria-label` go to the input.",
      props: [
        {
          name: "maxLength",
          type: "number",
          default: "6",
          description:
            "How many characters the code has. With children, render this many slots.",
        },
        {
          name: "pattern",
          type: '"digits" | "letters" | "alphanumeric" | RegExp',
          default: '"digits"',
          description:
            "Which characters it takes. The others are ignored when typed or pasted. It also picks the keyboard on phones.",
        },
        {
          name: "value",
          type: "string",
          description: "The code, to control it. Pass it with `onValueChange`.",
        },
        {
          name: "defaultValue",
          type: "string",
          description: "The code it starts with, when uncontrolled.",
        },
        {
          name: "onValueChange",
          type: "(value, details) => void",
          description:
            "Runs on every change. `details.reason` says why, such as `paste`, and `details.cancel()` keeps the old code.",
        },
        {
          name: "onValueCommit",
          type: "(value, details) => void",
          description:
            "Runs when a change fills every slot, with the whole code.",
        },
        {
          name: "autoComplete",
          type: "string",
          default: '"one-time-code"',
          description: "The default lets phones offer the code from a message.",
        },
        {
          name: "name",
          type: "string",
          description:
            "The name the code is submitted under. Inside a `Field`, the field's name.",
        },
        {
          name: "required",
          type: "boolean",
          description:
            "Blocks the form while it is empty. A partial code is always blocked.",
        },
        {
          name: "disabled",
          type: "boolean",
          description:
            "Turns it off and leaves the code out of the form. Follows a disabled `Field`.",
        },
        {
          name: "readOnly",
          type: "boolean",
          description: "Blocks editing and keeps the code in the form.",
        },
        {
          name: "controller",
          type: "OTPInputController",
          description:
            "Reads, writes, clears and focuses the code from outside. Create it with `createOTPInputController()`.",
        },
      ],
    },
    {
      component: "OTPInputGroup",
      description: "A run of slots.",
      props: [],
    },
    {
      component: "OTPInputSlot",
      description: "Shows one character, 48px tall, and shares the row evenly.",
      props: [
        {
          name: "index",
          type: "number",
          required: true,
          description: "Which character it shows, from 0.",
        },
      ],
    },
    {
      component: "OTPInputSeparator",
      description: "Sits between groups. Without children, it is a dash.",
      props: [],
    },
  ],
  accessibility: [
    "Screen readers find a single text field with the whole code, named by its `FieldLabel` or by `aria-label`. The slots are hidden from them.",
    "It is one stop for Tab. The arrows, Home and End move between the characters, and Backspace, undo and paste work as in any field.",
    "Phones show the numeric keyboard and offer the code from a message.",
    "The error comes from the `Field`, so it describes the input and sets `aria-invalid`.",
    "With reduced motion, the caret does not blink.",
  ],
}
