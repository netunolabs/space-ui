import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "side",
      title: "From the side",
      description:
        '`side="right"` turns the sheet into a full-height panel, 24rem wide at most, for content that sits beside the page, such as activity or filters. Only the bottom sheet shows the grip bar.',
    },
    {
      id: "snap-points",
      title: "Snap points",
      description:
        "`snapPoints` are the heights the sheet rests at: fractions of the screen, or pixels above 1. It opens at the first. Give the content a height for the largest one, hide the grip with `showGrip={false}` and use `DrawerHandle`, which the keyboard can also move.",
    },
    {
      id: "action-sheet",
      title: "Action sheet",
      description:
        "A controller from `createDrawerController()` opens the sheet from code, and `await controller.open()` resolves when it closes, with the `value` of the `DrawerClose` that closed it. Escape, a swipe or Cancel give no value.",
    },
  ],
  api: [
    {
      component: "Drawer",
      description: "The root: holds the state and renders no element.",
      props: [
        {
          name: "side",
          type: '"bottom" | "top" | "left" | "right" | "start" | "end"',
          default: '"bottom"',
          description:
            "The edge it comes from. A swipe toward that edge closes it.",
          values: [
            {
              name: "bottom",
              description:
                "A sheet as wide as the screen, as tall as its content: actions and details on a phone.",
            },
            {
              name: "right",
              description:
                "A full-height panel for content beside the page, such as filters or activity.",
            },
            {
              name: "left",
              description: "A full-height panel for navigation.",
            },
            {
              name: "top",
              description: "A sheet from the top, for notices.",
            },
            {
              name: "start",
              description: "`left`, or `right` in right-to-left text.",
            },
            {
              name: "end",
              description: "`right`, or `left` in right-to-left text.",
            },
          ],
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether it is open. Pass it with `onOpenChange` to control the drawer.",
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
            'Runs when it wants to open or close. `details.reason` says why, `"swipe"` included, and `details.returnValue` carries the `value` of the `DrawerClose` that closed it.',
        },
        {
          name: "snapPoints",
          type: "SnapPoint[]",
          description:
            'The sizes it can rest at, from its edge: a fraction of the screen up to 1, pixels above 1, `"20rem"`, `"50%"` or `"content"`. None can be larger than the sheet, which you size with CSS.',
        },
        {
          name: "defaultSnapPoint",
          type: "SnapPoint",
          description:
            "Where it opens, when uncontrolled. Defaults to the first snap point.",
        },
        {
          name: "snapPoint",
          type: "SnapPoint | null",
          description:
            "Where it rests. Pass it with `onSnapPointChange` to control it.",
        },
        {
          name: "onSnapPointChange",
          type: "(snapPoint, details) => void",
          description:
            "Runs when it moves to another snap point, by a swipe, the handle, the keyboard or code.",
        },
        {
          name: "dismissible",
          type: "boolean",
          default: "true",
          description:
            "Whether Escape, a click outside and a swipe close it. A `DrawerClose` always does. Turn it off while it holds unsaved work.",
        },
        {
          name: "onDismissAttempt",
          type: "({ reason, event }) => void",
          description:
            "Runs when a dismissal was refused. A refused swipe springs back.",
        },
        {
          name: "modal",
          type: 'boolean | "trap-focus"',
          default: "true",
          description:
            '`true` makes the page inert and traps focus. `"trap-focus"` traps focus and leaves the page usable. `false` is a sheet beside the page.',
        },
        {
          name: "modalAbove",
          type: "SnapPoint",
          description:
            "At or below this snap point the page stays usable and undimmed, like a map with a sheet over it. Above it, `modal` applies.",
        },
        {
          name: "controller",
          type: "DrawerController",
          description:
            "Opens, closes and moves it from code. Create one with `createDrawerController()` from `@ui-sdk/react/drawer`.",
        },
        {
          name: "pendingAnnouncement",
          type: "string",
          description:
            "What screen readers hear once a `DrawerClose` action has been running for a second.",
        },
      ],
    },
    {
      component: "DrawerTrigger",
      description: "The button that opens the drawer.",
      props: [
        {
          name: "render",
          type: "ReactElement | (props, state) => ReactElement",
          description:
            'Renders the trigger as another element, such as `<Button variant="outline" />`. Or style it with `className={buttonVariants()}`.',
        },
        {
          name: "disabled",
          type: "boolean",
          description: "Stops the trigger from opening the drawer.",
        },
        {
          name: "payload",
          type: "unknown",
          description:
            "Data for the content when this trigger opens it, read from the content's state.",
        },
      ],
    },
    {
      component: "DrawerContent",
      description:
        "The sheet, with the backdrop behind it. A bottom or top sheet is as wide as the screen and stops 3rem short of its height; a side panel is full height and 24rem wide at most.",
      props: [
        {
          name: "showBackdrop",
          type: "boolean",
          default: "true",
          description: "Renders `DrawerBackdrop`, the dim behind the sheet.",
        },
        {
          name: "showGrip",
          type: "boolean",
          default: "true",
          description:
            "Shows the grip bar at the top of a bottom sheet. It is only a picture: with snap points, hide it and use `DrawerHandle`.",
        },
        {
          name: "initialFocus",
          type: '"auto" | "content" | "none" | selector | element',
          default: '"auto"',
          description:
            "Where focus goes when it opens. A touch open focuses the sheet itself, so no on-screen keyboard pops up.",
        },
        {
          name: "finalFocus",
          type: '"trigger" | "none" | selector | element',
          description: "Where focus goes when it closes.",
        },
        {
          name: "keepMounted",
          type: "boolean",
          default: "false",
          description:
            "Keeps the content in the page while closed, so unfinished fields keep their values.",
        },
        {
          name: "children",
          type: "ReactNode | (state) => ReactNode",
          description:
            "The content. A function receives the state, such as `snapPoint`, `expanded` and `payload`.",
        },
      ],
    },
    {
      component: "DrawerHandle",
      description:
        "The grip bar as a button: a press moves to the next snap point, the arrow keys step one, and Home and End go to the ends.",
      props: [
        {
          name: "aria-label",
          type: "string",
          default: '"Redimensionar"',
          description:
            "Its name, in Portuguese by default. Say what it resizes, in your app's language.",
        },
        {
          name: "children",
          type: "ReactNode",
          description: "Replaces the bar.",
        },
      ],
    },
    {
      component: "DrawerHeader",
      description: "Stacks the title and the description.",
      props: [],
    },
    {
      component: "DrawerTitle",
      description: "An `h2` that names the drawer. Every drawer needs one.",
      props: [],
    },
    {
      component: "DrawerDescription",
      description: "A `p` that describes the drawer to screen readers.",
      props: [],
    },
    {
      component: "DrawerFooter",
      description:
        "The actions, stacked full width and pushed to the bottom of the sheet.",
      props: [],
    },
    {
      component: "DrawerClose",
      description:
        "A button that closes the drawer. Style it with `buttonVariants`.",
      props: [
        {
          name: "value",
          type: "string",
          description:
            "Sent as `returnValue` to `onOpenChange` and to the controller's `open()`.",
        },
        {
          name: "action",
          type: "(event, details) => unknown",
          description:
            "Runs before it closes. A Promise keeps the sheet open while it runs, even through Escape or a swipe; a rejection keeps it open.",
        },
      ],
    },
    {
      component: "DrawerBackdrop",
      description:
        "The dim behind the sheet. `DrawerContent` renders it unless `showBackdrop` is false.",
      props: [],
    },
  ],
  accessibility: [
    'While it is modal it follows the WAI-ARIA modal dialog pattern: `aria-modal`, named by `DrawerTitle`, described by `DrawerDescription`, and the trigger has `aria-haspopup="dialog"`.',
    "Opening moves focus inside, Tab stays inside, and Escape closes it and returns focus to the trigger.",
    "Every drag has a keyboard way: Escape or a `DrawerClose` instead of a swipe, and `DrawerHandle` instead of dragging between snap points.",
    "The grip bar of `showGrip` is hidden from screen readers. `DrawerHandle` is a real button, named “Redimensionar” unless you pass `aria-label`.",
    "With reduced motion the sheet fades in and out instead of sliding.",
  ],
}
