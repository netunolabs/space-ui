import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import { Button } from "../ui/button"
import {
  type FaceRecipe,
  type FaceRecipeOf,
  faceSamples,
  faceText,
  parseFaceRecipe,
} from "./face"
import { FaceCreator, type FaceCreatorProps } from "./face-creator"

const paintings = sampleImages.map((image) => image.src)
const content: FaceRecipeOf<"masks"> = {
  v: 1,
  style: "masks",
  look: "soft",
  color: "saturn",
  seed: 52,
  shape: "half",
  facet: "diagonal-high",
  eyes: "cut",
}

const meta = {
  title: "Faces/Building/Face creator",
  component: FaceCreator,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: { value: content, onValueChange: fn(), seed: "Content" },
  render: (args) => <Harness {...args} />,
} satisfies Meta<typeof FaceCreator>

export default meta
type Story = StoryObj<typeof meta>

/* The story owns the value, as an app would, and still reports each change to the spy. */
function Harness({ value, onValueChange, ...props }: FaceCreatorProps) {
  const [recipe, setRecipe] = React.useState(value)
  return (
    <div className="mx-auto w-[60rem] max-w-full">
      <FaceCreator
        value={recipe}
        onValueChange={(next) => {
          setRecipe(next)
          onValueChange(next)
        }}
        {...props}
      />
    </div>
  )
}

type Spy = ReturnType<typeof fn>

const lastRecipe = (spy: unknown) => {
  const calls = (spy as Spy).mock.calls
  return calls.at(-1)?.[0] as FaceRecipe
}

const toolbar = (root: HTMLElement, name: string) =>
  within(root).getByRole("toolbar", { name })

export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const titles = canvas
      .getAllByRole("heading", { level: 3 })
      .map((heading) => heading.textContent)
    await expect(titles).toEqual([
      "Pattern",
      "Suggestions",
      "Shape",
      "Facet",
      "Eyes",
      "Color",
      "Look",
    ])
    const preview = canvasElement.querySelector(
      "[data-slot=face-creator-preview] [data-slot=face]",
    )
    await expect(preview?.getBoundingClientRect().width).toBe(96)
    await expect(canvas.getAllByRole("radio")).toHaveLength(8)
    const shape = toolbar(canvasElement, "Shape")
    await expect(within(shape).getAllByRole("button")).toHaveLength(8)
    await expect(
      within(shape).getByRole("button", { pressed: true }),
    ).toHaveAccessibleName(`Shape: ${faceText("shape", content.shape)}`)
  },
}

/* Every pick hands the app a whole recipe that parses back. */
export const ChoosingAnOption: Story = {
  name: "Choosing an option",
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Shape: Disc" }))
    const recipe = lastRecipe(args.onValueChange)
    await expect(parseFaceRecipe(recipe)).toEqual(recipe)
    await expect(recipe).toMatchObject({ style: "masks", shape: "disc" })
    await expect(
      canvas.getByRole("button", { name: "Shape: Disc" }),
    ).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(canvas.getByRole("button", { name: "Color: Tide" }))
    await expect(lastRecipe(args.onValueChange).color).toBe("tide")
    await userEvent.click(canvas.getByRole("button", { name: "Look: Black" }))
    await expect(lastRecipe(args.onValueChange).look).toBe("black")
  },
}

/* A locked part stays through Shuffle: every suggestion keeps it. */
export const Locks: Story = {
  name: "Locks keep a part",
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Shape: Sail" }))
    await userEvent.click(canvas.getByRole("button", { name: "Lock shape" }))
    await expect(
      canvas.getByRole("button", { name: "Lock shape" }),
    ).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(canvas.getByRole("button", { name: "Lock color" }))
    await userEvent.click(canvas.getByRole("button", { name: "Shuffle" }))
    const color = lastRecipe(args.onValueChange).color
    for (let index = 1; index <= 8; index++) {
      await userEvent.click(
        canvas.getByRole("button", { name: `Suggestion ${index}` }),
      )
      await expect(lastRecipe(args.onValueChange)).toMatchObject({
        shape: "sail",
        color,
      })
    }
  },
}

export const Undo: Story = {
  name: "Undo",
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const undo = canvas.getByRole("button", { name: "Undo" })
    await expect(undo).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(canvas.getByRole("button", { name: "Facet: Top" }))
    await userEvent.click(canvas.getByRole("button", { name: "Eyes: Dot" }))
    await userEvent.click(canvas.getByRole("button", { name: "Suggestion 3" }))
    await userEvent.click(undo)
    await expect(lastRecipe(args.onValueChange)).toMatchObject({
      facet: "top",
      eyes: "dot",
    })
    await userEvent.click(undo)
    undo.focus()
    await userEvent.keyboard("{Enter}")
    await expect(lastRecipe(args.onValueChange)).toEqual(content)
    await expect(undo).toHaveAttribute("aria-disabled", "true")
    await expect(undo).toHaveFocus()
  },
}

