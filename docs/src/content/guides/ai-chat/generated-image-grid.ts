import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "arriving",
      title: "Images arriving one at a time",
      description:
        '`status="generating"` shows the header with "2 of 4 ready", and each image follows its own `state` and `progress`. When all of them settle, a screen reader hears "4 images ready".',
    },
    {
      id: "fix-one",
      title: "Redo, upscale or retry one image",
      description:
        "Your app answers `onRedo`, `onUpscale` and `onRetry` by moving that image to `redoing`, `upscaling` or `generating`, then back to `ready`. A redo adds a take to `versions`, which the viewer switches with ‹ 1/2 ›.",
    },
    {
      id: "out-of-credits",
      title: "Out of credits",
      description:
        '`status="no-credits"` explains the `reason` and offers "Generate 2 images" from `affordable`, plus "View plans". After that button, focus goes to the first tile.',
    },
  ],
  api: [
    {
      component: "GeneratedImages",
      description:
        "The block of one image request: a header while it works, a grid of 2 columns, or 4 when the column is 640px or wider, and a footer to use the chosen ones. A click or Enter opens the viewer with the same actions.",
      props: [
        {
          name: "images",
          type: "GeneratedImage[]",
          required: true,
          description:
            "The images, in order. Each tile is numbered and follows its own `state`.",
        },
        {
          name: "status",
          type: '"queued" | "generating" | "ready" | "blocked" | "no-credits"',
          default: '"ready"',
          description: "Where the request is.",
          values: [
            {
              name: "queued",
              description:
                'Only the header, "Queued: 4 images · 4:5", with `queueAhead` and "Cancel" for `onCancel`.',
            },
            {
              name: "generating",
              description:
                'The header "Generating 4 images · 4:5", with how many are ready, over the grid.',
            },
            {
              name: "ready",
              description:
                "The prompt line, the grid and the footer with the use button and the credits.",
            },
            {
              name: "blocked",
              description:
                'The policy refused it: "Didn\'t generate 4 images", the `reason` and "Edit request" for `onEditPrompt`.',
            },
            {
              name: "no-credits",
              description:
                '"Not enough image credits", the `reason`, "Generate N images" with `affordable` and "View plans".',
            },
          ],
        },
        {
          name: "ratio",
          type: "string",
          default: '"4:5"',
          description:
            "The tiles' ratio, written as `4:5`, which also shows in the header and the prompt line.",
        },
        {
          name: "prompt",
          type: "string",
          description:
            'The request, in the prompt line of a ready block: "Generated with: … · 4:5 · 4 images".',
        },
        {
          name: "count",
          type: "number",
          description:
            "How many images the request has, when the list holds fewer. It is the total in the header and in each tile's name.",
        },
        {
          name: "queueAhead",
          type: "number",
          description: 'While `queued`: "1 request ahead".',
        },
        {
          name: "reason",
          type: "ReactNode",
          description:
            "Why it is `blocked` or `no-credits`, in plain text, under the header.",
        },
        {
          name: "credits",
          type: "{ used: number; left: number }",
          description:
            'The footer\'s "Used 4 credits · 36 left". With a failed image, it adds that the failed one does not count.',
        },
        {
          name: "affordable",
          type: "number",
          description:
            'While `no-credits`, how many images the credits left can pay. Above 0, it adds "Generate N images".',
        },
        {
          name: "defaultSelected",
          type: "string[]",
          description:
            "The ids selected at first, when you do not control them.",
        },
        {
          name: "selected",
          type: "string[]",
          description:
            "The selected ids, controlled. An image that is not ready yet is left out. Pair it with `onSelectedChange`.",
        },
        {
          name: "onSelectedChange",
          type: "(ids: string[]) => void",
          description:
            "Called on each select or unselect, in the grid or the viewer.",
        },
        {
          name: "actions",
          type: '"auto" | "overlay" | "below"',
          default: '"auto"',
          description: "Where each tile's action buttons go.",
          values: [
            {
              name: "auto",
              description:
                "Over the image with a mouse, below the tile on a touch screen.",
            },
            {
              name: "overlay",
              description: "Over the image, shown on hover or focus.",
            },
            {
              name: "below",
              description: "Below each tile, always in view.",
            },
          ],
        },
        {
          name: "onUse",
          type: "(ids: string[]) => void",
          description:
            'Adds the footer button, named after the choice: "Use 1 in the post" or "Use 2 in the carousel". It is disabled while nothing is selected.',
        },
        {
          name: "onRedo",
          type: "(id: string) => void",
          description:
            '"Redo", on the tile and in the viewer. Set the image to `redoing`, then add the new take to `versions`.',
        },
        {
          name: "onVariations",
          type: "(id: string) => void",
          description: '"Variations", on the tile and in the viewer.',
        },
        {
          name: "onUpscale",
          type: "(id: string) => void",
          description:
            '"Upscale 2x", on the tile and in the viewer. Set the image to `upscaling`, then fill `upscaled`.',
        },
        {
          name: "onDownload",
          type: "(id: string) => void",
          description: '"Download", on the tile and in the viewer.',
        },
        {
          name: "onRetry",
          type: "(id: string) => void",
          description: '"Try again", on a failed tile.',
        },
        {
          name: "onVersionChange",
          type: "(id: string, version: number) => void",
          description:
            "Called when the viewer's ‹ 1/2 › switcher picks another take, counting from 0.",
        },
        {
          name: "onAltChange",
          type: "(id: string, alt: string, version?: number) => void",
          description:
            'Adds "Edit alt text" to the viewer. On an image with `versions`, `version` says which take the text belongs to.',
        },
        {
          name: "onEditPrompt",
          type: "() => void",
          description:
            '"Edit request", in the prompt line and while `blocked`.',
        },
        {
          name: "onCancel",
          type: "() => void",
          description: '"Cancel", while `queued`.',
        },
        {
          name: "onGenerateAffordable",
          type: "() => void",
          description:
            '"Generate N images", while `no-credits` with `affordable` above 0.',
        },
        {
          name: "onSeePlans",
          type: "() => void",
          description: '"View plans", while `no-credits`.',
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the block, which has `my-3` in the reply.",
        },
      ],
    },
    {
      component: "GeneratedImage",
      description: "The shape of each item in `images`.",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description:
            "Identifies the image in the selection and the handlers.",
        },
        {
          name: "alt",
          type: "string",
          required: true,
          description: "Describes the image in the tile and in the viewer.",
        },
        {
          name: "src",
          type: "string",
          description: "The image, once it exists.",
        },
        {
          name: "state",
          type: '"ready" | "queued" | "generating" | "redoing" | "upscaling" | "failed"',
          default: '"ready"',
          description: "Where this image is, joined to the tile's name.",
          values: [
            {
              name: "ready",
              description: "Opens, can be selected and has its actions.",
            },
            {
              name: "queued",
              description: '"Queued" over a shimmer.',
            },
            {
              name: "generating",
              description:
                '"Generating" over a shimmer, with the `progress` bar.',
            },
            {
              name: "redoing",
              description: '"Redoing" over a shimmer that covers the old take.',
            },
            {
              name: "upscaling",
              description:
                '"Upscaling 2x" over the image, which still opens and can be selected in the viewer.',
            },
            {
              name: "failed",
              description:
                '"Couldn\'t generate", with "Try again" for `onRetry`.',
            },
          ],
        },
        {
          name: "progress",
          type: "number",
          description:
            "From 0 to 100, the thin bar at the bottom of a busy tile.",
        },
        {
          name: "versions",
          type: "{ src: string; alt?: string }[]",
          description:
            "Every take after a redo, oldest first. The tile shows the last one until the person picks another in the viewer's switcher.",
        },
        {
          name: "upscaled",
          type: "string",
          description:
            'The size after upscaling, such as `2160×2700`, shown as a "2x · 2160×2700" badge.',
        },
      ],
    },
  ],
  accessibility: [
    'Each tile is a group named "Image 2 of 4" plus its state, such as ", selected" or ", generating". A ready tile is described by "Space selects, Enter enlarges."',
    "Only one tile is in the Tab order. The arrow keys move across the grid by row and column, Space selects and Enter opens the viewer; the tile's buttons follow in the Tab order.",
    'The buttons carry the image number in their names, such as "Select image 2", a toggle with `aria-pressed`, and "Redo image 2", with a short tooltip.',
    'When everything settles, a live region says "4 images ready", or "3 images ready, 1 failed".',
    'If "Redo", "Upscale 2x" or "Try again" leaves because the image changed state, focus stays on its tile. After "Generate N images", focus moves to the first tile.',
    'The viewer is a dialog named "Generated images", with "Select", the actions and the version switcher, which announces "Version 2 of 3".',
    "With reduced motion, the shimmer stops, and the progress bar and the action bar change without transitions.",
  ],
}
