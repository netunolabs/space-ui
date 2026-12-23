import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, within } from "storybook/test"

import { FACE_STATES, type FaceRecipeOf, type FaceState } from "./face-recipe"
import { faceSamples } from "./face-recipe.samples"
import { OrbFace } from "./orb-face"

const samples = faceSamples("orbs")
const [first] = samples

const meta = {
  title: "Faces/Patterns/Orbs",
  component: OrbFace,
  tags: ["autodocs"],
  args: { recipe: first, size: 64 },
  argTypes: {
    state: { control: "select", options: FACE_STATES },
    size: { control: "select", options: [16, 20, 24, 32, 40, 64, 96] },
  },
} satisfies Meta<typeof OrbFace>

export default meta
type Story = StoryObj<typeof meta>

const facesIn = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>("[data-slot=face]"),
]

const blobsOf = (face: HTMLElement) => [
  ...face.querySelectorAll<HTMLElement>("[data-slot=face-orb-blob]"),
]

const orbOf = (face: HTMLElement) => {
  const orb = face.querySelector<HTMLElement>("[data-slot=face-orb]")
  if (!orb) throw new Error("The face has no orb.")
  return orb
}

const blurOf = (face: HTMLElement) =>
  Number.parseFloat(
    getComputedStyle(blobsOf(face)[0]).filter.replace("blur(", ""),
  )

const jobs = [
  "Content",
  "Ads",
  "Comments",
  "Reports",
  "Calendar",
  "Research",
  "Review",
  "Data",
]

const stateNames: Record<FaceState, string> = {
  idle: "Idle",
  think: "Thinking",
  work: "Working",
  speak: "Speaking",
  wait: "Waiting for you",
  done: "Done",
  error: "Error",
  pause: "Paused",
}

/* Decorative by default: the agent's name goes beside it. */
export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    const [face] = facesIn(canvasElement)
    await expect(face).toHaveAttribute("data-style", "orbs")
    await expect(face).toHaveAttribute("data-state", "idle")
    await expect(face).toHaveAttribute("data-look", "tile")
    await expect(face).toHaveAttribute("aria-hidden", "true")
    await expect(face).not.toHaveAttribute("role")
    await expect(face.getBoundingClientRect().width).toBe(64)
    await expect(blobsOf(face)).toHaveLength(4)
    await expect(
      getComputedStyle(face.querySelector("[data-slot=face-orb-turn]") ?? face)
        .animationName,
    ).toBe("face-orb-spin")
  },
}

function Labeled({
  recipe,
  text,
  state,
}: {
  recipe: FaceRecipeOf<"orbs">
  text: string
  state?: FaceState
}) {
  return (
    <figure className="grid w-24 gap-1.5 text-xs text-muted-foreground">
      <OrbFace recipe={recipe} state={state} size={96} />
      <figcaption className="truncate">{text}</figcaption>
    </figure>
  )
}

