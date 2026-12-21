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
  PHASE_ANGLES,
  PHASE_VARIANTS,
} from "./face-recipe"
import { faceSamples } from "./face-recipe.samples"
import { PhaseFace } from "./phase-face"

const samples = faceSamples("phases")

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
  title: "Faces/Patterns/Phases",
  component: PhaseFace,
  tags: ["autodocs"],
  args: { recipe: samples[0], state: "idle", size: 32 },
  argTypes: {
    state: { control: "select", options: FACE_STATES },
    size: { control: "select", options: SIZES },
    recipe: { control: "object" },
  },
} satisfies Meta<typeof PhaseFace>

export default meta
type Story = StoryObj<typeof meta>

const facesIn = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>("[data-slot=face]"),
]

const part = (face: HTMLElement, name: string) =>
  face.querySelector<SVGElement>(`[data-phase=${name}]`)

/* The drawing without its SVG ids, which change from face to face. */
const drawingOf = (face: HTMLElement) =>
  face
    .querySelector("[data-slot=face-glyph]")
    ?.innerHTML.replace(/ id="[^"]*"|url\(#[^)]*\)/g, "")

const animationOf = (element: Element | null) =>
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
    await expect(face).toHaveAttribute("data-style", "phases")
    await expect(face).toHaveAttribute("data-state", "idle")
    await expect(face).toHaveAttribute("aria-hidden", "true")
    await expect(face).not.toHaveAttribute("role")
    await expect(face.getBoundingClientRect().width).toBe(32)
    await expect(face.querySelector("[data-slot=face-art]")).not.toBeNull()
  },
}

