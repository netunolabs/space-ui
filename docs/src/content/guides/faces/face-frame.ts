import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "own-glyph",
      title: "A glyph of your own",
      description:
        "`FaceGlyph` is the 100×100 SVG the flat patterns draw in. Paint the main shape with `currentColor` and a second tone with `var(--face-mid)`, and every look recolors it. Its child is a function of `id`: on `error` the glyph is drawn twice and split on the 40° line, so each copy gets its own ids for masks and clips.",
    },
    {
      id: "photo",
      title: "A photo or a logo",
      description:
        'Any element marked `data-slot="face-art"` fills the tile. Give an image `size-full` and `object-cover`, plus `overflow-hidden` and `rounded-[inherit]` so it stays inside the tile\'s corners, and `alt=""`: the name beside it already says who it is. The badge sits on top.',
    },
    {
      id: "ring",
      title: "Sizes and the badge ring",
      description:
        "The badge grows with `size` and hides at 16px or less. Its ring takes the page color by default; on a raised surface, set `--face-ring` to the surface color so the badge looks cut out of it.",
    },
  ],
  api: [
    {
      component: "FaceFrame",
      description:
        "The `span` every face sits in: the tile in the look's colors, the size, the state for the CSS and the badge. Every pattern renders one, and it holds a drawing of your own just as well.",
      props: [
        {
          name: "recipe",
          type: "FaceRecipe",
          required: true,
          description:
            'The saved face. The frame reads `color` (the hue, as `--face`), `look` and `seed` (as `--face-seed`, to stagger the motion), and puts `style` in `data-style`. With your own art, any recipe works, such as `rollFaceRecipe("masks", name)`.',
          values: [
            {
              name: "soft",
              description: "A tile tinted with the hue and a darker ink.",
            },
            {
              name: "color",
              description: "A tile in the full hue, with white ink.",
            },
            {
              name: "black",
              description:
                "A tile in the text color, with ink in the page color.",
            },
            {
              name: "painting",
              description:
                "The `painting` image under a dark veil, with white ink.",
            },
            {
              name: "tile",
              description: "The tinted tile of the 3D patterns.",
            },
            {
              name: "free",
              description:
                "No tile and square corners, for the 3D patterns. The ink and the second tone are the same as soft.",
            },
            {
              name: "square",
              description:
                "No tile, for the orbs and the planets, which fill a square with rounded corners themselves.",
            },
          ],
        },
        {
          name: "state",
          type: "FaceState",
          default: '"idle"',
          description:
            "What the agent is doing, in `data-state`. `idle`, `think`, `work` and `speak` are the drawing's to show; the frame marks the other four.",
          values: [
            {
              name: "wait",
              description:
                "An amber badge that pings: the agent needs the person.",
            },
            { name: "done", description: "A green badge." },
            {
              name: "error",
              description:
                "A red badge, and `FaceGlyph` splits the glyph in two.",
            },
            {
              name: "pause",
              description: "A grey wash, and the glyph fades.",
            },
          ],
        },
        {
          name: "size",
          type: "number",
          default: "32",
          description:
            "Width and height in pixels, also set as `--face-size`. At 16 or less the badge hides.",
        },
        {
          name: "painting",
          type: "string",
          description:
            'The image URL for the `"painting"` look, such as one from the app\'s gallery.',
        },
        {
          name: "still",
          type: "boolean",
          description:
            "One frame with no motion, for option buttons and long lists. The badge stops pinging too.",
        },
        {
          name: "label",
          type: "string",
          description:
            "Names the face for screen readers. Without it the face is decorative.",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            'The drawing. Mark its root `data-slot="face-art"` to fill the tile; `FaceGlyph` already is one.',
        },
      ],
    },
    {
      component: "FaceGlyph",
      description:
        'The 100×100 SVG of the flat patterns, marked `data-slot="face-art"` and hidden from screen readers.',
      attributes: false,
      props: [
        {
          name: "state",
          type: "FaceState",
          required: true,
          description:
            "The frame's state. On `error` the glyph is drawn twice, the halves pushed apart along the 40° line.",
        },
        {
          name: "scale",
          type: "number",
          default: "1",
          description:
            "Zooms the drawing around the center of the box, for a glyph that needs more room or less.",
        },
        {
          name: "children",
          type: "(id: string) => ReactNode",
          required: true,
          description:
            "Draws the glyph in the 100×100 box. Start every SVG id with `id`: each copy of a split glyph gets its own.",
        },
      ],
    },
    {
      component: "FaceStyleSheet",
      description:
        "The CSS of a pattern, which React hoists to the `head` once per `name`. It goes in the components layer, so the app's utilities still win.",
      attributes: false,
      props: [
        {
          name: "name",
          type: "string",
          required: true,
          description:
            "The key of the sheet, such as the pattern's style. Faces that share it share one sheet.",
        },
        {
          name: "css",
          type: "string",
          required: true,
          description:
            "The rules, scoped to `[data-slot=face][data-style=<style>]` and its `data-state`.",
        },
      ],
    },
    {
      component: "faceHueVar",
      description:
        "A function, not a component: `faceHueVar(hue)` returns `var(--<hue>)`, the color token a recipe's hue stands for.",
      props: [
        {
          name: "hue",
          type: "FaceHue",
          required: true,
          description: "One of the seven hues a recipe can take.",
        },
      ],
    },
    {
      component: "Frame variables",
      kind: "tokens",
      description:
        "The frame sets these on its `span` for the drawing inside to read. Only `--face-ring` is yours to set, on any parent.",
      props: [
        {
          name: "--face-ring",
          type: "[--face-ring:var(--surface-raised)]",
          description:
            "The color of the ring around the badge. It defaults to `--background`.",
        },
        {
          name: "--face",
          type: "bg-(--face)",
          description: "The recipe's hue.",
        },
        {
          name: "--face-tile",
          type: "bg-(--face-tile)",
          description: "The tile color of the look.",
        },
        {
          name: "--face-ink",
          type: "text-(--face-ink)",
          description:
            "The main color of the drawing, also the frame's text color, so `currentColor` reads it.",
        },
        {
          name: "--face-mid",
          type: "fill-(--face-mid)",
          description: "A second tone between the ink and the tile.",
        },
        {
          name: "--face-size",
          type: "text-[calc(var(--face-size)*0.36)]",
          description:
            "The size in pixels, for text and strokes that grow with the face.",
        },
        {
          name: "--face-seed",
          type: "[animation-delay:calc(var(--face-seed)*-1s)]",
          description:
            "A number from 0 to 8 from the recipe's seed, to stagger the motion of faces side by side.",
        },
      ],
    },
  ],
  accessibility: [
    "The face has `aria-hidden` by default: put the agent's name in text beside it. With `label`, it becomes an image with that name.",
    "The badge is only color: say the state in words too, such as a line under the name.",
    'The motion stops with reduced motion, the system setting or `data-motion="reduce"` on a parent, and with `still`.',
    'Give an image inside the frame `alt=""`: the name beside it, or the frame\'s `label`, already says who it is.',
  ],
}
