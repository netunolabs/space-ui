import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "status-tones",
      title: "Status as dot, text and tint",
      description:
        "A status takes three forms. `StatusDot` and the 12% tint (`bg-status-warning/12`) use the base color, and the words use the `-text` token (`text-status-warning-text`), the shade made for text.",
    },
    {
      id: "selection-states",
      title: "Hover, open and raised",
      description:
        "`bg-accent` answers the pointer and `bg-state-active` marks what is open or pressed, here through `aria-current`. The list sits on `bg-surface-raised` with `shadow-control`, like the cards above the composer. Click a conversation to move the mark.",
    },
    {
      id: "theme-scope",
      title: "A theme for part of the page",
      description:
        "`data-theme` on any element sets its `color-scheme`, and every token, built with `light-dark()`, follows it: the same card renders in both themes side by side. `dark:` utilities match any dark ancestor, so a light island inside a dark page still gets them.",
    },
    {
      id: "reduced-motion",
      title: "Reduced motion from the app",
      description:
        'The `reduced-motion:` variant matches the system\'s `prefers-reduced-motion` or a `data-motion="reduce"` ancestor, so an app setting can calm the chat on its own. Turn on the switch: the dot stops pulsing and the working line stops shining.',
    },
  ],
  api: [
    {
      component: "Text and icons",
      kind: "tokens",
      description:
        "The tiers below `--foreground` and `--muted-foreground` that the chat adds.",
      props: [
        {
          name: "--faint-foreground",
          type: "text-faint-foreground",
          description:
            "The third text tier: times, keys and finished work. Still 4.5:1 on `--background` and on `--surface-recessed`.",
        },
        {
          name: "--icon",
          type: "text-icon",
          description:
            "Icons that sit beside text, a step lighter than `--muted-foreground` in the light theme.",
        },
        {
          name: "--border-subtle",
          type: "border-border-subtle",
          description:
            "The faintest divider, inside a card or between rows of one list.",
        },
      ],
    },
    {
      component: "Surfaces and states",
      kind: "tokens",
      props: [
        {
          name: "--surface-recessed",
          type: "bg-surface-recessed",
          description:
            "Sunk below the page: the person's bubble, code blocks, an empty media frame.",
        },
        {
          name: "--surface-raised",
          type: "bg-surface-raised",
          description:
            "Lifted above the page: the cards that sit above the composer, with `shadow-control`.",
        },
        {
          name: "--state-active",
          type: "bg-state-active",
          description:
            "What is open, pressed or current. `bg-accent` stays for hover.",
        },
        {
          name: "--control",
          type: "bg-control",
          description:
            "The face of a raised control, white in the light theme and a lifted gray in the dark one.",
        },
      ],
    },
    {
      component: "Status",
      kind: "tokens",
      description:
        "Each status has a base color for dots, lines and 12% tints, and a `-text` shade for words.",
      props: [
        {
          name: "--status-info",
          type: "bg-status-info",
          description: "Informs: something new or in progress.",
        },
        {
          name: "--status-success",
          type: "bg-status-success",
          description:
            "Done or approved. The Aurora green, about 3.5:1 on white.",
        },
        {
          name: "--status-warning",
          type: "bg-status-warning",
          description:
            "Waits on the person or nears a limit. Saturno, about 3.5:1 on white.",
        },
        {
          name: "--status-danger",
          type: "bg-status-danger",
          description: "Failed or blocked.",
        },
        {
          name: "--status-info-text",
          type: "text-status-info-text",
          description: "Words in the info color.",
        },
        {
          name: "--status-success-text",
          type: "text-status-success-text",
          description: "Words in the success color.",
        },
        {
          name: "--status-warning-text",
          type: "text-status-warning-text",
          description: "Words in the warning color.",
        },
        {
          name: "--status-danger-text",
          type: "text-status-danger-text",
          description: "Words in the danger color, such as a field error.",
        },
      ],
    },
    {
      component: "Shadows",
      kind: "tokens",
      description:
        "Each shadow carries its own 1px ring, so raised parts need no border.",
      props: [
        {
          name: "--control-shadow",
          type: "shadow-control",
          description: "Raised controls and the cards above the composer.",
        },
        {
          name: "--control-shadow-hover",
          type: "shadow-control-hover",
          description: "The same control under the pointer, a shade darker.",
        },
        {
          name: "--popover-shadow",
          type: "shadow-popover",
          description: "Menus, popovers and sheets.",
        },
        {
          name: "--composer-shadow",
          type: "shadow-composer",
          description:
            "The composer, with the shadow cast upward over the conversation.",
        },
      ],
    },
  ],
  accessibility: [
    "Text in a status color uses the `-text` token: `--status-success` and `--status-warning` reach only about 3.5:1 on white, so the base colors are for dots, lines and tints.",
    "`--faint-foreground`, the third text tier for times and keys, still reaches 4.5:1 on `--background` and on `--surface-recessed`.",
    "`StatusDot` is `aria-hidden`: color never carries a meaning alone, so the state goes in words beside it, in a label or in `sr-only` text.",
    "The base layer gives every element `outline-ring`, so focus outlines use `--ring`, the Aurora green, in both themes.",
    'Under `prefers-reduced-motion: reduce`, or inside a `data-motion="reduce"` ancestor, the chat\'s shine, pulse and spinner animations stop.',
  ],
}
