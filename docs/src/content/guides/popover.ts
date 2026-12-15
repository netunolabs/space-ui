import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "open-on-hover",
      title: "Open on hover",
      description:
        "`openOnHover` opens it when the pointer rests on the trigger, after `delay`, and you can move into the panel to read it. A press still opens it, so keyboard and touch work too. An icon-only trigger needs an `aria-label`.",
    },
    {
      id: "shared-editor",
      title: "One popover for many rows",
      description:
        '`createPopoverController()` connects one popover to a trigger per row. Each trigger passes its row as `payload`, and `PopoverContent` reads it from the function it takes as children. The form is keyed by the row, so it starts fresh for each one. With `method="dialog"` it closes the popover on submit; an invalid budget doesn\'t submit and keeps it open.',
    },
    {
      id: "unsaved-note",
      title: "Keep it open while editing",
      description:
        "`dismissible={false}` while the note has text stops Escape and a click outside, and `onDismissAttempt` tells you someone tried. The `PopoverClose` buttons and the trigger still close it.",
    },
  ],
  api: [
    {
      component: "Popover",
      description: "The root: holds the state and renders no element.",
      props: [
        {
          name: "open",
          type: "boolean",
          description:
            "Whether it is open. Pass it with `onOpenChange` to control the popover.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Whether it starts open, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open, details) => void",
          description:
            "Runs when it wants to open or close. `details.reason` says why, such as `escape-key` or `outside-press`, and `details.cancel()` stops it.",
        },
        {
          name: "onOpenChangeComplete",
          type: "(open) => void",
          description:
            "Runs once it has finished opening or closing, after the animation.",
        },
        {
          name: "modal",
          type: 'boolean | "trap-focus"',
          default: "false",
          description:
            'With `false` the page stays usable and focus leaving the popover closes it. `true` traps focus, locks scroll and makes the page inert. `"trap-focus"` traps focus and leaves the page usable. A sheet defaults to `true`.',
        },
        {
          name: "openOnHover",
          type: "boolean",
          default: "false",
          description:
            "Opens it when the pointer rests on the trigger. A press still opens it.",
        },
        {
          name: "delay",
          type: "number",
          default: "300",
          description:
            "Milliseconds the pointer rests on the trigger before it opens, with `openOnHover`.",
        },
        {
          name: "closeDelay",
          type: "number",
          default: "0",
          description:
            "Milliseconds before it closes once the pointer leaves the trigger and the panel, with `openOnHover`.",
        },
        {
          name: "dismissible",
          type: "boolean",
          default: "true",
          description:
            "Whether Escape, a click outside and focus leaving close it. Turn it off while it holds unsaved work.",
        },
        {
          name: "onDismissAttempt",
          type: "({ reason, event }) => void",
          description:
            "Runs when `dismissible` refused an Escape or a click outside, to say what to do.",
        },
        {
          name: "controller",
          type: "PopupController",
          description:
            "From `createPopoverController()`. Connects triggers placed outside the popover, and opens, closes or reads it from code.",
        },
        {
          name: "onPayloadChange",
          type: "(payload, details) => void",
          description:
            "Runs when a trigger with another `payload` opens the popover or takes it over.",
        },
        {
          name: "presentation",
          type: '"popover" | "sheet" | "auto"',
          default: '"popover"',
          description:
            '`"sheet"` slides it up from the bottom of the screen, and `"auto"` does that on small touch screens.',
        },
        {
          name: "container",
          type: "Element | DocumentFragment | null",
          description:
            "Renders the panel into this element, such as a shadow root.",
        },
      ],
    },
    {
      component: "PopoverTrigger",
      description: "The button that opens and closes the popover.",
      props: [
        {
          name: "render",
          type: "ReactElement | (props, state) => ReactElement",
          description:
            'Renders the trigger as another element, such as `<Button variant="outline" />`.',
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description: "Stops the trigger from opening the popover.",
        },
        {
          name: "focusableWhenDisabled",
          type: "boolean",
          default: "false",
          description:
            "Keeps a disabled trigger in the tab order with `aria-disabled`, so a tooltip can say why.",
        },
        {
          name: "shortcut",
          type: "string",
          description:
            'A key that toggles the popover from anywhere, such as `"mod+i"`. Sets `aria-keyshortcuts`.',
        },
        {
          name: "payload",
          type: "unknown",
          description:
            "Data for the content when this trigger opens it, such as the row it sits in.",
        },
        {
          name: "controller",
          type: "PopupController",
          description:
            "Connects a trigger placed outside the `Popover` to it. Pass the same controller to both.",
        },
      ],
    },
    {
      component: "PopoverContent",
      description:
        "The panel, in the browser's top layer: 18rem wide, scrolls when taller than the room it has. Its children can be a function of its state, which carries `payload`.",
      props: [
        {
          name: "side",
          type: '"top" | "right" | "bottom" | "left"',
          default: '"bottom"',
          description:
            "Which side of the trigger it opens on. It flips when there is no room.",
        },
        {
          name: "align",
          type: '"start" | "center" | "end"',
          default: '"center"',
          description:
            "How it lines up with the trigger along that side. `start` and `end` follow the reading direction.",
        },
        {
          name: "sideOffset",
          type: "number",
          default: "6",
          description: "The gap to the trigger, in pixels.",
        },
        {
          name: "alignOffset",
          type: "number",
          default: "0",
          description: "A shift along the trigger, in pixels.",
        },
        {
          name: "collisionPadding",
          type: "number",
          description: "Room to keep from the edges of the window, in pixels.",
        },
        {
          name: "anchor",
          type: "string | Element | { x, y } | null",
          description:
            "Positions the panel against this instead of the trigger: an element, a selector or a point.",
        },
        {
          name: "initialFocus",
          type: '"auto" | "content" | "none" | selector | element',
          default: '"auto"',
          description:
            'Where focus goes when it opens. `"auto"` is the first control; opening on hover never moves focus.',
        },
        {
          name: "finalFocus",
          type: '"trigger" | "none" | selector | element',
          default: '"trigger"',
          description:
            "Where focus goes when it closes while focus is inside it.",
        },
        {
          name: "keepMounted",
          type: "boolean",
          default: "false",
          description:
            "Keeps the content in the page while closed, so it keeps its state between opens.",
        },
        {
          name: "inline",
          type: "boolean",
          default: "false",
          description:
            "Renders it in place, inside its parent's layout, and leaves placing it to your CSS.",
        },
      ],
    },
    {
      component: "PopoverTitle",
      description:
        "An `h2` that names the popover. Without one, the trigger's text names it.",
      props: [],
    },
    {
      component: "PopoverDescription",
      description: "A `p` that describes the popover to screen readers.",
      props: [],
    },
    {
      component: "PopoverClose",
      description:
        "A button that closes the popover. Style it with `buttonVariants`, and use its `onClick` to save before it closes.",
      props: [
        {
          name: "render",
          type: "ReactElement | (props, state) => ReactElement",
          description: "Renders it as another element, such as a `Button`.",
        },
      ],
    },
  ],
  accessibility: [
    "The panel has the `dialog` role, named by `PopoverTitle` and described by `PopoverDescription`. The trigger sets `aria-expanded` and points to the panel while it is open.",
    "Opening with a press, Enter or Space moves focus to the first control inside. Escape closes it and returns focus to the trigger.",
    "Tab moves through the panel in order, and Tab past the last control goes on to what follows the trigger. Focus leaving a non-modal popover closes it.",
    "With `openOnHover`, hovering never moves focus and keyboard focus on the trigger does not open it; pressing the trigger still does.",
    "Escape closes the topmost layer only, so a popover inside another closes first.",
    "The open and close animations turn off with reduced motion.",
  ],
}
