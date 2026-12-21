import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, within } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import {
  FACE_LOOKS,
  FACE_PARTS,
  FACE_STATES,
  type FaceState,
  faceLabel,
  RUNE_COUNT,
} from "./face-recipe"
import { faceSamples } from "./face-recipe.samples"
import { RuneFace, RuneGlyph } from "./rune-face"

const samples = faceSamples("runes")

const NAMES = [
  "Banner",
  "Cove",
  "Passage",
  "Gate",
  "Anchor",
  "Branch",
  "Chain",
  "Beacon",
]

const STATE_TEXT: Record<FaceState, string> = {
  idle: "Idle",
  think: "Thinking",
  work: "Working",
  speak: "Replying",
  wait: "Waiting for you",
  done: "Done",
  error: "Error",
  pause: "Paused",
}

const SIZES = [16, 20, 24, 32, 40, 64, 96] as const

const meta = {
  title: "Faces/Patterns/Runes",
  component: RuneFace,
  tags: ["autodocs"],
  args: { recipe: samples[0], state: "idle", size: 32 },
  argTypes: {
    state: { control: "select", options: FACE_STATES },
    size: { control: "select", options: SIZES },
    recipe: { control: "object" },
  },
} satisfies Meta<typeof RuneFace>

export default meta
type Story = StoryObj<typeof meta>

const facesIn = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>("[data-slot=face]"),
]

const scaleOf = (face: HTMLElement) =>
  face.querySelector("[data-slot=face-glyph]")?.getAttribute("transform")

const strokesOf = (face: HTMLElement) => [
  ...face.querySelectorAll<SVGElement>("[data-rune=stroke]"),
]

const opacityOf = (face: HTMLElement, part: "base" | "lit") => {
  const element = face.querySelector(`[data-rune=${part}]`)
  return element ? getComputedStyle(element).opacity : "none"
}

const animationOf = (element: Element | undefined) =>
  element ? getComputedStyle(element).animationName : "none"

function Caption({ children }: { children: React.ReactNode }) {
  return (
    <figcaption className="mt-2 text-xs text-muted-foreground">
      {children}
    </figcaption>
  )
}

/* Decorative by default: the agent's name sits beside it. */
export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    const [face] = facesIn(canvasElement)
    await expect(face).toHaveAttribute("data-style", "runes")
    await expect(face).toHaveAttribute("data-state", "idle")
    await expect(face).toHaveAttribute("aria-hidden", "true")
    await expect(face).not.toHaveAttribute("role")
    await expect(face.getBoundingClientRect().width).toBe(32)
    await expect(face.querySelector("[data-slot=face-art]")).not.toBeNull()
    await expect(scaleOf(face)).toContain("scale(0.92)")
    await expect(opacityOf(face, "lit")).toBe("0")
  },
}

