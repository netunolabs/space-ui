import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, within } from "storybook/test"

import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

import { sampleImages } from "../.storybook/samples"
import {
  FACE_STATES,
  FACE_STYLES,
  Face,
  type FaceRecipe,
  type FaceState,
  type FaceStyle,
  faceLooks,
  faceSamples,
  faceText,
  parseFaceRecipe,
} from "./face"
import { allFaceSamples } from "./face-recipe.samples"

const SIZES = [16, 20, 24, 32, 40, 64, 96] as const
const paintings = sampleImages.map((image) => image.src)
const samplesOf = (style: FaceStyle) =>
  allFaceSamples().filter((recipe) => recipe.style === style)
const firstOf = (style: FaceStyle) => samplesOf(style)[0] as FaceRecipe

const meta = {
  title: "Faces/Base/Face",
  component: Face,
  tags: ["autodocs"],
  args: { recipe: faceSamples("masks")[0], state: "idle", size: 64 },
  argTypes: {
    state: { control: "select", options: FACE_STATES },
    size: { control: "select", options: SIZES },
    recipe: { control: "object" },
  },
} satisfies Meta<typeof Face>

export default meta
type Story = StoryObj<typeof meta>

const facesIn = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>("[data-slot=face]"),
]

function Row({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="grid grid-cols-[6rem_1fr] items-center gap-3">
      <span className="text-sm font-medium">{label}</span>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  )
}

/* One component for every pattern: the recipe's `style` picks the drawing. */
export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    const [face] = facesIn(canvasElement)
    await expect(face).toHaveAttribute("data-style", "masks")
    await expect(face).toHaveAttribute("data-state", "idle")
    await expect(face).toHaveAttribute("aria-hidden", "true")
    await expect(face.getBoundingClientRect().width).toBe(64)
    await expect(face.querySelector("[data-slot=face-art]")).not.toBeNull()
  },
}

