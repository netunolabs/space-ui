import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor } from "storybook/test"

import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

import { FACE_LOOKS, FACE_STATES, type FaceState } from "./face-recipe"
import { faceSamples } from "./face-recipe.samples"
import { PersonFace } from "./person-face"

const cast = faceSamples("people")
const names = [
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
  speak: "Replying",
  wait: "Waiting for you",
  done: "Done",
  error: "Error",
  pause: "Paused",
}

const meta = {
  title: "Faces/Patterns/People",
  component: PersonFace,
  tags: ["autodocs"],
  args: { recipe: cast[0] },
  argTypes: {
    state: { control: "select", options: FACE_STATES },
    size: { control: { type: "range", min: 16, max: 160, step: 4 } },
  },
} satisfies Meta<typeof PersonFace>

export default meta
type Story = StoryObj<typeof meta>

const facesIn = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>("[data-slot=face]"),
]

const shown = (face: HTMLElement, part: string) => {
  const node = face.querySelector(`.${part}`)
  return node ? getComputedStyle(node).display !== "none" : false
}

export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    const [face] = facesIn(canvasElement)
    await expect(face).toHaveAttribute("data-style", "people")
    await expect(face).toHaveAttribute("data-state", "idle")
    await expect(face).toHaveAttribute("data-look", "soft")
    await expect(face).toHaveAttribute("aria-hidden", "true")
    await expect(face.getBoundingClientRect().width).toBe(32)
    await expect(face.querySelector("[data-slot=face-art]")).toBeInTheDocument()
  },
}

