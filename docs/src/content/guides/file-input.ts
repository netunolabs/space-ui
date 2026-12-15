import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "rejections",
      title: "Limits and rejected files",
      description:
        "`accept`, `maxSize` and `maxFiles` check every file from the picker, a drop or a paste. A rejected file never joins the value: `onReject` gets each one with its `reasons`, so you can say why it was left out.",
    },
    {
      id: "document-list",
      title: "Your own list, opened from anywhere",
      description:
        "`FileInputItem` takes a function of its `file`, for rows instead of the default cards. A controller from `createFileInputController()` opens the picker and clears the list from buttons outside the component; `formatFileSize` writes the size.",
    },
    {
      id: "in-a-form",
      title: "In a form",
      description:
        "With `name`, the file goes with the form through a native file input, and a reset empties it. Inside a `Field`, the label names the trigger and `required` shows the `FieldError` after a failed submit. Without `multiple`, a new file replaces the one there.",
    },
  ],
  api: [
    {
      component: "FileInput",
      description:
        "The root: holds the files and checks them. Children can be a function of the state, with the files in `value`.",
      props: [
        {
          name: "multiple",
          type: "boolean",
          default: "false",
          description:
            "Holds more than one file; new ones join the list. Without it, a new file replaces the current one.",
        },
        {
          name: "accept",
          type: "string | string[]",
          description:
            'The types it takes: MIME types (`"image/png"`), wildcards (`"image/*"`) and extensions (`".pdf"`). Without it, any file.',
        },
        {
          name: "maxFiles",
          type: "number",
          description:
            "The most files it holds. The first ones that pass the other checks get in, and the rest are rejected.",
        },
        {
          name: "maxSize",
          type: "number",
          description: "The largest file it takes, in bytes.",
        },
        {
          name: "minSize",
          type: "number",
          description: "The smallest file it takes, in bytes.",
        },
        {
          name: "validate",
          type: "(file, { accepted }) => string | null",
          description:
            'A check of your own, after the built-in ones. Return a reason, such as `"duplicate"`, to reject the file.',
        },
        {
          name: "onReject",
          type: "(rejected, details) => void",
          description:
            "Runs when files fail the checks, each with its `file` and `reasons`: `file-type`, `file-too-large`, `file-too-small`, `too-many-files` or yours.",
        },
        {
          name: "value",
          type: "File[]",
          description:
            "The files, to control it. Pass it with `onValueChange`.",
        },
        {
          name: "defaultValue",
          type: "File[]",
          description:
            "The files at first, when uncontrolled. A form reset returns to them.",
        },
        {
          name: "onValueChange",
          type: "(value, details) => void",
          description:
            "Runs when files are added or removed. `details` has the `reason` and the `added`, `removed` and `rejected` files; `details.cancel()` stops the change.",
        },
        {
          name: "name",
          type: "string",
          description:
            "The name the files are submitted under. Without it, nothing is submitted.",
        },
        {
          name: "form",
          type: "string",
          description: "The id of its form, when it sits outside it.",
        },
        {
          name: "required",
          type: "boolean",
          description: "Blocks the form while it holds no file.",
        },
        {
          name: "disabled",
          type: "boolean",
          description:
            "Turns off the trigger, drops and pastes, and leaves the files out of the form.",
        },
        {
          name: "directory",
          type: "boolean",
          description:
            "Picks a whole folder, with every file inside it. Turns on `multiple`.",
        },
        {
          name: "capture",
          type: '"user" | "environment" | boolean',
          description:
            'On phones, opens the camera instead of the files: `"user"` for the front one, `"environment"` for the back one, `true` for the default one.',
        },
        {
          name: "announcement",
          type: "(change) => string | null",
          description:
            "What screen readers hear after a change, instead of the default. Return `null` to say nothing.",
        },
        {
          name: "controller",
          type: "FileInputController",
          description:
            "Opens the picker, adds, removes and clears files from anywhere. Create it with `createFileInputController()`, exported by `file-input.tsx`.",
        },
      ],
    },
    {
      component: "FileInputDropzone",
      description:
        "A dashed area that takes dropped files, and pasted ones while focus is inside it. It highlights while the dragged files fit (`data-drag-accept`) and turns red when they don't (`data-drag-reject`).",
      props: [
        {
          name: "target",
          type: '"document"',
          description:
            "Takes files dropped anywhere on the page; the zone gets `data-dragging` while files are over the window.",
        },
        {
          name: "pasteTarget",
          type: '"document" | element | selector | () => element',
          description:
            "Also takes files pasted there, such as in the text area of a message. Text pastes are left alone.",
        },
      ],
    },
    {
      component: "FileInputTrigger",
      description:
        "A small outline button that opens the system picker. Inside a `Field`, it is the field's control. Put one in every drop zone: it is the way in for the keyboard.",
      props: [
        {
          name: "controller",
          type: "FileInputController",
          description:
            "Connects a trigger outside the `FileInput`, such as one in a toolbar.",
        },
      ],
    },
    {
      component: "FileInputList",
      description:
        "A grid of cards, 6.5rem at least each, that renders its child once per file and hides while empty. Name it with `aria-label`.",
      props: [],
    },
    {
      component: "FileInputCard",
      description:
        "The default item: a square thumbnail, the name, the size and a remove button.",
      props: [
        {
          name: "locale",
          type: "string",
          default: '"pt-BR"',
          description:
            'The language of the file size. The kit sets Brazilian Portuguese, `1,2 MB`; pass `"en-US"` for `1.2 MB`.',
        },
      ],
    },
    {
      component: "FileInputItem",
      description:
        "One file in the list. Children are a function of its state: `file`, `index` and `disabled`.",
      props: [
        {
          name: "file",
          type: "File",
          description:
            "The file it shows. The list passes it; set it only to render an item on its own.",
        },
      ],
    },
    {
      component: "FileInputItemRemove",
      description:
        "Removes the file of its item, as a round button in the corner. It is named after the file and stays out of the tab order.",
      props: [
        {
          name: "children",
          type: "ReactNode",
          default: "<IconX />",
          description: "What the button shows.",
        },
      ],
    },
    {
      component: "FilePreview",
      description:
        "A square thumbnail for an image or a video, from an object URL it revokes when it leaves, or a file icon for other types.",
      props: [
        {
          name: "file",
          type: "File",
          required: true,
          description: "The file to show.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Sizes the box, such as `size-10`; it fills its column by default.",
        },
      ],
    },
  ],
  accessibility: [
    "The drop zone isn't a control and has no tab stop: keep a `FileInputTrigger` in it, a native button that opens the system picker, for keyboard and screen reader users.",
    "After each change a polite live region says what happened, in English by default, such as “2 files accepted. 1 file rejected.”: write your own text with `announcement`.",
    "The list is one tab stop. Arrow keys, Home and End move between files, and Delete or Backspace removes the focused one.",
    "Each remove button is named “Remove” and the file name, and stays out of the tab order, since Delete on the item does the same.",
    "Inside a `Field`, the label and the description name and describe the trigger, a press on the label opens the picker, and a required field shows its error after a failed submit.",
    "Thumbnails have an empty `alt`: the file name next to them already says what they are.",
  ],
}