export const Samples: Story = {
  name: "Samples",
  render: () => (
    <div className="grid grid-cols-[repeat(4,max-content)] gap-x-4 gap-y-5">
      {samples.map((recipe, i) => (
        <figure key={recipe.sign} className="m-0">
          <RuneFace recipe={recipe} size={96} />
          <Caption>{NAMES[i]}</Caption>
        </figure>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(faces).toHaveLength(8)
    const outlines = faces.map((face) =>
      face.querySelector("[data-slot=face-art] path")?.getAttribute("d"),
    )
    await expect(new Set(outlines).size).toBe(8)
    const hues = faces.map((face) => face.style.getPropertyValue("--face"))
    await expect(hues[5]).toBe("var(--graphite)")
  },
}

/* The strokes draw one by one while thinking, run a dash while working and beat while replying. */
export const States: Story = {
  name: "States",
  render: () => (
    <div className="grid grid-cols-[repeat(4,max-content)] gap-x-4 gap-y-5">
      {FACE_STATES.map((state) => (
        <figure key={state} className="m-0">
          <RuneFace recipe={samples[0]} state={state} size={72} />
          <Caption>{STATE_TEXT[state]}</Caption>
        </figure>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    const byState = (state: FaceState) => faces[FACE_STATES.indexOf(state)]
    await expect(faces.map((face) => face.dataset.state)).toEqual([
      ...FACE_STATES,
    ])
    await expect(animationOf(strokesOf(byState("think"))[0])).toBe(
      "face-rune-draw",
    )
    await expect(animationOf(strokesOf(byState("work"))[0])).toBe(
      "face-rune-run",
    )
    await expect(animationOf(strokesOf(byState("speak"))[0])).toBe(
      "face-rune-beat",
    )
    await expect(animationOf(strokesOf(byState("idle"))[0])).toBe("none")
    await expect(opacityOf(byState("think"), "base")).toBe("0.24")
    await expect(opacityOf(byState("speak"), "base")).toBe("0.42")
    await expect(opacityOf(byState("done"), "lit")).toBe("1")
    const halves = byState("error").querySelectorAll("[clip-path]")
    await expect(halves).toHaveLength(2)
    await expect(strokesOf(byState("error"))).toHaveLength(0)
    const badges = faces.map(
      (face) => face.querySelector("[data-slot=face-badge]") !== null,
    )
    await expect(badges).toEqual([
      false,
      false,
      false,
      false,
      true,
      true,
      true,
      false,
    ])
  },
}

const FRAMES = [
  { state: "think", at: 0.5 },
  { state: "think", at: 1.3 },
  { state: "think", at: 2.6 },
  { state: "work", at: 0.4 },
  { state: "work", at: 1.1 },
  { state: "speak", at: 0.3 },
  { state: "speak", at: 0.85 },
] as const satisfies { state: FaceState; at: number }[]

/* Each row pauses its strokes at one moment of the loop; every stroke keeps its own stagger, so the frames repeat from run to run. */
const FRAME_CSS = `
[data-frame] [data-rune=stroke]{animation-play-state:paused}
[data-frame=think] [data-rune=stroke]{animation-delay:calc(var(--rune-stroke)*.22s - var(--frame))}
[data-frame=work] [data-rune=stroke]{animation-delay:calc(var(--rune-stroke)*.42s - var(--frame))}
[data-frame=speak] [data-rune=stroke]{animation-delay:calc(var(--rune-stroke)*-.31s - var(--frame))}
`

export const Motion: Story = {
  name: "Motion, frame by frame",
  render: () => (
    <div className="grid gap-3">
      <style>{FRAME_CSS}</style>
      {FRAMES.map(({ state, at }) => (
        <div
          key={`${state}-${at}`}
          data-frame={state}
          className="flex items-center gap-3"
          style={{ "--frame": `${at}s` } as React.CSSProperties}
        >
          <span className="w-32 text-sm text-muted-foreground">
            {`${STATE_TEXT[state]}, ${at}s`}
          </span>
          {samples.map((recipe) => (
            <RuneFace
              key={recipe.sign}
              recipe={recipe}
              state={state}
              size={56}
            />
          ))}
        </div>
      ))}
    </div>
  ),
  parameters: { shots: { settle: false } },
  play: async ({ canvasElement }) => {
    await expect(facesIn(canvasElement)).toHaveLength(FRAMES.length * 8)
    const [thinking] = facesIn(canvasElement)
    const [first, second] = strokesOf(thinking)
    await expect(getComputedStyle(first).animationPlayState).toBe("paused")
    await expect(getComputedStyle(first).animationDelay).toBe("-0.5s")
    await expect(getComputedStyle(second).animationDelay).toBe("-0.28s")
  },
}

const painting = (index: number) =>
  sampleImages[index % sampleImages.length].src

export const Looks: Story = {
  name: "Looks",
  render: () => (
    <div className="grid gap-4">
      {FACE_LOOKS.runes.map((look) => (
        <div key={look} className="flex items-center gap-3">
          <span className="w-16 text-sm text-muted-foreground">
            {faceLabel(look)}
          </span>
          {samples.map((recipe, index) => (
            <RuneFace
              key={recipe.sign}
              recipe={{ ...recipe, look }}
              painting={look === "painting" ? painting(index) : undefined}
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
    const looks = new Set(faces.map((face) => face.dataset.look))
    await expect([...looks]).toEqual([...FACE_LOOKS.runes])
    const tiles = new Set(
      faces.slice(0, 8).map((face) => getComputedStyle(face).backgroundColor),
    )
    await expect(tiles.size).toBeGreaterThan(4)
    const painted = faces[24].style.getPropertyValue("--face-painting")
    await expect(painted).toContain("url(")
  },
}

/* The whole alphabet as `RuneGlyph`, in the text color: the grid a creator picks a sign from. */
export const Signs: Story = {
  name: "Every sign",
  render: () => (
    <ul className="grid w-[46rem] grid-cols-[repeat(auto-fill,minmax(40px,1fr))] gap-1 rounded-xl bg-muted p-2">
      {FACE_PARTS.runes.sign.map((sign) => (
        <li key={sign} className="aspect-square rounded-lg p-1">
          <RuneGlyph sign={sign} />
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const glyphs = [
      ...canvasElement.querySelectorAll<SVGElement>("[data-slot=rune-glyph]"),
    ]
    await expect(glyphs).toHaveLength(RUNE_COUNT)
    await expect(glyphs[0]).toHaveAttribute("aria-hidden", "true")
    const outlines = glyphs.map((glyph) =>
      glyph.querySelector("path")?.getAttribute("d"),
    )
    await expect(new Set(outlines).size).toBe(RUNE_COUNT)
    const box = glyphs[0].getBoundingClientRect()
    await expect(box.width).toBeGreaterThan(20)
  },
}

/* At 24px or less the sign grows to fill the tile; the badge hides at 16px. */
export const Sizes: Story = {
  name: "Sizes",
  render: () => (
    <div className="flex items-end gap-4">
      {SIZES.map((size) => (
        <figure key={size} className="m-0 grid justify-items-center">
          <RuneFace recipe={samples[6]} state="wait" size={size} />
          <Caption>{size}px</Caption>
        </figure>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    const widths = faces.map((face) => face.getBoundingClientRect().width)
    await expect(widths).toEqual([...SIZES])
    const scales = faces.map(
      (face) => scaleOf(face)?.match(/scale\(([\d.]+)\)/)?.[1],
    )
    await expect(scales).toEqual([
      "1.03",
      "1.03",
      "1.03",
      "0.92",
      "0.92",
      "0.92",
      "0.92",
    ])
    await expect(faces[0].querySelector("[data-slot=face-badge]")).toBeNull()
    await expect(
      faces[1].querySelector("[data-slot=face-badge]"),
    ).not.toBeNull()
  },
}

/* One frame and no motion, for option buttons and long lists: the lit sign shows whole. */
export const Still: Story = {
  name: "Still",
  render: () => (
    <div className="flex gap-4">
      {(["think", "work", "speak"] as const).map((state) => (
        <figure key={state} className="m-0">
          <RuneFace recipe={samples[2]} state={state} size={64} still />
          <Caption>{STATE_TEXT[state]}</Caption>
        </figure>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const face of facesIn(canvasElement)) {
      await expect(face).toHaveAttribute("data-still")
      await expect(face.getAnimations({ subtree: true })).toHaveLength(0)
      await expect(opacityOf(face, "lit")).toBe("1")
    }
  },
}

const jobs = [
  { name: "Content", state: "work" },
  { name: "Ads", state: "wait" },
  { name: "Comments", state: "idle" },
  { name: "Reports", state: "done" },
  { name: "Calendar", state: "pause" },
] as const satisfies { name: string; state: FaceState }[]

/* At list size the small drawing takes over, and the state is said in words beside it. */
export const InList: Story = {
  name: "In a list",
  render: () => (
    <ul className="grid w-64 gap-0.5 text-sm">
      {jobs.map((job, i) => (
        <li
          key={job.name}
          className="flex h-8 items-center gap-2.5 rounded-md px-2"
        >
          <RuneFace recipe={samples[i]} state={job.state} size={20} />
          <span className="flex-1 font-medium">{job.name}</span>
          <span className="text-xs text-muted-foreground">
            {STATE_TEXT[job.state]}
          </span>
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(faces).toHaveLength(5)
    await expect(scaleOf(faces[0])).toContain("scale(1.03)")
  },
}

function StatePicker() {
  const [state, setState] = React.useState<FaceState>("idle")
  return (
    <div className="grid w-80 justify-items-center gap-4">
      <RuneFace
        recipe={samples[3]}
        state={state}
        size={96}
        label={`Research agent, ${STATE_TEXT[state].toLowerCase()}`}
      />
      <fieldset className="flex flex-wrap justify-center gap-1">
        <legend className="sr-only">State</legend>
        {FACE_STATES.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === state}
            onClick={() => setState(option)}
            className="rounded-md px-2.5 py-1 text-sm text-muted-foreground hover:bg-muted aria-pressed:bg-foreground aria-pressed:text-background"
          >
            {STATE_TEXT[option]}
          </button>
        ))}
      </fieldset>
    </div>
  )
}

/* With `label`, the face is an image with a name, for when no text sits beside it. */
export const Labeled: Story = {
  name: "Labeled, changing state",
  render: () => <StatePicker />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const face = canvas.getByRole("img", { name: "Research agent, idle" })
    await expect(face).not.toHaveAttribute("aria-hidden")
    await userEvent.click(canvas.getByRole("button", { name: "Thinking" }))
    await expect(face).toHaveAttribute("data-state", "think")
    await expect(face).toHaveAccessibleName("Research agent, thinking")
    await expect(animationOf(strokesOf(face)[0])).toBe("face-rune-draw")
    await userEvent.click(canvas.getByRole("button", { name: "Error" }))
    await expect(face).toHaveAttribute("data-state", "error")
    await expect(strokesOf(face)).toHaveLength(0)
  },
}
