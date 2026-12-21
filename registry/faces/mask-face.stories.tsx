import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, within } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import {
  FACE_LOOKS,
  FACE_PARTS,
  FACE_STATES,
  type FaceRecipeOf,
  type FaceState,
  faceLabel,
} from "./face-recipe"
import { faceSamples } from "./face-recipe.samples"
import { MaskFace } from "./mask-face"

const samples = faceSamples("masks")
const [first] = samples

const meta = {
  title: "Faces/Patterns/Masks",
  component: MaskFace,
  tags: ["autodocs"],
  args: { recipe: first, state: "idle", size: 32 },
  argTypes: {
    state: { control: "select", options: [...FACE_STATES] },
    size: { control: "select", options: [16, 20, 24, 32, 40, 64, 96] },
  },
} satisfies Meta<typeof MaskFace>

export default meta
type Story = StoryObj<typeof meta>

const facesIn = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>("[data-slot=face]"),
]

const shapeOf = (face: HTMLElement) =>
  face.querySelector("[data-slot=face-glyph] path[fill=currentColor]")

const STATE_TEXT: Record<FaceState, string> = {
  idle: "Idle",
  think: "Thinking",
  work: "Working",
  speak: "Speaking",
  wait: "Waiting for you",
  done: "Done",
  error: "Error",
  pause: "Paused",
}

/* Decorative by default: the agent's name goes in text beside the face. */
export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    const [face] = facesIn(canvasElement)
    await expect(face).toHaveAttribute("data-style", "masks")
    await expect(face).toHaveAttribute("data-state", "idle")
    await expect(face).toHaveAttribute("aria-hidden", "true")
    await expect(face).not.toHaveAttribute("role")
    await expect(face.getBoundingClientRect().width).toBe(32)
    const eyes = face.querySelectorAll("mask [data-slot=face-eye]")
    await expect(eyes).toHaveLength(2)
  },
}

