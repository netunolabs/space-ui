import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "live-follow",
      title: "Following content that arrives",
      description:
        "With `follow`, the box keeps the newest line in view while the work runs. Scroll up and it stops following, so the person can read; scroll back to the end and it follows again. Pass `follow` only while the row is live.",
    },
    {
      id: "load-on-open",
      title: "Loading the detail when the row opens",
      description:
        'The row asks for the detail only on its first open, through `onOpenChange`. `status="loading"` holds the place with a skeleton, and `error` shows the message with "Tentar de novo", which calls `onRetry`. The first request here fails on purpose.',
    },
  ],
  api: [
    {
      component: "DetailBox",
      description:
        "Goes inside the panel of an opened row and caps its height. Past the cap it scrolls, with a fade on each side that has more content.",
      props: [
        {
          name: "children",
          type: "ReactNode",
          description:
            "The detail, shown when `status` is `ready`: lines, a `DetailList`, or the rows of another agent.",
        },
        {
          name: "size",
          type: '"summary" | "detail" | "reasoning" | "delegation"',
          default: '"detail"',
          description: "The height cap, by what the box holds.",
          values: [
            {
              name: "summary",
              description:
                "240px, for the lines of a step summary or a list of items read.",
            },
            {
              name: "detail",
              description: "288px, for the detail of a single step.",
            },
            {
              name: "reasoning",
              description: "320px, for the text of the model's reasoning.",
            },
            {
              name: "delegation",
              description:
                "640px, for the work of another agent, which can have rows and an answer.",
            },
          ],
        },
        {
          name: "status",
          type: '"ready" | "loading" | "error"',
          default: '"ready"',
          description: "Whether the detail is there to show.",
          values: [
            {
              name: "ready",
              description: "Shows the `children` in the scroll area.",
            },
            {
              name: "loading",
              description:
                "Shows a three-bar skeleton in place of the content, after `loadingDelay`.",
            },
            {
              name: "error",
              description:
                'Shows `errorMessage` in red and, with `onRetry`, the "Tentar de novo" button.',
            },
          ],
        },
        {
          name: "follow",
          type: "boolean",
          default: "false",
          description:
            "Keeps the end in view as the content grows, while the person stays within 4px of it. What arrives in the same render that turns it off is still followed.",
        },
        {
          name: "nested",
          type: "boolean",
          default: "false",
          description:
            "Draws the 1px line of a nested detail itself, so the fades cover it too. Use it with `nested={false}` on the `WorkRow`.",
        },
        {
          name: "flatOnly",
          type: "boolean",
          default: "false",
          description:
            "For a box of rows: the cap holds only while none of them has a detail of its own. When one has, the box grows to fit, so a detail never scrolls inside another.",
        },
        {
          name: "label",
          type: "string",
          default: '"Detalhes"',
          description:
            'The name of the scroll area for screen readers when it scrolls, such as "Comentários lidos".',
        },
        {
          name: "loadingLabel",
          type: "string",
          default: '"Carregando"',
          description: "The name of the skeleton for screen readers.",
        },
        {
          name: "loadingDelay",
          type: "number",
          default: "150",
          description:
            "Milliseconds before the skeleton shows, so a quick load does not flash.",
        },
        {
          name: "errorMessage",
          type: "ReactNode",
          default: '"Não deu para carregar os detalhes."',
          description: "What went wrong, in the `error` status.",
        },
        {
          name: "retryLabel",
          type: "string",
          default: '"Tentar de novo"',
          description: "The text of the retry button.",
        },
        {
          name: "onRetry",
          type: "() => void",
          description:
            "Adds the retry button to the `error` status. Set `status` back to `loading` in it.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the outer `div`, which also takes the other `div` attributes.",
        },
      ],
    },
    {
      component: "DetailList",
      description:
        "Label and value pairs in a `dl`, such as the parameters of a query or the before and after of a change.",
      props: [
        {
          name: "items",
          type: "DetailItem[]",
          required: true,
          description: "The pairs, in order.",
        },
        {
          name: "size",
          type: '"default" | "small"',
          default: '"default"',
          description: "The size of the values.",
          values: [
            { name: "default", description: "13px values, in a detail." },
            {
              name: "small",
              description: "12px values, in a compact line like a receipt.",
            },
          ],
        },
        {
          name: "framed",
          type: "boolean",
          default: "true",
          description:
            "The border and the background. Pass `false` when the list is already inside a card.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the `dl`.",
        },
      ],
    },
    {
      component: "DetailItem",
      description: "The shape of each pair in `items`.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description: "The name, in the left column.",
        },
        {
          name: "value",
          type: "ReactNode",
          required: true,
          description: "The value, in the right column.",
        },
        {
          name: "mono",
          type: "boolean",
          description: "Sets the value in a monospaced font, for platform IDs.",
        },
      ],
    },
    {
      component: "DetailSkeleton",
      description:
        "The skeleton of the `loading` status, for a detail that loads outside a `DetailBox`.",
      props: [
        {
          name: "label",
          type: "string",
          default: '"Carregando"',
          description: "The name for screen readers.",
        },
        {
          name: "delay",
          type: "number",
          default: "150",
          description:
            "Milliseconds before it shows. It holds its space from the start.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the skeleton, which also takes the other `div` attributes.",
        },
      ],
    },
    {
      component: "DetailError",
      description:
        "The message and the retry button of the `error` status, for a detail that loads outside a `DetailBox`.",
      props: [
        {
          name: "message",
          type: "ReactNode",
          default: '"Não deu para carregar os detalhes."',
          description: "What went wrong.",
        },
        {
          name: "retryLabel",
          type: "string",
          default: '"Tentar de novo"',
          description: "The text of the button.",
        },
        {
          name: "onRetry",
          type: "() => void",
          description: "Adds the button.",
        },
        {
          name: "retryRef",
          type: "Ref<HTMLButtonElement>",
          description:
            "The button, for an app that moves the focus when the button goes away.",
        },
      ],
    },
    {
      component: "DetailFade",
      description:
        "The fade over the side of a scroll area that has more content, for your own scroll areas. Its parent needs `relative`.",
      props: [
        {
          name: "side",
          type: '"top" | "bottom" | "end"',
          required: true,
          description: "Which edge it covers.",
          values: [
            { name: "top", description: "The top edge, 24px tall." },
            { name: "bottom", description: "The bottom edge, 24px tall." },
            {
              name: "end",
              description:
                "The right edge, 24px wide, for a row that scrolls sideways.",
            },
          ],
        },
        {
          name: "shown",
          type: "boolean",
          required: true,
          description: "Whether there is more content on that side.",
        },
      ],
    },
  ],
  accessibility: [
    "When the content scrolls, the area becomes a `region` named by `label` and a Tab stop, so it can be scrolled with the keyboard. When it fits, it is neither.",
    "The fades are `aria-hidden` and let clicks through.",
    'The skeleton is a `status` named "Carregando", or by `loadingLabel`, and the screen shows no loading text.',
    "The error message is an `alert` and describes the retry button, so the person who Tabs to it hears why to try again.",
    "On retry, the focus moves to the box, so it is not lost when the button goes away.",
    "The fades and the skeleton fade in without motion when reduced motion is on.",
  ],
}
