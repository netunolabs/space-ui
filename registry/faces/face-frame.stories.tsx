import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, within } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import { FaceFrame, FaceGlyph } from "./face-frame"
import {
  FACE_STATES,
  type FaceLook,
  type FaceRecipe,
  type FaceState,
} from "./face-recipe"
import { faceSamples } from "./face-recipe.samples"

const [mask] = faceSamples("masks")
const [world] = faceSamples("worlds")
const tide: FaceRecipe = { ...mask, color: "tide", look: "color" }
const [canyon, beach] = sampleImages

function Initials({ text }: { text: string }) {
  return (
    <span
      data-slot="face-art"
      className="flex items-center justify-center text-[calc(var(--face-size)*0.36)] font-semibold tracking-tight select-none"
    >
      {text}
    </span>
  )
}

/* A glyph of its own: the eyes are holes in a mask, so the tile shows through them. */
function Bean({ id }: { id: string }) {
  return (
    <>
      <defs>
        <mask
          id={`${id}m`}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="100"
          height="100"
        >
          <rect width="100" height="100" fill="white" />
          <rect x="35" y="36" width="9" height="22" rx="4.5" fill="black" />
          <rect x="56" y="36" width="9" height="22" rx="4.5" fill="black" />
        </mask>
      </defs>
      <g mask={`url(#${id}m)`}>
        <circle cx="50" cy="50" r="32" fill="currentColor" />
        <path
          data-slot="bean-tone"
          d="M18 54H82A32 32 0 0 1 18 54Z"
          style={{ fill: "var(--face-mid)" }}
        />
      </g>
    </>
  )
}

function BeanFace({
  recipe = tide,
  state = "idle",
  size = 64,
  ...props
}: Omit<React.ComponentProps<typeof FaceFrame>, "recipe" | "children"> & {
  recipe?: FaceRecipe
}) {
  return (
    <FaceFrame recipe={recipe} state={state} size={size} {...props}>
      <FaceGlyph state={state}>{(id) => <Bean id={id} />}</FaceGlyph>
    </FaceFrame>
  )
}

function Captioned({
  text,
  children,
}: {
  text: string
  children: React.ReactNode
}) {
  return (
    <figure className="grid w-20 justify-items-center gap-1.5 text-center text-xs text-muted-foreground">
      {children}
      <figcaption>{text}</figcaption>
    </figure>
  )
}

const meta = {
  title: "Faces/Base/Face frame",
  component: FaceFrame,
  tags: ["autodocs"],
  args: { recipe: tide, size: 64, children: <Initials text="PM" /> },
  argTypes: {
    state: { control: "select", options: FACE_STATES },
    size: { control: "select", options: [16, 20, 24, 32, 40, 64, 96] },
    children: { control: false },
  },
} satisfies Meta<typeof FaceFrame>

export default meta
type Story = StoryObj<typeof meta>

const facesIn = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>("[data-slot=face]"),
]

const badgeOf = (face: HTMLElement) =>
  face.querySelector<HTMLElement>("[data-slot=face-badge]")

/* The frame takes the recipe's color, look and seed; the drawing inside is yours. */
export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    const [face] = facesIn(canvasElement)
    await expect(face).toHaveAttribute("data-style", "masks")
    await expect(face).toHaveAttribute("data-look", "color")
    await expect(face).toHaveAttribute("data-state", "idle")
    await expect(face).toHaveAttribute("aria-hidden", "true")
    await expect(face).not.toHaveAttribute("role")
    await expect(face.style.getPropertyValue("--face")).toBe("var(--tide)")
    await expect(face.style.getPropertyValue("--face-size")).toBe("64px")
    await expect(face.getBoundingClientRect().width).toBe(64)
    const art = face.querySelector<HTMLElement>("[data-slot=face-art]")
    await expect(art?.getBoundingClientRect().width).toBe(64)
    await expect(getComputedStyle(face).color).not.toBe(
      getComputedStyle(face).backgroundColor,
    )
  },
}

