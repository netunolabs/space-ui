import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, spyOn, userEvent, waitFor, within } from "storybook/test"

import {
  FACE_PARTS,
  FACE_STATES,
  type FaceRecipeOf,
  type FaceState,
  faceLabel,
} from "./face-recipe"
import { faceSamples } from "./face-recipe.samples"
import { VisorFace } from "./visor-face"

const samples = faceSamples("visors")
const [first] = samples

const meta = {
  title: "Faces/Patterns/Visors",
  component: VisorFace,
  tags: ["autodocs"],
  args: { recipe: first, size: 64 },
  argTypes: {
    state: { control: "select", options: FACE_STATES },
    size: { control: "select", options: [16, 20, 24, 32, 40, 64, 96] },
  },
} satisfies Meta<typeof VisorFace>

export default meta
type Story = StoryObj<typeof meta>

const facesIn = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>("[data-slot=face]"),
]

const artOf = (face: HTMLElement) => {
  const art = face.querySelector("canvas")
  if (!art) throw new Error("The face has no canvas.")
  return art
}

/* Reads the face's own 2D canvas: how many pixels are drawn and how much eye light they hold, an edge pixel counting in part. */
function paintOf(face: HTMLElement) {
  const art = artOf(face)
  const context = art.getContext("2d")
  if (!context || art.width === 0) return { drawn: 0, light: 0, sum: 0 }
  const { data } = context.getImageData(0, 0, art.width, art.height)
  let drawn = 0
  let light = 0
  let sum = 0
  for (let i = 0; i < data.length; i += 4) {
    sum += data[i] + data[i + 1] * 3 + data[i + 2] * 7 + data[i + 3] * 11
    if (data[i + 3] < 250) continue
    drawn++
    light += Math.max(0, data[i] + data[i + 1] + data[i + 2] - 310) / 455
  }
  return { drawn, light, sum }
}

const drawn = (faces: HTMLElement[]) =>
  waitFor(async () => {
    for (const face of faces)
      await expect(paintOf(face).drawn).toBeGreaterThan(0)
  })

const nextFrames = async (count: number) => {
  for (let i = 0; i < count; i++)
    await new Promise((resolve) => requestAnimationFrame(resolve))
}

const names = [
  "Explorer",
  "Diver",
  "Cube",
  "Slit",
  "Capsule",
  "Wide",
  "Bubble",
  "Pilot",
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

/* Decorative by default: the agent's name goes beside it. WebGL2 draws it into its own canvas. */
export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    const [face] = facesIn(canvasElement)
    await expect(face).toHaveAttribute("data-style", "visors")
    await expect(face).toHaveAttribute("data-state", "idle")
    await expect(face).toHaveAttribute("data-look", "tile")
    await expect(face).toHaveAttribute("aria-hidden", "true")
    await expect(face).not.toHaveAttribute("role")
    await expect(face).not.toHaveAttribute("data-webgl")
    await expect(face.getBoundingClientRect().width).toBe(64)
    await expect(artOf(face)).toHaveAttribute("data-slot", "face-art")
    await drawn([face])
    await expect(paintOf(face).light).toBeGreaterThan(0)
    const before = paintOf(face).sum
    await waitFor(() => expect(paintOf(face).sum).not.toBe(before))
  },
}

function Labeled({
  recipe,
  text,
  state,
  size = 96,
}: {
  recipe: FaceRecipeOf<"visors">
  text: string
  state?: FaceState
  size?: number
}) {
  return (
    <figure
      className="grid gap-1.5 text-xs text-muted-foreground"
      style={{ width: size }}
    >
      <VisorFace recipe={recipe} state={state} size={size} />
      <figcaption className="truncate">{text}</figcaption>
    </figure>
  )
}

