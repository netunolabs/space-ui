import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, within } from "storybook/test"

import { FACE_STATES } from "./face-recipe"
import { faceSamples } from "./face-recipe.samples"
import { PlanetFace } from "./planet-face"

const samples = faceSamples("planets")
const [first] = samples

const meta = {
  title: "Faces/Patterns/Planets",
  component: PlanetFace,
  tags: ["autodocs"],
  args: { recipe: first, size: 64 },
  argTypes: {
    state: { control: "select", options: FACE_STATES },
    size: { control: "select", options: [16, 20, 24, 32, 40, 64, 96] },
  },
} satisfies Meta<typeof PlanetFace>

export default meta
type Story = StoryObj<typeof meta>

const facesIn = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>("[data-slot=face]"),
]

const part = (face: HTMLElement, selector: string) => {
  const found = face.querySelector(selector)
  if (!found) throw new Error(`The face has no ${selector}.`)
  return found
}

const planetOf = (face: HTMLElement) => part(face, "[data-slot=face-planet]")
const cratersOf = (face: HTMLElement) => part(face, "[data-part=craters]")

/* Decorative by default: the agent's name goes beside it. */
export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    const [face] = facesIn(canvasElement)
    await expect(face).toHaveAttribute("data-style", "planets")
    await expect(face).toHaveAttribute("data-look", first.look)
    await expect(face).toHaveAttribute("aria-hidden", "true")
    await expect(face.getBoundingClientRect().width).toBe(64)
    await expect(cratersOf(face).querySelectorAll("circle")).toHaveLength(2)
  },
}

export const Gallery: Story = {
  name: "Samples",
  render: () => (
    <div className="grid w-fit grid-cols-4 gap-4">
      {samples.map((recipe) => (
        <PlanetFace key={recipe.seed} recipe={recipe} size={72} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(facesIn(canvasElement)).toHaveLength(8)
  },
}

/* The planet turns while it thinks and works; wait, done and error also get the badge. */
export const States: Story = {
  name: "Every state",
  render: () => (
    <div className="grid w-fit grid-cols-4 gap-4 text-xs text-muted-foreground">
      {FACE_STATES.map((state) => (
        <figure key={state} className="grid gap-1.5">
          <PlanetFace recipe={first} state={state} size={72} />
          <figcaption>{state}</figcaption>
        </figure>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const faces = facesIn(canvasElement)
    const running = faces
      .filter(
        (face) =>
          getComputedStyle(cratersOf(face)).animationPlayState === "running",
      )
      .map((face) => face.dataset.state)
    await expect(running).toEqual(["work"])
    await expect(getComputedStyle(planetOf(faces[4])).animationName).toBe(
      "face-planet-breath",
    )
    const badges = canvasElement.querySelectorAll("[data-slot=face-badge]")
    await expect(badges).toHaveLength(3)
  },
}

/* `free` is a round planet, and `square` fills a rounded square. */
export const Looks: Story = {
  name: "Looks",
  render: () => (
    <div className="grid w-fit grid-cols-3 gap-4">
      {samples
        .slice(0, 4)
        .flatMap((recipe) =>
          (["tile", "free", "square"] as const).map((look) => (
            <PlanetFace
              key={`${recipe.seed}-${look}`}
              recipe={{ ...recipe, look }}
              size={72}
            />
          )),
        )}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [tile, free, square] = facesIn(canvasElement).map((face) => ({
      face,
      planet: planetOf(face),
    }))
    await expect(free.planet.getBoundingClientRect().width).toBeGreaterThan(
      tile.planet.getBoundingClientRect().width,
    )
    await expect(square.planet.getBoundingClientRect().width).toBe(72)
    await expect(getComputedStyle(square.planet).borderRadius).toBe("22.4%")
    await expect(getComputedStyle(square.face).backgroundColor).toBe(
      "rgba(0, 0, 0, 0)",
    )
  },
}

const sizes = [16, 20, 24, 32, 40, 64, 96] as const

export const Sizes: Story = {
  name: "Sizes",
  render: () => (
    <div className="flex items-end gap-4">
      {sizes.map((size) => (
        <PlanetFace key={size} recipe={samples[1]} size={size} state="wait" />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const widths = facesIn(canvasElement).map(
      (face) => face.getBoundingClientRect().width,
    )
    await expect(widths).toEqual([...sizes])
  },
}

/* One frame, no motion: for option buttons and long lists. */
export const Still: Story = {
  name: "Still",
  args: { state: "work", still: true },
  play: async ({ canvasElement }) => {
    const [face] = facesIn(canvasElement)
    await expect(getComputedStyle(cratersOf(face)).animationName).toBe("none")
  },
}

export const WithLabel: Story = {
  name: "With a label",
  args: { label: "Paid media" },
  play: async ({ canvasElement }) => {
    const face = within(canvasElement).getByRole("img", { name: "Paid media" })
    await expect(face).toHaveAttribute("data-slot", "face")
  },
}