/* Initials, a photo or a glyph: anything marked `data-slot="face-art"` fills the tile. */
export const OwnArt: Story = {
  name: "Your own art",
  render: () => (
    <div className="flex gap-4">
      <Captioned text="Initials">
        <FaceFrame recipe={tide} size={64}>
          <Initials text="PM" />
        </FaceFrame>
      </Captioned>
      <Captioned text="Photo">
        <FaceFrame recipe={{ ...mask, look: "soft" }} size={64} state="done">
          <img
            data-slot="face-art"
            src={beach.src}
            alt=""
            className="size-full overflow-hidden rounded-[inherit] object-cover"
          />
        </FaceFrame>
      </Captioned>
      <Captioned text="Glyph">
        <BeanFace recipe={{ ...mask, color: "nebula", look: "soft" }} />
      </Captioned>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(faces).toHaveLength(3)
    for (const face of faces) {
      const art = face.querySelectorAll<HTMLElement>("[data-slot=face-art]")
      await expect(art).toHaveLength(1)
      await expect(art[0].getBoundingClientRect().height).toBe(64)
    }
    const photo = faces[1].querySelector("img")
    await expect(photo && getComputedStyle(photo).borderRadius).toBe(
      getComputedStyle(faces[1]).borderRadius,
    )
    await expect(photo && getComputedStyle(photo).overflow).toBe("hidden")
    await expect(badgeOf(faces[1])).toBeInTheDocument()
  },
}

const flatLooks = ["soft", "color", "black", "painting"] as const
const solidLooks = ["tile", "free"] as const

const lookRecipe = (look: FaceLook): FaceRecipe =>
  (solidLooks as readonly string[]).includes(look)
    ? ({ ...world, look } as FaceRecipe)
    : ({ ...mask, color: "uranus", look } as FaceRecipe)