/* The eight sample recipes: hair, head, beard, glasses, collar, skin and shirt change the person. */
export const Samples: Story = {
  name: "Samples",
  render: () => (
    <ul className="grid grid-cols-4 gap-4 text-sm text-muted-foreground">
      {cast.map((recipe, i) => (
        <li key={names[i]} className="grid justify-items-center gap-1.5">
          <PersonFace recipe={recipe} size={96} />
          {names[i]}
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(faces).toHaveLength(8)
    const drawings = faces.map((face) => face.innerHTML)
    await expect(new Set(drawings).size).toBe(8)
  },
}

/* The eyes, the brows and the mouth show the state; the frame adds the badge for wait, done and error. */
export const States: Story = {
  name: "States",
  render: () => (
    <ul className="grid grid-cols-4 gap-4 text-sm text-muted-foreground">
      {FACE_STATES.map((state) => (
        <li key={state} className="grid justify-items-center gap-1.5">
          <PersonFace recipe={cast[0]} state={state} size={96} />
          {stateNames[state]}
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    const [idle, , , speak, wait, done, error, pause] = faces
    await expect(faces.map((face) => face.dataset.state)).toEqual([
      ...FACE_STATES,
    ])
    const eye = idle.querySelector(".eyes-open .move") as Element
    await expect(getComputedStyle(eye).animationName).toBe("face-people-blink")
    await expect(shown(speak, "mouth-open")).toBe(true)
    await expect(shown(speak, "mouth")).toBe(false)
    await expect(shown(done, "eyes-happy")).toBe(true)
    await expect(shown(done, "smile")).toBe(true)
    await expect(shown(error, "frown")).toBe(true)
    await expect(shown(pause, "eyes-closed")).toBe(true)
    await expect(shown(pause, "eyes-open")).toBe(false)
    const badges = faces.filter((face) =>
      face.querySelector("[data-slot=face-badge]"),
    )
    await expect(badges).toEqual([wait, done, error])
  },
}

/* Soft sits on a light tint of the agent's color; color on a stronger one. The drawing stays the same. */
export const Looks: Story = {
  name: "Looks",
  render: () => (
    <div className="grid gap-4 text-sm text-muted-foreground">
      {FACE_LOOKS.people.map((look) => (
        <section key={look} className="grid gap-2">
          <h3 className="font-medium text-foreground">
            {look === "soft" ? "Soft" : "Color"}
          </h3>
          <div className="flex gap-3">
            {cast.map((recipe, i) => (
              <PersonFace
                key={names[i]}
                recipe={{ ...recipe, look }}
                size={64}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    const tile = (face: HTMLElement) => getComputedStyle(face).backgroundColor
    await expect(faces[0]).toHaveAttribute("data-look", "soft")
    await expect(faces[8]).toHaveAttribute("data-look", "color")
    await expect(tile(faces[0])).not.toBe(tile(faces[8]))
  },
}

const sizes = [16, 20, 24, 32, 40, 64, 96]

/* At 24px or less the lines thicken and the brows, the nose and the cheeks go; at 16px the badge hides. */
export const Sizes: Story = {
  name: "Sizes",
  render: () => (
    <div className="flex items-end gap-4 text-xs text-muted-foreground">
      {sizes.map((size) => (
        <div key={size} className="grid justify-items-center gap-1">
          <PersonFace recipe={cast[2]} size={size} state="wait" />
          {size}px
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(
      faces.map((face) => face.getBoundingClientRect().width),
    ).toEqual(sizes)
    const brows = faces.map((face) => face.querySelector(".brows") !== null)
    await expect(brows).toEqual(sizes.map((size) => size > 24))
    const cheeks = faces.map((face) => face.querySelector(".cheek") !== null)
    await expect(cheeks).toEqual(sizes.map((size) => size > 24))
    const badge = faces.map(
      (face) => face.querySelector("[data-slot=face-badge]") !== null,
    )
    await expect(badge).toEqual(sizes.map((size) => size > 16))
  },
}

const people = [
  { name: "Ads", note: "Waiting for you", state: "wait" },
  { name: "Comments", note: "Working", state: "work" },
  { name: "Reports", note: "", state: "idle" },
  { name: "Calendar", note: "Done", state: "done" },
  { name: "Research", note: "Paused", state: "pause" },
] as const

/* At 16px in a list and 32px beside a message, where the product uses them. */
export const InTheProduct: Story = {
  name: "In the product",
  render: () => (
    <div className="grid w-96 gap-4 text-sm">
      <ul aria-label="Agents" className="grid gap-0.5">
        {people.map((person, i) => (
          <li
            key={person.name}
            className="flex h-8 items-center gap-2.5 rounded-md px-2.5 font-medium"
          >
            <PersonFace recipe={cast[i + 1]} size={16} state={person.state} />
            <span className="flex-1">{person.name}</span>
            <span className="font-normal text-muted-foreground">
              {person.note}
            </span>
          </li>
        ))}
      </ul>
      <div className="grid grid-cols-[32px_1fr] gap-3">
        <PersonFace recipe={cast[1]} size={32} state="wait" />
        <p>
          <span className="mr-2 font-semibold">Ads</span>
          <span className="text-muted-foreground">14:20</span>
          <br />
          Ad 3 costs half as much per click as the others. Should I move the
          budget to it?
        </p>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    await expect(faces).toHaveLength(6)
    await expect(faces[0].getBoundingClientRect().width).toBe(16)
    await expect(faces[0].querySelector("[data-slot=face-badge]")).toBeNull()
  },
}

/* One frame and no motion, for option buttons and long lists. */
export const Still: Story = {
  name: "Still",
  render: () => (
    <div className="flex gap-3">
      <PersonFace recipe={cast[4]} size={64} still />
      <PersonFace recipe={cast[4]} size={64} state="speak" still />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [idle, speak] = facesIn(canvasElement)
    await expect(idle).toHaveAttribute("data-still")
    const eye = idle.querySelector(".eyes-open .move") as Element
    const mouth = speak.querySelector(".mouth-open .move") as Element
    await expect(getComputedStyle(eye).animationName).toBe("none")
    await expect(getComputedStyle(mouth).animationName).toBe("none")
  },
}

function StateSwitch() {
  const [state, setState] = React.useState<FaceState>("idle")
  return (
    <div className="grid justify-items-center gap-4">
      <PersonFace
        recipe={cast[6]}
        state={state}
        size={96}
        label={`Review, ${stateNames[state].toLowerCase()}`}
      />
      <SegmentedControl<FaceState>
        aria-label="State"
        size="compact"
        value={state}
        onValueChange={(next) => next && setState(next)}
      >
        {FACE_STATES.map((id) => (
          <SegmentedControlItem key={id} value={id}>
            {stateNames[id]}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </div>
  )
}

/* With `label` the face is an image with a name; the state moves the eyes and the mouth in place. */
export const SwitchingState: Story = {
  name: "Switching state",
  render: () => <StateSwitch />,
  play: async ({ canvas, canvasElement }) => {
    const face = canvas.getByRole("img", { name: "Review, idle" })
    await expect(face).not.toHaveAttribute("aria-hidden")
    await expect(face).toHaveAttribute("data-slot", "face")
    await userEvent.click(canvas.getByRole("radio", { name: "Done" }))
    await waitFor(() => expect(face).toHaveAttribute("data-state", "done"))
    await expect(face).toHaveAccessibleName("Review, done")
    await expect(shown(face, "smile")).toBe(true)
    await expect(facesIn(canvasElement)).toEqual([face])
  },
}
