import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "new-password",
      title: "Creating a password",
      description:
        '`autoComplete="new-password"` asks the password manager for a new password instead of the saved one. The checklist reads the controlled `value`; the rules belong to your app, the component sets none.',
    },
    {
      id: "shared-visibility",
      title: "One visibility for two fields",
      description:
        "`visible` and `onVisibleChange` move the state to your app. Here both fields share it, so the eye of either one shows or hides the two passwords together.",
    },
    {
      id: "read-only-secret",
      title: "Read-only secret, from the parts",
      description:
        "With children, `PasswordInput` renders only what you pass: put input attributes on `PasswordInputControl`, and give `PasswordInputToggle` its own name and icons from the `visible` state. `readOnly` blocks editing while the toggle still works.",
    },
  ],
  api: [
    {
      component: "PasswordInput",
      description:
        "The box of the field. Without children it renders `PasswordInputControl` and `PasswordInputToggle`, so `<PasswordInput />` inside a `Field` is a whole password field. Form options go here; other input attributes go on `PasswordInputControl`.",
      props: [
        {
          name: "value",
          type: "string",
          description:
            "The password, to control it. Pass it with `onValueChange`.",
        },
        {
          name: "defaultValue",
          type: "string",
          description:
            "The password it starts with, when uncontrolled. A form reset returns to it.",
        },
        {
          name: "onValueChange",
          type: "(value, details) => void",
          description:
            "Runs when the password changes, by typing, autofill, a reset or a controller. `details.cancel()` keeps the old value.",
        },
        {
          name: "visible",
          type: "boolean",
          description:
            "Whether the password shows as text. Pass it with `onVisibleChange` to control it.",
        },
        {
          name: "defaultVisible",
          type: "boolean",
          default: "false",
          description:
            "Whether it starts shown, when uncontrolled. Useful for a value people need to read, like a Wi-Fi password.",
        },
        {
          name: "onVisibleChange",
          type: "(visible, details) => void",
          description:
            '`details.reason` says why: `"toggle-press"`, `"form-submit"`, `"reset"`, `"page-hide"` or `"imperative"`. On submit the browser reads a password field even if you cancel the change.',
        },
        {
          name: "autoComplete",
          type: '"current-password" | "new-password" | "off" | string',
          default: '"current-password"',
          description: "What the browser and password managers fill in.",
          values: [
            {
              name: "current-password",
              description: "Signing in, with the password people already have.",
            },
            {
              name: "new-password",
              description:
                "Signing up or changing it, so the manager suggests a new one.",
            },
            {
              name: "off",
              description:
                "A secret that isn't the person's password, like an API key.",
            },
          ],
        },
        {
          name: "name",
          type: "string",
          description:
            "The name the password is submitted under. Inside a `Field`, the field's name.",
        },
        {
          name: "form",
          type: "string",
          description: "The id of its form, when the field sits outside it.",
        },
        {
          name: "required",
          type: "boolean",
          description:
            'Blocks the form while it is empty. A `FieldError` with `match="valueMissing"` gives the message.',
        },
        {
          name: "disabled",
          type: "boolean",
          description:
            "Disables the input and the toggle and leaves the value out of the form. Follows a disabled `Field` or `fieldset`.",
        },
        {
          name: "readOnly",
          type: "boolean",
          description:
            "Blocks editing, keeps the value in the form and lets the toggle show it.",
        },
        {
          name: "controller",
          type: "PasswordInputController",
          description:
            "Reads, writes, shows and hides it from outside, such as a Suggest button. Create it with `createPasswordInputController()` from `@ui-sdk/react/password-input`.",
        },
        {
          name: "children",
          type: "ReactNode | (state) => ReactNode",
          default: "control and toggle",
          description:
            "The parts, in your order. A function gets the state: `visible`, `capsLock`, `filled`, `disabled`, `readOnly` and `required`.",
        },
      ],
    },
    {
      component: "PasswordInputControl",
      description:
        "The native `input`, switched between `password` and `text`. Put `placeholder`, `id`, `spellCheck` and other input attributes here; outside a `Field`, give it an `aria-label`.",
      props: [],
    },
    {
      component: "PasswordInputToggle",
      description:
        'A `type="button"` toggle that shows and hides the password, so Enter in the field still submits the form.',
      props: [
        {
          name: "aria-label",
          type: "string",
          default: '"Mostrar senha"',
          description:
            "The name of the button. It stays the same in both states: `aria-pressed` says whether the password shows.",
        },
        {
          name: "children",
          type: "ReactNode | (state) => ReactNode",
          default: "eye icons",
          description:
            "What the button shows. The default is an eye while hidden and a crossed-out eye while shown.",
        },
      ],
    },
  ],
  accessibility: [
    "The field stays a native password input, named by its `FieldLabel`, or by an `aria-label` on `PasswordInputControl` outside a `Field`.",
    "The toggle is a toggle button: its name doesn't change, `aria-pressed` tells screen readers whether the password shows, and `aria-controls` points at the input.",
    'The toggle\'s default name is "Mostrar senha", in Portuguese like the rest of the kit: pass `aria-label` to `PasswordInputToggle`, or change the default in `password-input.tsx`, if your app speaks another language.',
    "Tab goes from the input to the toggle, and Space or Enter there shows or hides the password, keeping focus on it. A click on the toggle keeps focus and the caret in the input.",
    "Enter in the input submits the form, never the toggle. Submitting, resetting the form and leaving the page hide the password again, so the browser offers to save it and never keeps it as text.",
    "While the password shows, spellcheck, autocorrect and automatic capitals stay off.",
  ],
}
