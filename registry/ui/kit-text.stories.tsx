import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, within } from "storybook/test"

import { defineText, KitTextProvider, translate, useKitText } from "./kit-text"

const uploadText = defineText({
  title: "Files",
  drop: "Drop a file here",
  count: (count: number) => `${count} files`,
})

function Upload() {
  const words = useKitText(uploadText)
  return (
    <section
      aria-label={words.title}
      className="grid w-72 gap-1 rounded-xl border p-4 text-sm"
    >
      <p className="font-medium">{words.drop}</p>
      <p className="text-muted-foreground">{words.count(3)}</p>
    </section>
  )
}

const portuguese = [
  translate(uploadText, {
    title: "Arquivos",
    drop: "Solte um arquivo aqui",
    count: (count) => `${count} arquivos`,
  }),
]

const shorter = [translate(uploadText, { drop: "Solte aqui" })]

const meta = {
  title: "Components/Kit text",
  component: KitTextProvider,
  tags: ["autodocs"],
  args: { texts: portuguese, children: <Upload /> },
} satisfies Meta<typeof KitTextProvider>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole("region", { name: "Arquivos" })).toBeVisible()
    await expect(canvas.getByText("3 arquivos")).toBeVisible()
  },
}

export const WithoutProvider: Story = {
  name: "Without a provider",
  render: () => <Upload />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("Drop a file here")).toBeVisible()
    await expect(canvas.getByText("3 files")).toBeVisible()
  },
}

/* The inner list wins where it has a text, and the outer one keeps the rest. */
export const Nested: Story = {
  name: "Nested",
  args: {
    children: (
      <KitTextProvider texts={shorter}>
        <Upload />
      </KitTextProvider>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("Solte aqui")).toBeVisible()
    await expect(canvas.getByText("3 arquivos")).toBeVisible()
  },
}