/* Another pattern keeps the color, and coming back finds the face left there. */
export const SwitchingPattern: Story = {
  name: "Switching the pattern",
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("button", { name: "Shape: Arch" }))
    await userEvent.click(
      canvas.getByRole("button", { name: "Pattern: Visors" }),
    )
    const visor = lastRecipe(args.onValueChange)
    await expect(visor).toMatchObject({ style: "visors", color: content.color })
    await expect(parseFaceRecipe(visor)).toBeDefined()
    await expect(toolbar(canvasElement, "Helmet")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Color: Mars" }))
    await userEvent.click(
      canvas.getByRole("button", { name: "Pattern: Masks" }),
    )
    await expect(lastRecipe(args.onValueChange)).toMatchObject({
      style: "masks",
      shape: "arch",
      color: "mars",
    })
  },
}

/* One Tab stop per row of options: the arrows move, Enter picks. */
export const Keyboard: Story = {
  name: "Keyboard",
  play: async ({ canvasElement, args }) => {
    const shape = toolbar(canvasElement, "Shape")
    const pressed = within(shape).getByRole("button", { pressed: true })
    const stops = within(shape)
      .getAllByRole("button")
      .filter((button) => button.tabIndex === 0)
    await expect(stops).toEqual([pressed])
    pressed.focus()
    await userEvent.keyboard("{Home}")
    const first = within(shape).getByRole("button", { name: "Shape: Shield" })
    await expect(first).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}")
    const disc = within(shape).getByRole("button", { name: "Shape: Disc" })
    await expect(disc).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(lastRecipe(args.onValueChange)).toMatchObject({
      shape: "disc",
    })
    await userEvent.tab()
    const canvas = within(canvasElement)
    await expect(
      canvas.getByRole("button", { name: "Lock facet" }),
    ).toHaveFocus()
    await userEvent.tab()
    const facet = toolbar(canvasElement, "Facet")
    await expect(
      within(facet).getByRole("button", { pressed: true }),
    ).toHaveFocus()
  },
}

const bands: FaceRecipeOf<"phases"> = {
  v: 1,
  style: "phases",
  look: "soft",
  color: "nebula",
  seed: 37,
  angle: 40,
  symbol: "bands",
  variant: 3,
}

/* A symbol with fewer variants moves the variant to its last one; a symbol with one hides the row. */
export const PhaseVariants: Story = {
  name: "Phase variants",
  args: { value: bands, styles: ["phases"] },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await expect(
      within(toolbar(canvasElement, "Variant")).getAllByRole("button"),
    ).toHaveLength(4)
    await userEvent.click(canvas.getByRole("button", { name: "Symbol: Ring" }))
    await expect(lastRecipe(args.onValueChange)).toMatchObject({
      symbol: "ring",
      variant: 1,
    })
    await expect(
      within(toolbar(canvasElement, "Variant")).getAllByRole("button"),
    ).toHaveLength(2)
    await userEvent.click(
      canvas.getByRole("button", { name: "Symbol: Echoes" }),
    )
    await expect(lastRecipe(args.onValueChange)).toMatchObject({ variant: 0 })
    await expect(canvas.queryByRole("toolbar", { name: "Variant" })).toBeNull()
    await expect(canvas.queryByRole("heading", { name: "Pattern" })).toBeNull()
  },
}

export const Runes: Story = {
  name: "Runes",
  args: {
    value: {
      v: 1,
      style: "runes",
      look: "soft",
      color: "tide",
      seed: 25,
      sign: 4,
    },
    styles: ["runes"],
  },
  play: async ({ canvasElement, args }) => {
    const signs = toolbar(canvasElement, "Sign")
    await expect(within(signs).getAllByRole("button")).toHaveLength(164)
    await userEvent.click(
      within(signs).getByRole("button", { name: "Sign: 77" }),
    )
    await expect(lastRecipe(args.onValueChange)).toMatchObject({ sign: 76 })
    await waitFor(() =>
      expect(
        within(signs).getByRole("button", { name: "Sign: 77" }),
      ).toHaveAttribute("aria-pressed", "true"),
    )
  },
}