export const Samples: Story = {
  name: "Samples",
  render: () => (
    <div className="grid grid-cols-[repeat(4,max-content)] gap-x-4 gap-y-5">
      {samples.map((recipe) => (
        <figure key={recipe.symbol} className="m-0">
          <PhaseFace recipe={recipe} size={96} />
          <Caption>{faceLabel(recipe.symbol)}</Caption>
        </figure>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(faces).toHaveLength(8)
    const symbols = samples.map((recipe) => recipe.symbol)
    await expect(new Set(symbols).size).toBe(8)
    const hues = faces.map((face) => face.style.getPropertyValue("--face"))
    await expect(hues[5]).toBe("var(--graphite)")
  },
}

/* The shade passes while thinking, the drawing turns while working and the second tone beats while replying. */
export const States: Story = {
  name: "States",
  render: () => (
    <div className="grid grid-cols-[repeat(4,max-content)] gap-x-4 gap-y-5">
      {FACE_STATES.map((state) => (
        <figure key={state} className="m-0">
          <PhaseFace recipe={samples[0]} state={state} size={72} />
          <Caption>{STATE_TEXT[state]}</Caption>
        </figure>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    const byState = (state: FaceState) =>
      faces[FACE_STATES.indexOf(state)] as HTMLElement
    await expect(faces.map((face) => face.dataset.state)).toEqual([
      ...FACE_STATES,
    ])
    await expect(animationOf(part(byState("think"), "shade"))).toBe(
      "face-phase-pass",
    )
    await expect(animationOf(part(byState("work"), "turn"))).toBe(
      "face-phase-quarter",
    )
    await expect(animationOf(part(byState("speak"), "tone"))).toBe(
      "face-phase-beat",
    )
    await expect(animationOf(part(byState("idle"), "turn"))).toBe("none")
    const halves = byState("error").querySelectorAll("[data-phase=turn]")
    await expect(halves).toHaveLength(2)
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
  { state: "think", at: 0.85 },
  { state: "think", at: 1.7 },
  { state: "think", at: 2.55 },
  { state: "work", at: 0.8 },
  { state: "work", at: 1.95 },
  { state: "work", at: 3 },
  { state: "speak", at: 0.6 },
] as const satisfies { state: FaceState; at: number }[]

/* Each row stops the motion at one moment of its loop, so the frames stay the same from run to run. */
export const Motion: Story = {
  name: "Motion, frame by frame",
  render: () => (
    <div className="grid gap-3">
      {FRAMES.map(({ state, at }) => (
        <div
          key={`${state}-${at}`}
          className="flex items-center gap-3 [&_*]:[animation-delay:var(--frame)] [&_*]:[animation-play-state:paused]"
          style={{ "--frame": `-${at}s` } as React.CSSProperties}
        >
          <span className="w-32 text-sm text-muted-foreground">
            {`${STATE_TEXT[state]}, ${at}s`}
          </span>
          {samples.map((recipe) => (
            <PhaseFace
              key={recipe.symbol}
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
    const [thinking] = facesIn(canvasElement)
    const shade = part(thinking, "shade")
    await expect(shade && getComputedStyle(shade).animationPlayState).toBe(
      "paused",
    )
    await expect(facesIn(canvasElement)).toHaveLength(FRAMES.length * 8)
  },
}

const painting = (index: number) =>
  sampleImages[index % sampleImages.length].src

export const Looks: Story = {
  name: "Looks",
  render: () => (
    <div className="grid gap-4">
      {FACE_LOOKS.phases.map((look) => (
        <div key={look} className="flex items-center gap-3">
          <span className="w-16 text-sm text-muted-foreground">
            {faceLabel(look)}
          </span>
          {samples.map((recipe, index) => (
            <PhaseFace
              key={recipe.symbol}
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
    await expect([...looks]).toEqual([...FACE_LOOKS.phases])
    const tiles = new Set(
      faces.slice(0, 8).map((face) => getComputedStyle(face).backgroundColor),
    )
    await expect(tiles.size).toBeGreaterThan(4)
    const painted = faces[24].style.getPropertyValue("--face-painting")
    await expect(painted).toContain("url(")
  },
}

type Variant = { recipe: FaceRecipeOf<"phases">; name: string }

const variants: Variant[] = FACE_PARTS.phases.symbol.flatMap((symbol, i) =>
  Array.from({ length: PHASE_VARIANTS[symbol] }, (_, variant) => ({
    recipe: {
      ...samples[0],
      symbol,
      variant: variant as FaceRecipeOf<"phases">["variant"],
      angle: symbol === "pair" ? 40 : -40,
      color: samples[i % 8].color,
    },
    name: `${faceLabel(symbol)} ${variant + 1}`,
  })),
)

/* Every symbol in every variant the recipe allows. */
export const Variants: Story = {
  name: "Symbols and variants",
  render: () => (
    <div className="grid grid-cols-[repeat(7,max-content)] gap-x-3 gap-y-4">
      {variants.map(({ recipe, name }) => (
        <figure key={name} className="m-0">
          <PhaseFace recipe={recipe} size={64} />
          <Caption>{name}</Caption>
        </figure>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const total = Object.values(PHASE_VARIANTS).reduce((a, b) => a + b, 0)
    await expect(facesIn(canvasElement)).toHaveLength(total)
    const drawings = facesIn(canvasElement).map(drawingOf)
    await expect(new Set(drawings).size).toBe(total)
  },
}

/* The ring leans a little less at the rocket angle, so its band stays readable. */
export const Angles: Story = {
  name: "Angles",
  render: () => (
    <div className="grid gap-4">
      {(["half-light", "ring"] as const).map((symbol) => (
        <div key={symbol} className="flex gap-4">
          {PHASE_ANGLES.map((angle) => (
            <figure key={angle} className="m-0">
              <PhaseFace recipe={{ ...samples[0], symbol, angle }} size={64} />
              <Caption>{`${faceLabel(symbol)}, ${angle}°`}</Caption>
            </figure>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const turns = facesIn(canvasElement).map((face) =>
      face
        .querySelector("[data-slot=face-glyph] > g")
        ?.getAttribute("transform"),
    )
    await expect(turns).toEqual([
      "rotate(-40 50 50)",
      "rotate(0 50 50)",
      "rotate(40 50 50)",
      "rotate(140 50 50)",
      "rotate(-28 50 50)",
      "rotate(0 50 50)",
      "rotate(40 50 50)",
      "rotate(140 50 50)",
    ])
  },
}

/* The drawing is the same at every size; the badge hides at 16px. */
export const Sizes: Story = {
  name: "Sizes",
  render: () => (
    <div className="flex items-end gap-4">
      {SIZES.map((size) => (
        <figure key={size} className="m-0 grid justify-items-center">
          <PhaseFace recipe={samples[1]} state="wait" size={size} />
          <Caption>{size}px</Caption>
        </figure>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    const widths = faces.map((face) => face.getBoundingClientRect().width)
    await expect(widths).toEqual([...SIZES])
    const drawings = faces.map(drawingOf)
    await expect(new Set(drawings).size).toBe(1)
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
    <div className="flex gap-4">
      {(["think", "work", "speak"] as const).map((state) => (
        <figure key={state} className="m-0">
          <PhaseFace recipe={samples[2]} state={state} size={64} still />
          <Caption>{STATE_TEXT[state]}</Caption>
        </figure>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const face of facesIn(canvasElement)) {
      await expect(face).toHaveAttribute("data-still")
      await expect(face.getAnimations({ subtree: true })).toHaveLength(0)
    }
    const shade = part(facesIn(canvasElement)[0], "shade")
    await expect(shade && getComputedStyle(shade).translate).toBe("-46px")
  },
}

function StatePicker() {
  const [state, setState] = React.useState<FaceState>("idle")
  return (
    <div className="grid w-80 justify-items-center gap-4">
      <PhaseFace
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
    await userEvent.click(canvas.getByRole("button", { name: "Working" }))
    await expect(face).toHaveAttribute("data-state", "work")
    await expect(face).toHaveAccessibleName("Research agent, working")
    await expect(animationOf(part(face, "turn"))).toBe("face-phase-quarter")
    await userEvent.click(canvas.getByRole("button", { name: "Error" }))
    await expect(face).toHaveAttribute("data-state", "error")
    await expect(face.querySelectorAll("[data-phase=turn]")).toHaveLength(2)
  },
}