/* The eight samples: the helmet, the visor and the eyes vary, each in one color. */
export const Gallery: Story = {
  name: "Samples",
  render: () => (
    <div className="grid w-fit grid-cols-4 gap-4">
      {samples.map((recipe, i) => (
        <Labeled key={names[i]} recipe={recipe} text={names[i]} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(faces).toHaveLength(8)
    await drawn(faces)
  },
}

/* Each state moves the head and the eyes on the glass; the 3D faces show it in the drawing, so wait, done and error get no badge. */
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
    await drawn(faces)
    for (const badge of canvasElement.querySelectorAll(
      "[data-slot=face-badge]",
    ))
      await expect(getComputedStyle(badge).display).toBe("none")
    await expect(getComputedStyle(faces[7]).filter).toBe("none")
  },
}

const partRows = [
  {
    part: "helmet",
    recipes: FACE_PARTS.visors.helmet.map((helmet) => ({ ...first, helmet })),
  },
  {
    part: "visor",
    recipes: FACE_PARTS.visors.visor.map((visor) => ({ ...samples[1], visor })),
  },
  {
    part: "eyes",
    recipes: FACE_PARTS.visors.eyes.map((eyes) => ({ ...samples[5], eyes })),
  },
] as const

/* Every helmet, visor and pair of eyes, one row each, so a creator can show them as options. */
export const Parts: Story = {
  name: "Every part",
  render: () => (
    <div className="grid gap-4">
      {partRows.map(({ part, recipes }) => (
        <div key={part} className="flex flex-wrap gap-3">
          {recipes.map((recipe) => (
            <Labeled
              key={recipe[part]}
              recipe={recipe}
              size={64}
              text={faceLabel(recipe[part])}
            />
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(faces).toHaveLength(5 + 5 + 8)
    await drawn(faces)
  },
}

function StatePicker() {
  const [state, setState] = React.useState<FaceState>("idle")
  return (
    <div className="grid justify-items-center gap-4">
      <VisorFace recipe={samples[4]} state={state} size={96} />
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

/* The pose eases from one state to the next: the eyes turn red on error and close on pause. */
export const ChangingState: Story = {
  name: "Changing state",
  render: () => <StatePicker />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const [face] = facesIn(canvasElement)
    await drawn([face])
    const before = paintOf(face).sum
    await userEvent.click(canvas.getByRole("button", { name: "Error" }))
    await expect(face).toHaveAttribute("data-state", "error")
    await waitFor(() => expect(paintOf(face).sum).not.toBe(before))
    await userEvent.click(canvas.getByRole("button", { name: "Done" }))
    await expect(face).toHaveAttribute("data-state", "done")
  },
}

/* `tile` sits the helmet on a tinted tile that the frame paints; `free` drops the tile and draws the helmet a little smaller. */
export const Looks: Story = {
  name: "Both looks",
  render: () => (
    <div className="grid w-fit grid-cols-4 gap-4">
      {[samples[0], samples[2], samples[4], samples[6]].flatMap((recipe) =>
        (["tile", "free"] as const).map((look) => (
          <Labeled
            key={`${recipe.seed}-${look}`}
            recipe={{ ...recipe, look }}
            text={`${names[samples.indexOf(recipe)]}, ${look}`}
          />
        )),
      )}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [tile, free] = facesIn(canvasElement)
    await expect(tile).toHaveAttribute("data-look", "tile")
    await expect(free).toHaveAttribute("data-look", "free")
    await expect(getComputedStyle(free).backgroundColor).toBe(
      "rgba(0, 0, 0, 0)",
    )
    await expect(getComputedStyle(tile).backgroundColor).not.toBe(
      "rgba(0, 0, 0, 0)",
    )
    await expect(getComputedStyle(artOf(tile)).borderRadius).toBe("22.4%")
    await drawn([tile, free])
  },
}

const sizes = [16, 20, 24, 32, 40, 64, 96] as const

/* At 40px or less the eyes grow and spread, so they still read in a list; the canvas always has one pixel per screen pixel. */
export const Sizes: Story = {
  name: "Sizes",
  render: () => (
    <div className="flex items-end gap-4">
      {sizes.map((size) => (
        <div
          key={size}
          className="grid justify-items-center gap-1 text-xs text-muted-foreground"
        >
          <VisorFace recipe={first} size={size} still />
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
    await drawn(faces)
    const scale = Math.min(window.devicePixelRatio, 2)
    await expect(faces.map((face) => artOf(face).width)).toEqual(
      sizes.map((size) => Math.round(size * scale)),
    )
    const eyes = (face: HTMLElement) => {
      const { light, drawn: all } = paintOf(face)
      return light / all
    }
    await expect(eyes(faces[2]) / eyes(faces[6])).toBeGreaterThan(1.35)
    await expect(eyes(faces[4]) / eyes(faces[6])).toBeGreaterThan(1.35)
    await expect(eyes(faces[5]) / eyes(faces[6])).toBeLessThan(1.25)
  },
}

const settled = async (faces: HTMLElement[]) => {
  await drawn(faces)
  const before = faces.map((face) => paintOf(face).sum)
  await nextFrames(20)
  await expect(faces.map((face) => paintOf(face).sum)).toEqual(before)
}

/* One frame, no motion: for option buttons and long lists. */
export const Still: Story = {
  name: "Still",
  render: () => (
    <div className="flex gap-3">
      {samples.map((recipe, i) => (
        <VisorFace
          key={names[i]}
          recipe={recipe}
          size={40}
          state="think"
          still
        />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    for (const face of faces) await expect(face).toHaveAttribute("data-still")
    await settled(faces)
  },
}

/* Under `data-motion="reduce"` (or the system setting) each face draws the state's pose once, and again only when it changes. */
export const ReducedMotion: Story = {
  name: "Reduced motion",
  render: () => (
    <div data-motion="reduce" className="flex gap-3">
      {FACE_STATES.slice(0, 4).map((state) => (
        <VisorFace key={state} recipe={samples[7]} size={64} state={state} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await settled(facesIn(canvasElement))
  },
}

/* Without WebGL2 the face keeps its tile and shows a flat disc in its color. */
export const WithoutWebgl: Story = {
  name: "Without WebGL",
  beforeEach: async () => {
    // The page's shared context is released a second after the last face leaves, so the next face asks for a new one.
    await new Promise((resolve) => setTimeout(resolve, 1200))
    const real = HTMLCanvasElement.prototype.getContext
    const spy = spyOn(HTMLCanvasElement.prototype, "getContext")
    spy.mockImplementation(function (
      this: HTMLCanvasElement,
      ...args: Parameters<typeof real>
    ) {
      return args[0] === "webgl2" ? null : real.apply(this, args)
    })
    return () => spy.mockRestore()
  },
  render: () => (
    <div className="flex gap-3">
      <VisorFace recipe={first} size={64} />
      <VisorFace recipe={{ ...samples[2], look: "free" }} size={64} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    for (const face of faces) {
      await waitFor(() =>
        expect(face).toHaveAttribute("data-webgl", "unavailable"),
      )
      await expect(getComputedStyle(artOf(face)).clipPath).toContain("circle")
    }
  },
}

/* With `label`, the face is an image with a name, for when no text sits beside it. */
export const WithLabel: Story = {
  name: "With a label",
  args: { label: "Support desk" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const face = canvas.getByRole("img", { name: "Support desk" })
    await expect(face).toHaveAttribute("data-slot", "face")
    await expect(face).not.toHaveAttribute("aria-hidden")
    await expect(artOf(face)).toHaveAttribute("aria-hidden", "true")
  },
}

const rows: { job: string; note: string; state: FaceState }[] = [
  { job: "Ads", note: "waiting for you", state: "wait" },
  { job: "Comments", note: "working", state: "work" },
  { job: "Reports", note: "", state: "idle" },
  { job: "Calendar", note: "done", state: "done" },
  { job: "Research", note: "paused", state: "pause" },
]

/* At 20px in a sidebar, with the state in words beside the name. */
export const InList: Story = {
  name: "In a list",
  render: () => (
    <ul className="grid w-72 gap-0.5 text-sm">
      {rows.map((row, i) => (
        <li
          key={row.job}
          className="flex h-8 items-center gap-2.5 rounded-lg px-2.5"
        >
          <VisorFace recipe={samples[i + 1]} size={20} state={row.state} />
          <span className="flex-1 font-medium">{row.job}</span>
          <span className="text-xs text-muted-foreground">{row.note}</span>
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(
      faces.map((face) => face.getBoundingClientRect().width),
    ).toEqual([20, 20, 20, 20, 20])
    await drawn(faces)
  },
}