/* The eight sample faces: one per shape, with the facets and eyes mixed. */
export const Samples: Story = {
  name: "Samples",
  render: () => (
    <div className="grid grid-cols-4 gap-x-4 gap-y-5 sm:grid-cols-8">
      {samples.map((recipe) => (
        <figure key={recipe.shape} className="grid gap-2 text-sm">
          <MaskFace recipe={recipe} size={88} />
          <figcaption>{faceLabel(recipe.shape)}</figcaption>
        </figure>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(faces).toHaveLength(8)
    const shapes = faces.map((face) => shapeOf(face)?.getAttribute("d"))
    await expect(new Set(shapes).size).toBe(8)
  },
}

/* Only the eyes move. Waiting, done and error add the badge in the corner; pause fades the face. */
export const States: Story = {
  name: "Every state",
  render: () => (
    <div className="grid grid-cols-4 gap-x-4 gap-y-5 sm:grid-cols-8">
      {FACE_STATES.map((state) => (
        <figure key={state} className="grid gap-2 text-xs">
          <MaskFace recipe={first} state={state} size={64} />
          <figcaption className="text-muted-foreground">
            {STATE_TEXT[state]}
          </figcaption>
        </figure>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(faces.map((face) => face.dataset.state)).toEqual([
      ...FACE_STATES,
    ])
    const badges = faces.filter((face) =>
      face.querySelector("[data-slot=face-badge]"),
    )
    await expect(badges.map((face) => face.dataset.state)).toEqual([
      "wait",
      "done",
      "error",
    ])
    const error = faces[FACE_STATES.indexOf("error")]
    await expect(error.querySelectorAll("mask[id]")).toHaveLength(4)
  },
}

const lookOf = (
  recipe: FaceRecipeOf<"masks">,
  look: FaceRecipeOf<"masks">["look"],
) => ({ ...recipe, look })

/* Soft, color and black follow the theme; painting sits on an image from the app's gallery. */
export const Looks: Story = {
  name: "Every look",
  render: () => (
    <div className="grid gap-4">
      {FACE_LOOKS.masks.map((look) => (
        <div key={look} className="flex items-center gap-3">
          <span className="w-16 text-sm text-muted-foreground">
            {faceLabel(look)}
          </span>
          {samples.map((recipe, i) => (
            <MaskFace
              key={recipe.shape}
              recipe={lookOf(recipe, look)}
              painting={sampleImages[i % sampleImages.length].src}
              size={56}
            />
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(faces).toHaveLength(32)
    const tiles = FACE_LOOKS.masks.map(
      (_, row) => getComputedStyle(faces[row * 8]).backgroundColor,
    )
    await expect(new Set(tiles).size).toBe(4)
    const painted = faces[24]
    await expect(painted).toHaveAttribute("data-look", "painting")
    await expect(getComputedStyle(painted).backgroundImage).toContain("url(")
  },
}

const partRows = [
  ["shape", FACE_PARTS.masks.shape],
  ["facet", FACE_PARTS.masks.facet],
  ["eyes", FACE_PARTS.masks.eyes],
] as const

/* Every value of each part, on the first sample. */
export const Parts: Story = {
  name: "Every part",
  render: () => (
    <div className="grid gap-5">
      {partRows.map(([part, values]) => (
        <section key={part} className="grid gap-2">
          <h3 className="text-sm font-medium">{faceLabel(part)}</h3>
          <div className="flex flex-wrap gap-3">
            {values.map((value) => (
              <figure key={value} className="grid w-16 gap-1 text-xs">
                <MaskFace recipe={{ ...first, [part]: value }} size={48} />
                <figcaption className="text-muted-foreground">
                  {faceLabel(value)}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(faces).toHaveLength(8 + 6 + 7)
    const facetless = faces[8]
    await expect(
      facetless.querySelector("[data-slot=face-facet]"),
    ).not.toBeInTheDocument()
    await expect(
      faces[9].querySelector("[data-slot=face-facet]"),
    ).toBeInTheDocument()
  },
}

const sizes = [16, 20, 24, 32, 40, 64, 96] as const

/* At 16px the badge hides, so the state must also be said in text. */
export const Sizes: Story = {
  name: "Sizes",
  render: () => (
    <div className="flex items-end gap-4">
      {sizes.map((size) => (
        <div
          key={size}
          className="grid justify-items-center gap-1 text-xs text-muted-foreground"
        >
          <MaskFace recipe={samples[1]} state="wait" size={size} />
          {size}px
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(
      faces.map((face) => face.getBoundingClientRect().width),
    ).toEqual([...sizes])
    const badged = faces.map((face) =>
      Boolean(face.querySelector("[data-slot=face-badge]")),
    )
    await expect(badged).toEqual([false, true, true, true, true, true, true])
  },
}

/* Masks have no separate small drawing: the shape and the eyes are already bold enough at 16px. */
export const Small: Story = {
  name: "Small sizes",
  render: () => (
    <div className="flex items-end gap-3">
      {samples
        .slice(0, 4)
        .flatMap((recipe) =>
          [16, 20, 24].map((size) => (
            <MaskFace
              key={`${recipe.shape}-${size}`}
              recipe={recipe}
              size={size}
            />
          )),
        )}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    const [at16, at20, at24] = faces.map((face) => face.innerHTML)
    const drawing = (html: string) =>
      html.replace(/id="[^"]*"|url\(#[^)]*\)/g, "")
    await expect(drawing(at16)).toBe(drawing(at24))
    await expect(drawing(at20)).toBe(drawing(at24))
  },
}

/* One frame and no motion, for option buttons and long lists. */
export const Still: Story = {
  name: "Still",
  render: () => (
    <div className="flex items-center gap-4 text-sm">
      <MaskFace recipe={samples[2]} state="think" size={64} />
      <MaskFace recipe={samples[2]} state="think" size={64} still />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [moving, still] = facesIn(canvasElement)
    const eyes = (face: HTMLElement) => {
      const group = face.querySelector<SVGElement>("[data-slot=face-eyes]")
      return group ? getComputedStyle(group).animationName : ""
    }
    await expect(still).toHaveAttribute("data-still")
    await expect(eyes(moving)).toBe("mask-face-look")
    await expect(eyes(still)).toBe("none")
  },
}

function StateSwitcher() {
  const [state, setState] = React.useState<FaceState>("idle")
  return (
    <div className="grid justify-items-center gap-4">
      <MaskFace
        recipe={samples[3]}
        state={state}
        size={96}
        label="Copy editor"
      />
      <fieldset className="flex flex-wrap gap-1">
        <legend className="sr-only">State</legend>
        {FACE_STATES.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === state}
            onClick={() => setState(option)}
            className="rounded-md px-2.5 py-1 text-sm aria-pressed:bg-foreground aria-pressed:text-background"
          >
            {STATE_TEXT[option]}
          </button>
        ))}
      </fieldset>
    </div>
  )
}

/* With `label` the face becomes an image with a name, for when no text sits beside it. */
export const ChangingState: Story = {
  name: "Changing state",
  render: () => <StateSwitcher />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const face = canvas.getByRole("img", { name: "Copy editor" })
    await expect(face).toHaveAttribute("data-slot", "face")
    await expect(face).not.toHaveAttribute("aria-hidden")
    await userEvent.click(canvas.getByRole("button", { name: "Working" }))
    await expect(face).toHaveAttribute("data-state", "work")
    await userEvent.click(canvas.getByRole("button", { name: "Error" }))
    await expect(face).toHaveAttribute("data-state", "error")
    await expect(face.querySelector("[data-slot=face-badge]")).toBeVisible()
  },
}
