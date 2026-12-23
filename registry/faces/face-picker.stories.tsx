import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, userEvent, within } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import { Field, FieldDescription, FieldLabel } from "../ui/field"
import {
  FacePicker,
  type FacePickerProps,
  type FacePickerValue,
} from "./face-picker"

const paintings = sampleImages.map((image) => image.src)

const meta = {
  title: "Faces/Building/Face picker",
  component: FacePicker,
  tags: ["autodocs"],
  args: { value: { style: "masks", look: "soft" }, onValueChange: fn() },
  render: (args) => <Harness {...args} />,
} satisfies Meta<typeof FacePicker>

export default meta
type Story = StoryObj<typeof meta>

function Harness({ value, onValueChange, ...props }: FacePickerProps) {
  const [current, setCurrent] = React.useState(value)
  return (
    <div className="w-[36rem] max-w-full">
      <FacePicker
        value={current}
        onValueChange={(next) => {
          setCurrent(next)
          onValueChange(next)
        }}
        {...props}
      />
    </div>
  )
}

const lastValue = (spy: unknown) =>
  (spy as ReturnType<typeof fn>).mock.calls.at(-1)?.[0] as FacePickerValue

const facesOf = (option: Element | null) => [
  ...(option?.querySelectorAll<HTMLElement>("[data-slot=face]") ?? []),
]

export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const group = canvas.getByRole("radiogroup", { name: "Pattern" })
    const names = within(group)
      .getAllByRole("radio")
      .map((radio) => radio.getAttribute("aria-label"))
    await expect(names.filter(Boolean)).toEqual([
      "Masks",
      "Runes",
      "Phases",
      "People",
      "Orbs",
      "Worlds",
      "Visors",
      "Natives",
      "Planets",
    ])
    const masks = canvas.getByRole("radio", { name: "Masks" })
    await expect(masks).toBeChecked()
    await expect(masks).toHaveAccessibleDescription(/two straight cuts/)
    await expect(facesOf(masks)).toHaveLength(4)
    await expect(
      facesOf(masks).every((f) => f.hasAttribute("data-still")),
    ).toBe(true)
    const looks = canvas.getByRole("radiogroup", { name: "Masks: Look" })
    await expect(within(looks).getAllByRole("radio")).toHaveLength(3)
    await expect(canvas.getAllByRole("radiogroup")).toHaveLength(2)
  },
}

/* Another pattern keeps the look when it has it: Black stays on Runes, People fall back to Soft. */
export const ChoosingAPattern: Story = {
  name: "Choosing a pattern",
  args: { value: { style: "masks", look: "black" } },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("radio", { name: "Runes" }))
    await expect(lastValue(args.onValueChange)).toEqual({
      style: "runes",
      look: "black",
    })
    await userEvent.click(canvas.getByRole("radio", { name: "People" }))
    await expect(lastValue(args.onValueChange)).toEqual({
      style: "people",
      look: "soft",
    })
    await userEvent.click(canvas.getByRole("radio", { name: "Visors" }))
    await expect(lastValue(args.onValueChange)).toEqual({
      style: "visors",
      look: "tile",
    })
    const looks = canvas.getByRole("radiogroup", { name: "Visors: Look" })
    await expect(within(looks).getAllByRole("radio")).toHaveLength(2)
  },
}

export const ChoosingALook: Story = {
  name: "Choosing a look",
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole("radio", { name: "Color" }))
    await expect(lastValue(args.onValueChange)).toEqual({
      style: "masks",
      look: "color",
    })
    const faces = facesOf(canvas.getByRole("radio", { name: "Masks" }))
    await expect(faces.every((face) => face.dataset.look === "color")).toBe(
      true,
    )
  },
}

/* Arrows move between patterns, Tab reaches the looks of the chosen one. */
export const Keyboard: Story = {
  name: "Keyboard",
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.tab()
    await expect(canvas.getByRole("radio", { name: "Masks" })).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}")
    const runes = canvas.getByRole("radio", { name: "Runes" })
    await expect(runes).toHaveFocus()
    await expect(runes).toBeChecked()
    await expect(lastValue(args.onValueChange).style).toBe("runes")
    await userEvent.tab()
    await expect(canvas.getByRole("radio", { name: "Soft" })).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(lastValue(args.onValueChange)).toEqual({
      style: "runes",
      look: "color",
    })
  },
}

/* With images the painting look is on offer too; the previews show the state the app asks for. */
export const WithPaintings: Story = {
  name: "With paintings and a state",
  args: {
    value: { style: "phases", look: "painting" },
    paintings,
    state: "work",
    styles: ["phases", "masks", "worlds"],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      canvas.getAllByRole("radio", { name: /^(Phases|Masks|Worlds)$/ }),
    ).toHaveLength(3)
    const phases = facesOf(canvas.getByRole("radio", { name: "Phases" }))
    await expect(phases.every((face) => face.dataset.state === "work")).toBe(
      true,
    )
    await expect(phases[0].style.getPropertyValue("--face-painting")).toContain(
      "url(",
    )
    await expect(canvas.getByRole("radio", { name: "Painting" })).toBeChecked()
  },
}

/* On a narrow screen the faces drop under the name. */
export const Narrow: Story = {
  name: "Narrow",
  render: (args) => (
    <div className="w-72">
      <Harness {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const masks = within(canvasElement).getByRole("radio", { name: "Masks" })
    const [face] = facesOf(masks)
    const name = within(masks).getByText("Masks")
    await expect(face.getBoundingClientRect().top).toBeGreaterThan(
      name.getBoundingClientRect().bottom,
    )
  },
}

/* Inside the app's Field the patterns take its label and description; the looks keep their own name and id. */
export const InAField: Story = {
  name: "In a field",
  render: (args) => (
    <Field className="w-[36rem] max-w-full">
      <FieldLabel>Agent faces</FieldLabel>
      <Harness {...args} />
      <FieldDescription>
        New agents get a face in this pattern.
      </FieldDescription>
    </Field>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const [patterns, looks] = canvas.getAllByRole("radiogroup")
    await expect(patterns).toHaveAccessibleName("Agent faces")
    await expect(patterns).toHaveAccessibleDescription(/New agents/)
    await expect(looks).toHaveAccessibleName("Masks: Look")
    await expect(looks).not.toHaveAccessibleDescription(/New agents/)
    await expect(looks.id).not.toBe(patterns.id)
  },
}