export const Gallery: Story = {
  name: "All samples",
  render: () => (
    <div className="grid gap-4">
      {FACE_STYLES.map((style) => (
        <Row key={style} label={faceText("style", style)}>
          {samplesOf(style).map((recipe) => (
            <Face key={recipe.seed} recipe={recipe} size={48} />
          ))}
        </Row>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(faces).toHaveLength(72)
    const styles = faces.map((face) => face.dataset.style)
    await expect(styles).toEqual(FACE_STYLES.flatMap((s) => Array(8).fill(s)))
    for (const face of faces)
      await expect(face.querySelector("[data-slot=face-art]")).not.toBeNull()
  },
}

function StateSwitcher() {
  const [state, setState] = React.useState<FaceState>("idle")
  return (
    <div className="grid justify-items-center gap-5">
      <SegmentedControl<FaceState>
        aria-label="State"
        value={state}
        onValueChange={(next) => next && setState(next)}
      >
        {FACE_STATES.map((option) => (
          <SegmentedControlItem key={option} value={option}>
            {faceText("state", option)}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <div className="flex flex-wrap justify-center gap-4">
        {FACE_STYLES.map((style) => (
          <Face key={style} recipe={firstOf(style)} state={state} size={64} />
        ))}
      </div>
    </div>
  )
}

/* Every pattern takes the same eight states. */
export const ChangingState: Story = {
  name: "Changing state",
  render: () => <StateSwitcher />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const faces = () => facesIn(canvasElement)
    await expect(faces().every((f) => f.dataset.state === "idle")).toBe(true)
    await userEvent.click(canvas.getByRole("radio", { name: "Thinking" }))
    await expect(faces().every((f) => f.dataset.state === "think")).toBe(true)
    await userEvent.click(canvas.getByRole("radio", { name: "Error" }))
    await expect(faces().every((f) => f.dataset.state === "error")).toBe(true)
    const badges = canvasElement.querySelectorAll("[data-slot=face-badge]")
    await expect(badges).toHaveLength(9)
  },
}

export const EveryState: Story = {
  name: "Every state",
  render: () => (
    <div className="grid gap-3">
      {FACE_STATES.map((state) => (
        <Row key={state} label={faceText("state", state)}>
          {FACE_STYLES.map((style) => (
            <Face key={style} recipe={firstOf(style)} state={state} size={40} />
          ))}
        </Row>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(faces).toHaveLength(72)
    await expect(faces[9]).toHaveAttribute("data-state", "think")
    await expect(faces[71]).toHaveAttribute("data-state", "pause")
  },
}

export const Looks: Story = {
  name: "Looks",
  render: () => (
    <div className="grid gap-3">
      {FACE_STYLES.map((style) => (
        <Row key={style} label={faceText("style", style)}>
          {faceLooks(style, paintings).map((look) => (
            <figure key={look} className="m-0 grid justify-items-center gap-1">
              <Face
                recipe={{ ...firstOf(style), look } as FaceRecipe}
                painting={paintings[2]}
                size={56}
              />
              <figcaption className="text-xs text-muted-foreground">
                {faceText("look", look)}
              </figcaption>
            </figure>
          ))}
        </Row>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const looks = facesIn(canvasElement).map((face) => face.dataset.look)
    await expect(looks.filter((look) => look === "painting")).toHaveLength(3)
    await expect(looks.filter((look) => look === "free")).toHaveLength(5)
    await expect(looks.filter((look) => look === "square")).toHaveLength(2)
  },
}

export const Sizes: Story = {
  name: "Sizes",
  render: () => (
    <div className="grid gap-3">
      {(["masks", "people", "worlds"] as const).map((style) => (
        <Row key={style} label={faceText("style", style)}>
          {SIZES.map((size) => (
            <Face key={size} recipe={firstOf(style)} state="done" size={size} />
          ))}
        </Row>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    const widths = faces.slice(0, 7).map((f) => f.getBoundingClientRect().width)
    await expect(widths).toEqual([...SIZES])
    await expect(faces[0].querySelector("[data-slot=face-badge]")).toBeNull()
    await expect(
      faces[1].querySelector("[data-slot=face-badge]"),
    ).not.toBeNull()
  },
}

/* One frame and no motion, for option buttons and long lists. */
export const Still: Story = {
  name: "Still",
  render: () => (
    <div className="flex flex-wrap gap-3">
      {FACE_STYLES.map((style) => (
        <Face
          key={style}
          recipe={firstOf(style)}
          state="work"
          size={48}
          still
        />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const face of facesIn(canvasElement)) {
      await expect(face).toHaveAttribute("data-still")
      const moving = face
        .getAnimations({ subtree: true })
        .filter((animation) => animation.playState === "running")
      await expect(moving).toHaveLength(0)
    }
  },
}

/* With `label` the face is an image with a name, for when no text sits beside it. */
export const Labeled: Story = {
  name: "With a label",
  args: { recipe: firstOf("visors"), label: "Paid media", state: "work" },
  play: async ({ canvasElement }) => {
    const face = within(canvasElement).getByRole("img", { name: "Paid media" })
    await expect(face).not.toHaveAttribute("aria-hidden")
    await expect(face).toHaveAttribute("data-style", "visors")
  },
}

function styleStory(style: FaceStyle): Story {
  return {
    name: faceText("style", style),
    render: () => (
      <div className="flex flex-wrap gap-3">
        {samplesOf(style).map((recipe) => (
          <Face key={recipe.seed} recipe={recipe} size={56} state="work" />
        ))}
      </div>
    ),
    play: async ({ canvasElement }) => {
      const faces = facesIn(canvasElement)
      await expect(faces).toHaveLength(8)
      for (const [index, face] of faces.entries()) {
        await expect(face).toHaveAttribute("data-style", style)
        await expect(face).toHaveAttribute("data-state", "work")
        await expect(face.querySelector("[data-slot=face-art]")).not.toBeNull()
        await expect(parseFaceRecipe(samplesOf(style)[index])).toBeDefined()
      }
    },
  }
}

export const Masks = styleStory("masks")
export const Runes = styleStory("runes")
export const Phases = styleStory("phases")
export const People = styleStory("people")
export const Orbs = styleStory("orbs")
export const Worlds = styleStory("worlds")
export const Visors = styleStory("visors")
export const Natives = styleStory("natives")
export const Planets = styleStory("planets")
