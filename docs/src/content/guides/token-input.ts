import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "form-submit",
      title: "In a form",
      description:
        'With a `name`, the form receives the caption as text, each token written as `[@label](type:value)`, such as `[@#reels](hashtag:reels)`: the same text the clipboard gets. `required` blocks an empty submit, and `submitShortcut="mod+enter"` frees Enter for new lines. Turn the text back into a value with `fromText` from `@ui-sdk/react/token-input`.',
    },
    {
      id: "async-mentions",
      title: "Suggestions from a server",
      description:
        "A trigger's `items` can be a loader that gets the query and an `AbortSignal`, called once typing pauses. A newer query aborts the older one. While it loads the popup shows a skeleton, and `emptyText` says when nothing matches.",
    },
    {
      id: "custom-tokens",
      title: "Custom tokens",
      description:
        "`renderToken` draws each token, usually a `TokenInputToken` with a `TokenInputTokenRemove` inside. Here it adds initials, and `getTokenDescription` tells screen readers what kind of token it is.",
    },
  ],
  api: [
    {
      component: "TokenInput",
      description:
        'Holds the value: a list of strings and tokens such as `{ type: "hashtag", value: "holidaykit", label: "#holidaykit" }`. It renders no element of its own; put a `TokenInputEditor` and, for suggestions, a `TokenInputSuggestions` inside.',
      props: [
        {
          name: "defaultValue",
          type: "TokenInputValue",
          description:
            "The value it starts with, when uncontrolled. A form reset returns to it.",
        },
        {
          name: "value",
          type: "TokenInputValue",
          description:
            "The value, when controlled. The input still keeps its own undo history.",
        },
        {
          name: "onValueChange",
          type: "(value, details) => void",
          description:
            "Runs on typing, pasting, a suggestion, undo or a controller. `details.removed` lists the tokens that went away, and `details.cancel()` stops the change.",
        },
        {
          name: "renderToken",
          type: "(token: Token) => ReactNode",
          description:
            "Draws a token. The kit's default is a `TokenInputToken` with the label and a remove ×.",
        },
        {
          name: "name",
          type: "string",
          description:
            "The name the text submits under, with tokens written by the `codec`. Without it, nothing is submitted.",
        },
        {
          name: "required",
          type: "boolean",
          description: "Blocks the form submit while the input is empty.",
        },
        {
          name: "submitShortcut",
          type: '"enter" | "mod+enter"',
          default: '"enter"',
          description:
            "Which keys submit the form the input is in, or call `onSubmit`. With neither, Enter adds a line. An open suggestion list takes Enter first.",
          values: [
            {
              name: "enter",
              description: "Enter submits and Shift + Enter adds a line.",
            },
            {
              name: "mod+enter",
              description:
                "Command or Ctrl + Enter submits and Enter adds a line, for captions and longer text.",
            },
          ],
        },
        {
          name: "onSubmit",
          type: "(value, details) => void",
          description:
            "Runs on the submit shortcut instead of submitting the form.",
        },
        {
          name: "tokenDeletion",
          type: '"whole" | "select" | "revert"',
          default: '"whole"',
          description: "What Backspace and Delete do next to a token.",
          values: [
            { name: "whole", description: "Remove it in one press." },
            {
              name: "select",
              description:
                "Select it on the first press and remove it on the second, so nobody deletes a token by accident.",
            },
            {
              name: "revert",
              description:
                "Turn it back into editable text, which reopens the suggestions.",
            },
          ],
        },
        {
          name: "getTokenDescription",
          type: "(token: Token) => string",
          description:
            "What a token says to screen readers besides its label. Defaults to its `type`.",
        },
        {
          name: "codec",
          type: "TokenCodec",
          description:
            "How tokens become text and back, for the form and the clipboard. The default writes `[@label](type:value)`.",
        },
        {
          name: "copy",
          type: '"codec" | "label"',
          default: '"codec"',
          description:
            "What copying writes as plain text: the codec text, which pastes back as tokens, or just what people read.",
        },
        {
          name: "history",
          type: "{ limit?, groupDelay? }",
          description:
            "The undo history: how many steps it keeps and how long a typing pause starts a new step.",
        },
        {
          name: "readOnly",
          type: "boolean",
          description:
            "Keeps it focusable and submitted, but stops changes. Hides the remove buttons and mutes the background.",
        },
        {
          name: "disabled",
          type: "boolean",
          description:
            "Stops focus and changes, and leaves the value out of the form.",
        },
        {
          name: "form",
          type: "string",
          description:
            "The `id` of the form it belongs to, when it is not inside it.",
        },
        {
          name: "controller",
          type: "TokenInputController",
          description:
            "From `createTokenInputController()` in `@ui-sdk/react/token-input`: insert, update and remove tokens, undo, clear and focus from code.",
        },
      ],
    },
    {
      component: "TokenInputEditor",
      description:
        "The editable box, a multiline text box that grows with the text from 80px. Name it with a `FieldLabel` or an `aria-label`.",
      props: [
        {
          name: "placeholder",
          type: "string",
          description: "Shown in the muted color while the input is empty.",
        },
      ],
    },
    {
      component: "TokenInputSuggestions",
      description:
        "The styled popup of suggestions. It goes inside `TokenInput` and opens when a trigger character is typed.",
      props: [
        {
          name: "triggers",
          type: "TriggerDefinition[]",
          required: true,
          description:
            "One entry per trigger: `{ char, type, items }`. `char` opens the list, `type` is the type of the token a choice inserts, and `items` is a list of `{ value, label }` or a loader `(query, { signal }) => Promise<items>`.",
        },
        {
          name: "emptyText",
          type: "string",
          default: '"Nada encontrado."',
          description: "What the popup says when no suggestion matches.",
        },
        {
          name: "autoHighlight",
          type: "boolean",
          default: "true",
          description:
            "Highlights the first match, so Enter or Tab picks it right away.",
        },
        {
          name: "loop",
          type: "boolean",
          description:
            "Lets the arrow keys wrap from the last suggestion to the first.",
        },
        {
          name: "onSelect",
          type: "(value, details) => void | Promise",
          description:
            "Runs when a suggestion is chosen. A Promise inserts the token as pending until it settles, and removes it if it rejects.",
        },
        {
          name: "pendingAnnouncement",
          type: "string",
          description:
            "What screen readers hear once an `onSelect` Promise has run for a second.",
        },
      ],
    },
    {
      component: "TokenInputToken",
      description:
        "A token's chip, for `renderToken`. Mentions get the secondary colors, a selected token a ring, and a pending one pulses.",
      props: [],
    },
    {
      component: "TokenInputTokenRemove",
      description:
        "The × inside a chip that removes its token and keeps focus in the editor. Hidden while read-only or disabled.",
      props: [],
    },
    {
      component: "hashtagTrigger",
      description:
        "A function, not a component: `hashtagTrigger(known)` returns a `#` trigger for `triggers`. It suggests the known hashtags that contain the query and offers to create the one typed when it is new.",
      props: [
        {
          name: "known",
          type: "readonly string[]",
          required: true,
          description:
            "The hashtags to suggest, without the `#`. Queries take letters, digits and `_`, up to 40 characters.",
        },
      ],
    },
  ],
  accessibility: [
    "The editor is a multiline text box, and with suggestions it also says it has a list popup and autocompletes.",
    "Each token reads as its label followed by its description, such as its type, and inserting or removing one is announced.",
    "ArrowLeft and ArrowRight jump over a token in one press, and Backspace or Delete remove it as `tokenDeletion` says. Command or Ctrl + Z undoes, a whole token at a time.",
    "While the suggestions are open, the arrow keys move the highlight, Enter or Tab picks it and Escape closes the list; focus stays in the editor the whole time.",
    'The remove × is hidden from screen readers, since Backspace does the same from the keyboard. The loading skeleton is a status named "Carregando sugestões", in Portuguese like the rest of the kit.',
  ],
}
