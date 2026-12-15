import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "finished-step",
      title: "A step that finishes",
      description:
        "The running step shines, text and icon. When it ends, `active={false}` turns the same `ShineText` into plain text, so the line stops shining without remounting, and a check takes the place of the `ShineIcon`.",
    },
    {
      id: "loading-cards",
      title: "Pulse for text, shimmer for cards",
      description:
        'Lines of text use the default `pulse`; cards and media use `variant="shimmer"`, a band that passes over the recessed background. Each `Skeleton` takes its size from `className`, and the group gets one name for screen readers.',
    },
    {
      id: "export-progress",
      title: "Work without a known end",
      description:
        "While the `onClick` Promise runs, `data-show` swaps the button icon for a `Spinner`, and a `SweepBar` sits under the file. The bar has no percentage: use it only when you cannot say how much is left.",
    },
  ],
  api: [
    {
      component: "ShineText",
      description:
        "A `span` whose text shines from the muted color to the foreground and back, for the verb of what is running now.",
      props: [
        {
          name: "active",
          type: "boolean",
          default: "true",
          description:
            "Off, it is plain text with no shine, for the step that finished. The element stays, so its text does not jump.",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "The text. It can hold inline parts, such as an `ElapsedTime`, which shine with it.",
        },
      ],
    },
    {
      component: "ShineIcon",
      description:
        "The same shine as a mask over a Tabler icon, for the icon of a running step. It is decorative.",
      props: [
        {
          name: "icon",
          type: "Icon",
          required: true,
          description: "The Tabler icon, such as `IconSparkles`.",
        },
        {
          name: "stroke",
          type: "number",
          default: "1.75",
          description: "The stroke width, the one of the chat icons.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the `svg`. It is `size-4` by default.",
        },
      ],
    },
    {
      component: "Spinner",
      description:
        "A spinning loader icon, for buttons and notices where a shining text does not fit. It is decorative: the text next to it says what runs.",
      props: [
        {
          name: "stroke",
          type: "number",
          default: "1.75",
          description: "The stroke width.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the `svg`. It is `size-4` by default; `size-3.5` fits a compact button.",
        },
      ],
    },
    {
      component: "Skeleton",
      description:
        "A placeholder block, 14px tall and as wide as its parent until `className` says otherwise. It is hidden from screen readers.",
      props: [
        {
          name: "variant",
          type: '"pulse" | "shimmer"',
          default: '"pulse"',
          description: "How it moves while it waits.",
          values: [
            {
              name: "pulse",
              description:
                "For lines of text: the block fades in and out on the `accent` color.",
            },
            {
              name: "shimmer",
              description:
                "For media and cards: a band passes over the `surface-recessed` background.",
            },
          ],
        },
      ],
    },
    {
      component: "SweepBar",
      description:
        "A thin indeterminate bar with a band that sweeps across it, for uploads and exports whose end is unknown.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description:
            'What is happening, such as "Enviando 3 imagens". It names the progress bar for screen readers.',
        },
      ],
    },
    {
      component: "useMotionPause",
      description:
        "The hook behind the pause, for an animated part of your own: `useMotionPause(enabled)` returns `[ref, paused]`. Put `data-paused={paused}` on the element and the exported `pausable` classes in its `className`.",
      props: [
        {
          name: "enabled",
          type: "boolean",
          default: "true",
          description:
            "Off, it observes nothing and `paused` stays `undefined`, as on an inactive `ShineText`.",
        },
        {
          name: "ref",
          type: "(node: T | null) => void",
          description: "Returned first. The callback ref for the element.",
        },
        {
          name: "paused",
          type: "true | undefined",
          description:
            "Returned second. `true` while the element is off screen or the tab is hidden.",
        },
      ],
    },
  ],
  accessibility: [
    '`ShineIcon`, `Spinner` and `Skeleton` are `aria-hidden`: the text next to them says what is happening. Give a group of skeletons one name, such as a wrapper with `role="status"` and an `aria-label`.',
    "`ShineText` is a plain `span`, so screen readers read its words. The shine is only a gradient on the text, and its faintest point is the muted text color.",
    "`SweepBar` is a `progressbar` named by `label`, with no `aria-valuenow`, so it is announced as indeterminate.",
    'With `prefers-reduced-motion`, or `data-motion="reduce"` on any ancestor, nothing moves: the shine becomes muted text, the icon loses its mask, the spinner and the skeletons stand still and the sweep becomes a static half bar.',
    "Off screen or with the tab hidden, every part sets `data-paused` and its animation stops, so a long log of steps does not keep animating out of view.",
  ],
}
