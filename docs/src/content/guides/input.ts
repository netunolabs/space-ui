import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "search-with-clear",
      title: "Search with a clear button",
      description:
        "`InputGroup` puts an icon and an `InputClear` in the same box. The clear button shows only while there is text, empties the input and returns focus to it; Escape in the filled input does the same. With `value` and `onValueChange`, the list filters as you type.",
    },
    {
      id: "handle-prefix",
      title: "Text around the input",
      description:
        "Text inside an `InputGroup` sits in the box but is not part of the value, and pressing it focuses the input. `details.cancel()` in `onValueChange` rejects a change, so characters a handle can't have never appear and the caret stays put.",
    },
    {
      id: "validation",
      title: "Validation",
      description:
        'Native constraints, such as `required` and `type="url"`, show their `FieldError` after a failed submit and update as you type. For a rule your app decides, pass `invalid` to the `Field` and a `FieldError` with `match`: here, a domain that isn\'t verified.',
    },
    {
      id: "states",
      title: "Read-only and disabled",
      description:
        "`readOnly` keeps the value focusable, selectable and in the form, on a muted background. `disabled`, on the input or on its `Field`, takes it out of the tab order and of the submitted values.",
    },
  ],
  api: [
    {
      component: "Input",
      description:
        "Renders a native `input`: pass `type`, `placeholder`, `autoComplete` and any other input attribute. Inside a `Field`, the label names it and the field gives it its `name`.",
      props: [
        {
          name: "value",
          type: "string",
          description:
            "The text, to control the input. Pass it with `onValueChange`.",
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
            'Runs when the text changes. `details.reason` is `"input-change"` for typing, `"clear-press"` for `InputClear` or Escape, `"reset"` for a form reset and `"imperative"` for a controller. `details.cancel()` keeps the old text and caret.',
        },
        {
          name: "disabled",
          type: "boolean",
          description:
            "Stops editing and leaves the input out of the tab order and the submitted form. Inside a disabled `Field`, it follows the field.",
        },
        {
          name: "readOnly",
          type: "boolean",
          description:
            "Can be focused, selected and submitted, but not edited. Gets the muted background.",
        },
        {
          name: "required",
          type: "boolean",
          description:
            'Blocks the form while the input is empty. A `FieldError` with `match="valueMissing"` gives the message.',
        },
        {
          name: "controller",
          type: "InputController",
          description:
            "Reads and writes the text from outside, such as a quick-reply button: `getValue()`, `setValue()`, `clear()` and `focus()`. Create it with `createInputController()` from `@ui-sdk/react/input`.",
        },
      ],
    },
    {
      component: "InputGroup",
      description:
        "A box for the input with an icon, text or an `InputClear` beside it. The border and the focus ring move from the input to the box, a Tabler icon as the first child gets 16px in the muted color, and pressing the text in it focuses the input.",
      props: [],
    },
    {
      component: "InputClear",
      description:
        "A button that empties the input of its group and focuses it. It renders only while there is text it can clear.",
      props: [
        {
          name: "aria-label",
          type: "string",
          required: true,
          description:
            'The name of the button, such as `"Clear search"`. It shows only an icon, so it needs one.',
        },
        {
          name: "children",
          type: "ReactNode",
          default: "<IconX />",
          description: "What the button shows.",
        },
      ],
    },
  ],
  accessibility: [
    "`Input` is a native `input`, so typing, selection, autofill and form behavior are the browser's. Name it with a `FieldLabel` or an `aria-label`.",
    "Inside a `Field`, the label names the input and `FieldDescription` describes it. After a failed submit the input gets `aria-invalid`, its `FieldError` shows and the first invalid control takes focus.",
    "`InputClear` is a native button with only an icon: give it an `aria-label`. Pressing it returns focus to the input.",
    "With an `InputClear` in the group, Escape empties a filled input first, so a dialog around it closes only on the next Escape.",
    "Icons and text in an `InputGroup` are decoration: hide icons with `aria-hidden` and put what people need to hear in the label or the description.",
  ],
}
