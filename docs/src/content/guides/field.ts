import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "switch-and-radios",
      title: "Switches and radios",
      description:
        "Put a `Switch` or a `Checkbox` before the `FieldLabel` and the field becomes a row: the label toggles it and the description lines up under the text. A `RadioGroup` takes the field's label as its name, and each `RadioOption` names itself.",
    },
    {
      id: "field-set",
      title: "Field sets",
      description:
        "`FieldSet` groups related fields under a `FieldLegend`, and `FieldGroup` spaces them. `disabled` on the set turns off every control inside and leaves them out of the form, here while the switch says the account owner pays.",
    },
    {
      id: "server-error",
      title: "Errors from your code",
      description:
        "When the server says no, pass `invalid` and render a `FieldError` with `match` set to `true`, so it shows right away. Clear the error when the value changes, and drop an answer that arrives after it; `invalid` left undefined gives validation back to the browser. Try @aurorastore.",
    },
  ],
  api: [
    {
      component: "Field",
      description:
        "Wraps one control with its label, description and errors, and links them. A column with 8px gaps; a `Checkbox`, `Switch` or `Radio` as a direct child turns it into a row.",
      props: [
        {
          name: "name",
          type: "string",
          description:
            "The name the control submits under, when the control has no `name` of its own.",
        },
        {
          name: "disabled",
          type: "boolean",
          description:
            "Disables the control and fades every part of the field.",
        },
        {
          name: "invalid",
          type: "boolean",
          description:
            "Whether the field shows as invalid, when your code decides: `true` shows its errors now, `false` hides them. Leave it undefined to show the browser's validation after a failed submit.",
        },
      ],
    },
    {
      component: "FieldLabel",
      description:
        "A `label` that names the control. Clicking it focuses a text control and toggles a checkbox or switch. Turns red while the field is invalid.",
      props: [],
    },
    {
      component: "FieldDescription",
      description:
        "A `p` in muted text that describes the control, or the set when it sits in a `FieldSet`. Links inside it get an underline in the emphasis color.",
      props: [],
    },
    {
      component: "FieldError",
      description:
        "A message in the danger color, hidden until a submit finds the control invalid. It describes the control while it shows, and without children it shows the browser's own message.",
      props: [
        {
          name: "match",
          type: "boolean | ValidityKey",
          description:
            'When it shows. A key of the browser\'s `ValidityState`, such as `"valueMissing"` or `"typeMismatch"`, shows it only for that problem; `true` shows it always and `false` never. Without it, any problem shows it.',
        },
      ],
    },
    {
      component: "FieldControl",
      description:
        "An `input` styled like `Input` and linked to the field, for a control the kit doesn't have. Prefer the kit's controls: an agent can't fill a `FieldControl`.",
      props: [
        {
          name: "render",
          type: "ReactElement | (props, state) => ReactElement",
          description:
            "Renders another element, such as `<select />`, with the same links.",
        },
      ],
    },
    {
      component: "FieldSet",
      description:
        "A `fieldset` that groups fields under a legend, with 16px gaps.",
      props: [
        {
          name: "disabled",
          type: "boolean",
          description:
            "Disables every control inside, except those in its legend, and leaves them out of the form.",
        },
      ],
    },
    {
      component: "FieldLegend",
      description:
        "The `legend` that names the set, and a checkbox or radio group directly inside it.",
      props: [],
    },
    {
      component: "FieldGroup",
      description: "Stacks fields with 20px gaps.",
      props: [],
    },
  ],
  accessibility: [
    "`FieldLabel` names the control with `aria-labelledby`, beside a native `label for` where the control can take one.",
    "`FieldDescription` and any `FieldError` that shows describe the control with `aria-describedby`, and an invalid control gets `aria-invalid`.",
    "Errors stay hidden until a submit fails, then follow the value as it changes. The first invalid control takes focus, and a form reset hides them again.",
    "With a `FieldError` in the field, the message shows in the page instead of the browser's bubble, so write it in your app's language; one without children shows the browser's message.",
    "A `FieldLegend` names its `FieldSet`, so a group of checkboxes or radios inside needs no label of its own.",
    "An invalid field turns its label and error red, but the error text says what is wrong, so the state doesn't rest on color.",
  ],
}
