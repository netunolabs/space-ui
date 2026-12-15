import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import { PersonAvatar } from "./person-avatar"

const meta = {
  title: "AI Chat/Base/Avatar de pessoa",
  component: PersonAvatar,
  tags: ["autodocs"],
  args: { name: "Ana Ribeiro", size: 16 },
  argTypes: {
    size: { control: "select", options: [14, 16, 20, 24, 28] },
    initials: { control: "inline-radio", options: [1, 2] },
    shape: { control: "inline-radio", options: ["circle", "square"] },
    tone: { control: "select", options: ["neutral", "tint", "brand"] },
    hue: {
      control: "select",
      options: [
        undefined,
        "netuno",
        "mare",
        "nebulosa",
        "saturno",
        "aurora",
        "marte",
      ],
    },
  },
} satisfies Meta<typeof PersonAvatar>

export default meta
type Story = StoryObj<typeof meta>

const avatarsIn = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>("[data-slot=person-avatar]"),
]

/* As iniciais do nome; decorativo, porque o nome vem sempre ao lado. */
export const Default: Story = {
  name: "Padrão",
  play: async ({ canvasElement }) => {
    const [avatar] = avatarsIn(canvasElement)
    await expect(avatar).toHaveTextContent("AR")
    await expect(avatar).toHaveAttribute("aria-hidden", "true")
    await expect(avatar.getBoundingClientRect().width).toBe(16)
  },
}

const sizes = [14, 16, 20, 24, 28] as const

/* 14px na mensagem, 16px no pedido e no composer, 20px na tela, 28px no comentário. */
export const Sizes: Story = {
  name: "Tamanhos",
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
  { name: "@lumicosmeticos", expected: "L" },
  { name: "Lu", expected: "LU" },
]

/* Com o nome ao lado: "Aguardando Ana", o autor de um comentário. */
export const WithName: Story = {
  name: "Com o nome ao lado",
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

/* Com `hue`, o fundo de 18% na cor de um agente: a conta da marca num comentário. */
export const Tinted: Story = {
  name: "Com cor",
  render: () => (
    <div className="flex items-center gap-2 text-sm">
      <PersonAvatar name="Lumi Cosméticos" size={28} hue="marte" />
      <span className="font-medium">@lumicosmeticos</span>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [avatar] = avatarsIn(canvasElement)
    await expect(avatar).toHaveTextContent("LC")
    await expect(avatar.style.getPropertyValue("--agent")).toBe("var(--marte)")
  },
}

/* Uma letra só, como na pílula de menção de 14px: o primeiro nome basta. */
export const OneInitial: Story = {
  name: "Uma inicial",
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
  { name: "Lumi Cosméticos", hue: "marte" },
  { name: "Ateliê Flor de Sal", hue: "mare" },
  { name: "Bravo Café", hue: "netuno" },
] as const

/* O logo de reserva de uma marca: quadrado, na cor cheia e com a letra branca. */
export const BrandSquare: Story = {
  name: "Logo de marca",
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
      "A",
      "A",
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
    await expect(small.style.getPropertyValue("--agent")).toBe("var(--marte)")
  },
}
