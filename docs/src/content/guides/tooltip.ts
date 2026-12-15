import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "shortcut",
      title: "Keyboard shortcut",
      description:
        "`shortcut` on the tooltip shows the keys through `TooltipShortcut`, as ⌘S on a Mac and Ctrl+S elsewhere, and puts them in the trigger's `aria-keyshortcuts`. It is only a hint: bind the keys yourself, here with `registerShortcut` from `@ui-sdk/core/shortcuts`.",
    },
    {
      id: "disabled-reason",
      title: "Why it is disabled",
      description:
        "A plain disabled button takes neither focus nor hover, so its tooltip never shows. `hoverableWhenDisabled` on the `Button` keeps it in the tab order with `aria-disabled`, lets the pointer reach it and drops the hover look, while presses still do nothing. `disabled` on the `Tooltip` turns the hint off once the button works.",
    },
    {
      id: "copy-feedback",
      title: "Confirm a press",
      description:
        "A press closes the tooltip by default. `closeOnPress={false}` keeps it open so it can switch to Link copied, and `onOpenChangeComplete` resets the text after it closes.",
    },
    {
      id: "touch-info",
      title: "On touch screens",
      description:
        "Touch screens have no hover, so a plain tooltip never opens there. For an info button whose only job is the tip, `toggleable` opens and closes it on press, with a finger, a mouse or the keyboard.",
    },
  ],
  api: [
    {
      component: "Tooltip",
      description:
        "The root: holds the state and renders no element. Tooltips open one at a time, and once one is open the next opens at once, with no provider.",
      props: [
        {
          name: "delay",
          type: "number",
          default: "300",
          description:
            "Milliseconds the pointer rests on the trigger before it opens. Keyboard focus opens it at once.",
        },
        {
          name: "closeDelay",
          type: "number",
          default: "0",
          description:
            "Milliseconds it stays after the pointer leaves the trigger and the tooltip.",
        },
        {
          name: "shortcut",
          type: "string",
          description:
            'The keys of what the trigger does, such as `"mod+s"`, where `mod` is Command on Apple and Ctrl elsewhere. `TooltipShortcut` shows them and the trigger gets `aria-keyshortcuts`. It does not bind them.',
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description:
            "Stops the tooltip from opening while the trigger keeps working.",
        },
        {
          name: "toggleable",
          type: "boolean",
          default: "false",
          description:
            "Pressing the trigger opens and closes it, so touch screens can show it. For info buttons whose only job is the tip.",
        },
        {
          name: "closeOnPress",
          type: "boolean",
          default: "true",
          description:
            "Whether pressing the trigger closes it. Turn it off for a tooltip that confirms the press.",
        },
        {
          name: "type",
          type: '"label" | "description"',
          description:
            "Whether the tooltip names the trigger or describes it. By default it names a trigger with no name of its own, such as an icon button, and describes any other.",
          values: [
            {
              name: "label",
              description:
                "Names the trigger. Set it on server-rendered icon buttons, so the first HTML already has the name.",
            },
            {
              name: "description",
              description:
                "Adds to the trigger's own name, such as a hint on a text button.",
            },
          ],
        },
        {
          name: "open",
          type: "boolean",
          description: "Whether it is open, when controlled.",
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
            "Runs when it wants to open or close. `details.reason` says why, such as `trigger-hover`, and `details.cancel()` stops it.",
        },
        {
          name: "onOpenChangeComplete",
          type: "(open) => void",
          description:
            "Runs once it has finished opening or closing, after the animation.",
        },
        {
          name: "controller",
          type: "TooltipController",
          description:
            "From `createTooltipController()` in `@ui-sdk/react/tooltip`: opens and closes it from code, and lets one tooltip serve triggers anywhere on the page.",
        },
      ],
    },
    {
      component: "TooltipTrigger",
      description:
        "The element the tooltip belongs to. Renders a `button`, or your own control through `render`.",
      props: [
        {
          name: "render",
          type: "ReactElement | (props, state) => ReactElement",
          description:
            'Renders the trigger as another element, such as `<Button variant="ghost" size="icon" />`, merging the props.',
        },
        {
          name: "controller",
          type: "TooltipController",
          description:
            "Connects a trigger outside the `Tooltip` to the one with this controller, such as one trigger per table row.",
        },
        {
          name: "payload",
          type: "unknown",
          description:
            "Data for the content when this trigger opens the shared tooltip. `TooltipContent` reads it with a function child: `{(state) => state.payload}`.",
        },
      ],
    },
    {
      component: "TooltipContent",
      description:
        "The bubble, in the browser's top layer: dark, 12px text, up to 20rem wide. Keep it to plain text, since nothing inside it can be focused.",
      props: [
        {
          name: "side",
          type: '"top" | "right" | "bottom" | "left"',
          default: '"top"',
          description:
            "Where it opens. It flips to the other side when there is no room.",
        },
        {
          name: "sideOffset",
          type: "number",
          default: "6",
          description: "Pixels between the bubble and the trigger.",
        },
        {
          name: "align",
          type: '"start" | "center" | "end"',
          default: '"center"',
          description:
            "Lines the bubble up with the start, the middle or the end of the trigger.",
        },
        {
          name: "alignOffset",
          type: "number",
          default: "0",
          description: "Pixels to slide the bubble along the trigger.",
        },
        {
          name: "collisionPadding",
          type: "number",
          description:
            "Pixels the bubble keeps clear of the window edges before it flips or shifts.",
        },
      ],
    },
    {
      component: "TooltipShortcut",
      description:
        "The keys, as a light `Kbd` on the dark bubble, hidden from screen readers since the trigger's `aria-keyshortcuts` says them.",
      props: [
        {
          name: "shortcut",
          type: "string",
          description:
            "Other keys to show. By default, the tooltip's `shortcut`.",
        },
      ],
    },
  ],
  accessibility: [
    "Follows the WAI-ARIA tooltip pattern: the content has the `tooltip` role and is in the page from the start, so it names or describes the trigger before anyone reaches it.",
    "An icon-only trigger takes its accessible name from the tooltip, so it needs no `aria-label`. A trigger with text of its own is described by it instead.",
    "It opens on hover and on keyboard focus, stays open while the pointer moves onto it, and Escape closes it while focus stays on the trigger.",
    "Nothing inside a tooltip can be focused or pressed: use a `Popover` for links or buttons.",
    "Touch screens show it only with `toggleable`, so never hide something people need in a plain tooltip.",
    "The open and close animations turn off with reduced motion.",
  ],
}
