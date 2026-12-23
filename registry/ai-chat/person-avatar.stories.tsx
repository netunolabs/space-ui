import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, waitFor } from "storybook/test"

import { OrbFace } from "@/components/ui/faces/orb-face"
import { sampleImages } from "../.storybook/samples"
import { PersonAvatar } from "./person-avatar"

const meta = {
  title: "AI Chat/Base/Person avatar",
  component: PersonAvatar,
  tags: ["autodocs"],
  args: { name: "Ana Ribeiro", size: 16 },
  argTypes: {
    size: { control: "select", options: [14, 16, 20, 24, 28, 32, 40] },
    initials: { control: "inline-radio", options: [1, 2] },
    shape: { control: "inline-radio", options: ["circle", "square"] },
    tone: { control: "select", options: ["neutral", "tint", "brand"] },
    hue: {
      control: "select",
      options: [
        undefined,
        "uranus",
        "tide",
        "nebula",
        "saturn",
        "aurora",
        "mars",
      ],
    },
  },
} satisfies Meta<typeof PersonAvatar>

export default meta
type Story = StoryObj<typeof meta>

const avatarsIn = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>("[data-slot=person-avatar]"),
]

/* The initials of the name; decorative, because the name is always next to it. */
export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    const [avatar] = avatarsIn(canvasElement)
    await expect(avatar).toHaveTextContent("AR")
    await expect(avatar).toHaveAttribute("aria-hidden", "true")
    await expect(avatar.getBoundingClientRect().width).toBe(16)
  },
}

const sizes = [14, 16, 20, 24, 28, 32, 40] as const

/* 14px in the message, 16px in the request and the composer, 20px on the screen, 28px in the comment. */
export const Sizes: Story = {
  name: "Sizes",
  render: () => (
    <div className="flex items-end gap-4">
      {sizes.map((size) => (
        <div
          key={size}
          className="grid justify-items-center gap-1 text-xs text-muted-foreground"
        >
          <PersonAvatar name="Nina Souza" size={size} />
          {size}px
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const widths = avatarsIn(canvasElement).map(
      (avatar) => avatar.getBoundingClientRect().width,
    )
    await expect(widths).toEqual([...sizes])
  },
}

const people = [
  { name: "Ana Ribeiro", expected: "AR" },
  { name: "Marcos", expected: "M" },
  { name: "@lumicosmetics", expected: "L" },
  { name: "Lu", expected: "LU" },
]

/* With the name next to it: "Waiting for Ana", the author of a comment. */
export const WithName: Story = {
  name: "With the name next to it",
  render: () => (
    <ul className="grid gap-2 text-sm">
      {people.map((person) => (
        <li key={person.name} className="flex items-center gap-2">
          <PersonAvatar name={person.name} />
          <span>{person.name}</span>
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    await expect(avatarsIn(canvasElement).map((a) => a.textContent)).toEqual(
      people.map((person) => person.expected),
    )
  },
}

/* With `hue`, the 18% background in an agent's color: the brand account in a comment. */
export const Tinted: Story = {
  name: "With color",
  render: () => (
    <div className="flex items-center gap-2 text-sm">
      <PersonAvatar name="Lumi Cosmetics" size={28} hue="mars" />
      <span className="font-medium">@lumicosmetics</span>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [avatar] = avatarsIn(canvasElement)
    await expect(avatar).toHaveTextContent("LC")
    await expect(avatar.style.getPropertyValue("--agent")).toBe("var(--mars)")
  },
}

/* A single letter, as in the 14px mention pill: the first name is enough. */
export const OneInitial: Story = {
  name: "One initial",
  render: () => (
    <ul className="grid gap-2 text-sm">
      {people.map((person) => (
        <li key={person.name} className="flex items-center gap-2">
          <PersonAvatar
            name={person.name}
            size={14}
            initials={1}
            className="bg-input text-foreground"
          />
          <span>{person.name}</span>
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    await expect(avatarsIn(canvasElement).map((a) => a.textContent)).toEqual([
      "A",
      "M",
      "L",
      "L",
    ])
  },
}

const brands = [
  { name: "Lumi Cosmetics", hue: "mars" },
  { name: "Sea Salt Studio", hue: "tide" },
  { name: "Bravo Coffee", hue: "uranus" },
] as const

/* A brand's fallback logo: square, in the full color and with the white letter. */
export const BrandSquare: Story = {
  name: "Brand logo",
  render: () => (
    <ul className="grid gap-2 text-sm">
      {brands.map((brand) => (
        <li key={brand.name} className="flex items-center gap-2">
          <PersonAvatar
            name={brand.name}
            hue={brand.hue}
            tone="brand"
            shape="square"
            initials={1}
            size={14}
          />
          <PersonAvatar
            name={brand.name}
            hue={brand.hue}
            tone="brand"
            shape="square"
            initials={1}
            size={16}
          />
          <span>{brand.name}</span>
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const avatars = avatarsIn(canvasElement)
    await expect(avatars.map((a) => a.textContent)).toEqual([
      "L",
      "L",
      "S",
      "S",
      "B",
      "B",
    ])
    const [small, large] = avatars
    await expect(small).toHaveAttribute("data-shape", "square")
    await expect(getComputedStyle(small).borderRadius).toBe("4px")
    await expect(getComputedStyle(small).color).toBe("rgb(255, 255, 255)")
    await expect(getComputedStyle(small).fontSize).toBe("9px")
    await expect(getComputedStyle(large).fontSize).toBe("10px")
    await expect(getComputedStyle(small).backgroundColor).toBe(
      getComputedStyle(large).backgroundColor,
    )
    await expect(small.style.getPropertyValue("--agent")).toBe("var(--mars)")
  },
}

/* The photo covers the initials; a broken one leaves them in view. */
export const Photo: Story = {
  name: "With a photo",
  render: () => (
    <div className="flex items-center gap-3">
      <PersonAvatar name="Ana Ribeiro" size={32} image={sampleImages[0].src} />
      <PersonAvatar
        name="Ana Ribeiro"
        size={32}
        image="data:image/png;base64,broken"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [photo, broken] = avatarsIn(canvasElement)
    await waitFor(() => expect(photo.querySelector("img")).toBeVisible())
    await waitFor(() => expect(broken).toHaveTextContent("AR"))
    await expect(photo.getBoundingClientRect().width).toBe(32)
  },
}

/* The face goes over the photo and the initials, clipped to the circle or the square. */
export const Face: Story = {
  name: "With a face",
  render: () => (
    <div className="flex items-center gap-3">
      {(["circle", "square"] as const).map((shape) => (
        <PersonAvatar
          key={shape}
          name="Ana Ribeiro"
          size={40}
          shape={shape}
          face={
            <OrbFace
              recipe={{
                v: 1,
                style: "orbs",
                look: shape === "circle" ? "free" : "square",
                color: "nebula",
                second: "saturn",
                third: "tide",
                seed: 7,
              }}
              size={40}
            />
          }
        />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const avatar of avatarsIn(canvasElement)) {
      const face = avatar.querySelector("[data-slot=face]")
      await expect(face?.getBoundingClientRect().width).toBe(40)
      await expect(avatar).not.toHaveTextContent("AR")
    }
  },
}