/* The flat patterns use the first four; the 3D ones, `tile` and `free`. `free` drops the tile, and the ink falls back to the text color. */
export const Looks: Story = {
  name: "Every look",
  render: () => (
    <div className="grid w-fit grid-cols-6 gap-3">
      {[...flatLooks, ...solidLooks].map((look) => (
        <Captioned key={look} text={look}>
          <BeanFace
            recipe={lookRecipe(look)}
            painting={look === "painting" ? canyon.src : undefined}
          />
        </Captioned>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(faces.map((face) => face.dataset.look)).toEqual([
      ...flatLooks,
      ...solidLooks,
    ])
    const tiles = faces.map((face) => getComputedStyle(face).backgroundColor)
    await expect(new Set(tiles.slice(0, 3)).size).toBe(3)
    await expect(getComputedStyle(faces[3]).backgroundImage).toContain("url(")
    await expect(tiles[5]).toBe("rgba(0, 0, 0, 0)")
    await expect(getComputedStyle(faces[5]).borderRadius).toBe("0px")
  },
}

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

/* The frame shows four states by itself: the badge for wait, done and error, and a grey wash for pause. The rest is the drawing's. */
export const States: Story = {
  name: "Every state",
  render: () => (
    <div className="grid w-fit grid-cols-4 gap-4">
      {FACE_STATES.map((state) => (
        <Captioned key={state} text={stateNames[state]}>
          <BeanFace state={state} />
        </Captioned>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(faces.map((face) => face.dataset.state)).toEqual([
      ...FACE_STATES,
    ])
    const badged = faces.filter((face) => badgeOf(face))
    await expect(badged.map((face) => face.dataset.state)).toEqual([
      "wait",
      "done",
      "error",
    ])
    const [wait, done, error] = badged.map((face) =>
      getComputedStyle(badgeOf(face) ?? face),
    )
    await expect(
      new Set([wait, done, error].map((s) => s.backgroundColor)).size,
    ).toBe(3)
    await expect(wait.animationName).toBe("face-ping")
    await expect(getComputedStyle(faces[7]).filter).toBe("saturate(0.35)")
    await expect(faces[6].querySelectorAll("clipPath")).toHaveLength(2)
    await expect(faces[6].querySelectorAll("circle")).toHaveLength(2)
    await expect(faces[0].querySelectorAll("circle")).toHaveLength(1)
  },
}

function StatePicker() {
  const [state, setState] = React.useState<FaceState>("idle")
  return (
    <div className="grid justify-items-center gap-4">
      <BeanFace state={state} size={96} />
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
    await expect(badgeOf(face)).toBeNull()
    await userEvent.click(canvas.getByRole("button", { name: "Error" }))
    await expect(face).toHaveAttribute("data-state", "error")
    await expect(face.querySelectorAll("clipPath")).toHaveLength(2)
    await userEvent.click(canvas.getByRole("button", { name: "Done" }))
    await expect(face).toHaveAttribute("data-state", "done")
    await expect(face.querySelectorAll("clipPath")).toHaveLength(0)
    await expect(badgeOf(face)).toBeInTheDocument()
  },
}

const ids = (face: HTMLElement) =>
  [...face.querySelectorAll("mask")].map((node) => node.id)

/* FaceGlyph is the 100×100 SVG of the flat patterns: `scale` zooms around the center, and on error it draws the glyph twice, split on the 40° line. */
export const Glyph: Story = {
  name: "FaceGlyph",
  render: () => (
    <div className="flex gap-4">
      <Captioned text="Scale 1">
        <BeanFace />
      </Captioned>
      <Captioned text="Scale 0.7">
        <FaceFrame recipe={tide} size={64}>
          <FaceGlyph state="idle" scale={0.7}>
            {(id) => <Bean id={id} />}
          </FaceGlyph>
        </FaceFrame>
      </Captioned>
      <Captioned text="Error">
        <BeanFace state="error" />
      </Captioned>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [whole, scaled, split] = facesIn(canvasElement)
    const glyph = (face: HTMLElement) =>
      face.querySelector("[data-slot=face-glyph]")
    await expect(glyph(whole)).not.toHaveAttribute("transform")
    await expect(glyph(scaled)).toHaveAttribute(
      "transform",
      "translate(50 50) scale(0.7) translate(-50 -50)",
    )
    await expect(ids(split)).toHaveLength(2)
    await expect(new Set([...ids(whole), ...ids(split)]).size).toBe(3)
    const art = split.querySelector("[data-slot=face-art]")
    await expect(art).toHaveAttribute("aria-hidden", "true")
  },
}

const sizes = [16, 20, 24, 32, 40, 64, 96] as const

/* The badge grows with the face and hides at 16px, where a dot would be noise. */
export const Sizes: Story = {
  name: "Sizes",
  render: () => (
    <div className="flex items-end gap-4">
      {sizes.map((size) => (
        <div
          key={size}
          className="grid justify-items-center gap-1 text-xs text-muted-foreground"
        >
          <BeanFace size={size} state="wait" />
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
    await expect(
      faces.map((face) => face.style.getPropertyValue("--face-size")),
    ).toEqual(sizes.map((size) => `${size}px`))
    const [tiny, small] = faces
    await expect(badgeOf(tiny)).toBeNull()
    await expect(badgeOf(small)).toBeInTheDocument()
  },
}

/* On a raised surface, `--face-ring` paints the badge's ring in the surface color. */
export const Ring: Story = {
  name: "On a raised surface",
  render: () => (
    <div className="flex w-72 items-center gap-3 rounded-xl bg-surface-raised p-3 text-sm shadow-control [--face-ring:var(--surface-raised)]">
      <BeanFace size={40} state="wait" />
      <div>
        <p className="font-medium">Paid media</p>
        <p className="text-muted-foreground">Waiting for your approval</p>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [face] = facesIn(canvasElement)
    const card = face.parentElement
    const badge = badgeOf(face)
    await expect(card && badge).toBeTruthy()
    if (!card || !badge) return
    await expect(getComputedStyle(badge).boxShadow).toContain(
      getComputedStyle(card).backgroundColor,
    )
  },
}

/* One frame, no motion: the badge stops pinging too. */
export const Still: Story = {
  name: "Still",
  args: { state: "wait", still: true },
  play: async ({ canvasElement }) => {
    const [face] = facesIn(canvasElement)
    await expect(face).toHaveAttribute("data-still")
    await expect(getComputedStyle(badgeOf(face) ?? face).animationName).toBe(
      "none",
    )
  },
}

/* With `label`, the face is an image with a name, for when no text sits beside it. */
export const Labelled: Story = {
  name: "With a label",
  args: { label: "Paid media" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const face = canvas.getByRole("img", { name: "Paid media" })
    await expect(face).toHaveAttribute("data-slot", "face")
    await expect(face).not.toHaveAttribute("aria-hidden")
  },
}
