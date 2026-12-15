import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "character-limit",
      title: "Controlled, with a limit",
      description:
        "`value` and `onValueChange` keep the text in your state, so the count below is derived from it. The native `maxLength` stops typing at the limit, and `rows` sets the height when the field does not grow.",
    },
    {
      id: "keyboard-submit",
      title: "Send with the keyboard",
      description:
        '`submitShortcut="mod+enter"` submits the form with Command or Ctrl + Enter, while Enter still adds a line. The submit goes through the form, so `required` and the `FieldError` still apply. Use `"enter"` for a chat-like field where Shift + Enter adds the line.',
    },
    {
      id: "read-only",
      title: "Read-only, then editable",
      description:
        "`readOnly` keeps the text focusable and selectable, with a muted background, while nobody may change it. A controller from `createInputController()` moves focus into the field once it unlocks.",
    },
  ],
  api: [
    {
      component: "Textarea",
      description:
        "Renders a native `textarea`, wired to the `Field` around it. Native attributes such as `name`, `placeholder` and `rows` pass through.",
      props: [
        {
          name: "autoResize",
          type: "boolean",
          default: "false",
          description:
            "Grows and shrinks with the text, between 64px (`min-h-16`) and 256px (`max-h-64`), then scrolls. Change the limits with `className`.",
        },
        {
          name: "value",
          type: "string",
          description:
            "The text, when controlled. Pass it with `onValueChange`.",
        },
        {
          name: "defaultValue",
          type: "string",
          description:
            "The text it starts with, when uncontrolled. A form reset returns to it.",
        },
        {
          name: "onValueChange",
          type: "(value, details) => void",
          description:
            "Runs when the text wants to change. `details.reason` is `input-change`, `reset` or `imperative`, and `details.cancel()` keeps the old text.",
        },
        {
          name: "submitShortcut",
          type: '"enter" | "mod+enter"',
          description:
            "Which keys submit the form the field is in, or call `onSubmit`. Without it, Enter always adds a line.",
          values: [
            {
              name: "enter",
              description:
                "Enter submits and Shift + Enter adds a line. For short, chat-like messages.",
            },
            {
              name: "mod+enter",
              description:
                "Command or Ctrl + Enter submits and Enter adds a line. For longer text, and what many Japanese and Chinese writers prefer.",
            },
          ],
        },
        {
          name: "onSubmit",
          type: "(value, details) => void",
          description:
            "Runs on the submit shortcut instead of submitting the form, with the text.",
        },
        {
          name: "controller",
          type: "InputController",
          description:
            "From `createInputController()` in `@ui-sdk/react/textarea`: `getValue`, `setValue`, `clear` and `focus` from anywhere.",
        },
        {
          name: "maxLength",
          type: "number",
          description:
            "The native limit: typing stops at this many characters.",
        },
        {
          name: "readOnly",
          type: "boolean",
          description:
            "Keeps the text focusable, selectable and submitted, but not editable. Shows a muted background.",
        },
        {
          name: "disabled",
          type: "boolean",
          description:
            "Stops editing and leaves the field out of the tab order and of the submitted values.",
        },
        {
          name: "required",
          type: "boolean",
          description:
            "Blocks the form submit while the field is empty. Pair it with `FieldError` to say what is missing.",
        },
      ],
    },
  ],
  accessibility: [
    "It is a native `textarea`, so editing, selection, spell checking and form submission work as the browser makes them.",
    "Inside a `Field`, the `FieldLabel` names it and the `FieldDescription` and `FieldError` describe it. Without a field, give it an `aria-label`.",
    "Without `submitShortcut`, Enter always adds a line. With it, the shortcut does nothing while an input method is composing, so composed text is never sent half-written.",
    "A failed native constraint, such as `required`, shows the `FieldError` after a submit attempt and turns the border red through `aria-invalid`.",
    "A read-only field stays in the tab order and can be selected and copied; a disabled one leaves the tab order.",
    "Focus shows a 3px ring in the `ring` color.",
  ],
}