/* With images, the painting look and a row of paintings appear. */
export const Paintings: Story = {
  name: "Paintings",
  args: { paintings: paintings.slice(0, 6) },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole("heading", { name: "Painting" })).toBeNull()
    await userEvent.click(
      canvas.getByRole("button", { name: "Look: Painting" }),
    )
    await expect(lastRecipe(args.onValueChange)).toMatchObject({
      look: "painting",
      painting: 0,
    })
    const row = toolbar(canvasElement, "Painting")
    await userEvent.click(
      within(row).getByRole("button", { name: "Painting: 4" }),
    )
    await expect(lastRecipe(args.onValueChange).painting).toBe(3)
  },
}

const palette = ["uranus", "tide", "aurora"] as const

/* Fewer colors on offer: the swatches and the suggestions keep to them, the three colors of an orb too. */
export const SomeColors: Story = {
  name: "Some colors",
  args: {
    value: faceSamples("people")[5],
    styles: ["people", "orbs"],
    hues: palette,
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const swatches = within(toolbar(canvasElement, "Color")).getAllByRole(
      "button",
    )
    await expect(swatches).toHaveLength(3)
    const pickEach = async (hues: (r: FaceRecipe) => unknown[]) => {
      for (let index = 1; index <= 8; index++) {
        await userEvent.click(
          canvas.getByRole("button", { name: `Suggestion ${index}` }),
        )
        for (const hue of hues(lastRecipe(args.onValueChange)))
          await expect(palette).toContain(hue)
      }
    }
    await pickEach((face) => [face.color])
    await userEvent.click(canvas.getByRole("button", { name: "Pattern: Orbs" }))
    await pickEach((face) => {
      const orb = face as FaceRecipeOf<"orbs">
      return [orb.color, orb.second, orb.third]
    })
  },
}

/* A face in a pattern not on offer still gets the row, to move it into the workspace's pattern. */
export const OutsideThePatterns: Story = {
  name: "Outside the patterns on offer",
  args: { styles: ["people"] },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(
      canvas.getByRole("button", { name: "Pattern: People" }),
    )
    await expect(lastRecipe(args.onValueChange)).toMatchObject({
      style: "people",
      color: content.color,
    })
    await expect(
      canvas.queryByRole("button", { name: "Pattern: People" }),
    ).toBeNull()
  },
}

/* One creator for several agents: another agent's face starts afresh, so Undo never writes one face into another. */
function TwoAgents({ value, onValueChange, ...props }: FaceCreatorProps) {
  const [faces, setFaces] = React.useState([value, faceSamples("masks")[1]])
  const [agent, setAgent] = React.useState(0)
  return (
    <div className="mx-auto grid w-[60rem] max-w-full justify-items-start gap-4">
      <Button variant="outline" onClick={() => setAgent((at) => 1 - at)}>
        Next agent
      </Button>
      <FaceCreator
        value={faces[agent]}
        onValueChange={(next) => {
          setFaces((all) => all.map((face, at) => (at === agent ? next : face)))
          onValueChange(next)
        }}
        {...props}
      />
    </div>
  )
}

export const AnotherAgent: Story = {
  name: "Another agent",
  render: (args) => <TwoAgents {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const undo = canvas.getByRole("button", { name: "Undo" })
    await userEvent.click(canvas.getByRole("button", { name: "Facet: Top" }))
    await expect(undo).not.toHaveAttribute("aria-disabled", "true")
    await userEvent.click(canvas.getByRole("button", { name: "Next agent" }))
    await expect(undo).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(canvas.getByRole("button", { name: "Eyes: Dot" }))
    await userEvent.click(undo)
    await expect(lastRecipe(args.onValueChange)).toEqual(
      faceSamples("masks")[1],
    )
  },
}

/* On a narrow screen the preview sits above the options, in one column. */
export const Narrow: Story = {
  name: "Narrow",
  args: { value: faceSamples("worlds")[2] },
  render: (args) => (
    <div className="w-80">
      <Harness {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const preview = canvasElement.querySelector(
      "[data-slot=face-creator-preview]",
    )
    const section = canvasElement.querySelector(
      "[data-slot=face-creator-section]",
    )
    const below =
      (section?.getBoundingClientRect().top ?? 0) >=
      (preview?.getBoundingClientRect().bottom ?? 0)
    await expect(below).toBe(true)
    const shape = within(toolbar(canvasElement, "Shape")).getAllByRole("button")
    await expect(shape[4].getBoundingClientRect().top).toBeGreaterThan(
      shape[3].getBoundingClientRect().top,
    )
  },
}