/* The eight samples: three palette colors each, placed by the seed. */
export const Gallery: Story = {
  name: "Samples",
  render: () => (
    <div className="grid w-fit grid-cols-4 gap-4">
      {samples.map((recipe, i) => (
        <Labeled key={jobs[i]} recipe={recipe} text={jobs[i]} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(faces).toHaveLength(8)
    const lefts = faces.map((face) => blobsOf(face)[1].style.left)
    await expect(new Set(lefts).size).toBeGreaterThan(4)
  },
}

/* The pace and the glow tell the state; wait, done and error also get the badge. */
export const States: Story = {
  name: "Every state",
  render: () => (
    <div className="grid w-fit grid-cols-4 gap-4">
      {FACE_STATES.map((state) => (
        <Labeled
          key={state}
          recipe={first}
          state={state}
          text={stateNames[state]}
        />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(faces.map((face) => face.dataset.state)).toEqual([
      ...FACE_STATES,
    ])
    const badges = canvasElement.querySelectorAll("[data-slot=face-badge]")
    await expect(badges).toHaveLength(3)
    const turn = faces[7].querySelector("[data-slot=face-orb-turn]") ?? faces[7]
    await expect(getComputedStyle(turn).animationPlayState).toBe("paused")
    await expect(getComputedStyle(orbOf(faces[1])).animationName).toBe(
      "face-orb-breath",
    )
    await expect(getComputedStyle(orbOf(faces[3])).animationName).toBe(
      "face-orb-speak",
    )
    const work = faces[2].querySelector("[data-slot=face-orb-turn]") ?? faces[2]
    await expect(getComputedStyle(work).animationDuration).toBe("13s")
    const [spin] = work.getAnimations()
    await spin?.ready
    await expect(spin?.playbackRate).toBeCloseTo(1 / 0.16)
  },
}

function StatePicker() {
  const [state, setState] = React.useState<FaceState>("idle")
  return (
    <div className="grid justify-items-center gap-4">
      <OrbFace recipe={samples[2]} state={state} size={96} />
      <fieldset className="flex flex-wrap justify-center gap-1 text-sm">
        <legend className="sr-only">State</legend>
        {FACE_STATES.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === state}
            onClick={() => setState(option)}
            className="rounded-md px-2 py-1 aria-pressed:bg-muted aria-pressed:font-medium"
          >
            {stateNames[option]}
          </button>
        ))}
      </fieldset>
    </div>
  )
}

export const ChangingState: Story = {
  name: "Changing state",
  render: () => <StatePicker />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const [face] = facesIn(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Thinking" }))
    await expect(face).toHaveAttribute("data-state", "think")
    await expect(getComputedStyle(orbOf(face)).animationName).toBe(
      "face-orb-breath",
    )
    await userEvent.click(canvas.getByRole("button", { name: "Done" }))
    await expect(face).toHaveAttribute("data-state", "done")
    await expect(
      canvasElement.querySelector("[data-slot=face-badge]"),
    ).toBeInTheDocument()
  },
}

/* `tile` sits the orb on a tinted tile, `free` lets it fill the box, and `square` fills a rounded square. */
export const Looks: Story = {
  name: "Looks",
  render: () => (
    <div className="grid w-fit grid-cols-3 gap-4">
      {samples
        .slice(0, 4)
        .flatMap((recipe, i) =>
          (["tile", "free", "square"] as const).map((look) => (
            <Labeled
              key={`${jobs[i]}-${look}`}
              recipe={{ ...recipe, look }}
              text={`${jobs[i]}, ${look}`}
            />
          )),
        )}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [tile, free, square] = facesIn(canvasElement)
    await expect(tile).toHaveAttribute("data-look", "tile")
    await expect(free).toHaveAttribute("data-look", "free")
    await expect(getComputedStyle(free).backgroundColor).toBe(
      "rgba(0, 0, 0, 0)",
    )
    await expect(orbOf(free).getBoundingClientRect().width).toBeGreaterThan(
      orbOf(tile).getBoundingClientRect().width,
    )
    await expect(square).toHaveAttribute("data-look", "square")
    await expect(orbOf(square).getBoundingClientRect().width).toBe(96)
    await expect(getComputedStyle(orbOf(square)).borderRadius).toBe("22.4%")
  },
}

const sizes = [16, 20, 24, 32, 40, 64, 96] as const

/* At 16px the blobs blur less, so the three colors still read; the badge hides there. */
export const Sizes: Story = {
  name: "Sizes",
  render: () => (
    <div className="flex items-end gap-4">
      {sizes.map((size) => (
        <div
          key={size}
          className="grid justify-items-center gap-1 text-xs text-muted-foreground"
        >
          <OrbFace recipe={samples[1]} size={size} state="wait" />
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
    const [tiny, , small] = faces
    await expect(blurOf(tiny)).toBeCloseTo(16 * 0.04, 1)
    await expect(blurOf(small)).toBeCloseTo(24 * 0.07, 1)
    await expect(tiny.querySelector("[data-slot=face-badge]")).toBeNull()
    await expect(
      small.querySelector("[data-slot=face-badge]"),
    ).toBeInTheDocument()
  },
}

/* One frame, no motion: for option buttons and long lists. */
export const Still: Story = {
  name: "Still",
  render: () => (
    <div className="flex gap-3">
      {samples.map((recipe, i) => (
        <OrbFace key={jobs[i]} recipe={recipe} size={40} state="work" still />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const face of facesIn(canvasElement)) {
      await expect(face).toHaveAttribute("data-still")
      const turn = face.querySelector("[data-slot=face-orb-turn]") ?? face
      await expect(getComputedStyle(turn).animationName).toBe("none")
    }
  },
}

/* With `label`, the face is an image with a name, for when no text sits beside it. */
export const WithLabel: Story = {
  name: "With a label",
  args: { label: "Paid media" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const face = canvas.getByRole("img", { name: "Paid media" })
    await expect(face).toHaveAttribute("data-slot", "face")
    await expect(face).not.toHaveAttribute("aria-hidden")
  },
}

const rows: { job: string; note: string; state: FaceState }[] = [
  { job: "Ads", note: "waiting for you", state: "wait" },
  { job: "Comments", note: "working", state: "work" },
  { job: "Reports", note: "", state: "idle" },
  { job: "Calendar", note: "done", state: "done" },
  { job: "Research", note: "paused", state: "pause" },
]

/* At 16px in a sidebar, with the state in words beside the name. */
export const InList: Story = {
  name: "In a list",
  render: () => (
    <ul className="grid w-72 gap-0.5 text-sm">
      {rows.map((row, i) => (
        <li
          key={row.job}
          className="flex h-8 items-center gap-2.5 rounded-lg px-2.5"
        >
          <OrbFace recipe={samples[i + 1]} size={16} state={row.state} />
          <span className="flex-1 font-medium">{row.job}</span>
          <span className="text-xs text-muted-foreground">{row.note}</span>
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const widths = facesIn(canvasElement).map(
      (face) => face.getBoundingClientRect().width,
    )
    await expect(widths).toEqual([16, 16, 16, 16, 16])
  },
}
