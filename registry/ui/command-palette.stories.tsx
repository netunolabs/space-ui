import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconFile, IconMessage, IconPlus } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { Button } from "./button"
import { CommandPalette, type CommandPaletteProps } from "./command-palette"

const groups = [
  {
    id: "conversations",
    label: "Conversations",
    items: [
      { value: "ana", label: "Ana Ribeiro", hint: "Design" },
      { value: "holiday", label: "Holiday campaign", hint: "4 people" },
    ].map((item) => ({ ...item, icon: <IconMessage stroke={1.75} /> })),
  },
  {
    id: "files",
    label: "Files",
    items: [
      { value: "guide", label: "Brand guide.pdf", hint: "Brand" },
      { value: "cafe", label: "Café photos", hint: "Shoots" },
    ].map((item) => ({ ...item, icon: <IconFile stroke={1.75} /> })),
  },
]

type StoryProps = Omit<CommandPaletteProps, "open" | "onOpenChange">

function Palette(props: StoryProps) {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Search
      </Button>
      <CommandPalette {...props} open={open} onOpenChange={setOpen} />
    </>
  )
}

const meta = {
  title: "Components/Command palette",
  component: CommandPalette,
  tags: ["autodocs"],
  args: {
    open: false,
    onOpenChange: fn(),
    onSelect: fn(),
    groups,
    title: "Search everything",
  },
  render: ({ open: _, onOpenChange: __, ...props }) => <Palette {...props} />,
} satisfies Meta<typeof CommandPalette>

export default meta
type Story = StoryObj<typeof meta>

async function openPalette(canvasElement: HTMLElement) {
  await userEvent.click(within(canvasElement).getByRole("button"))
  const dialog = await screen.findByRole("dialog", {
    name: "Search everything",
  })
  await waitFor(() => expect(dialog).toBeVisible())
  return within(dialog)
}

export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    const palette = await openPalette(canvasElement)
    await waitFor(() => expect(palette.getByRole("combobox")).toHaveFocus())
    await expect(palette.getAllByRole("option")).toHaveLength(4)
  },
}

/* Accents and case don't count, and Enter runs the highlighted result. */
export const Searching: Story = {
  name: "Searching",
  play: async ({ canvasElement, args }) => {
    const palette = await openPalette(canvasElement)
    await userEvent.type(palette.getByRole("combobox"), "cafe")
    await waitFor(() => expect(palette.getAllByRole("option")).toHaveLength(1))
    await userEvent.keyboard("{Enter}")
    await expect(args.onSelect).toHaveBeenCalledWith("cafe")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  },
}

export const NoResults: Story = {
  name: "No results",
  play: async ({ canvasElement }) => {
    const palette = await openPalette(canvasElement)
    await userEvent.type(palette.getByRole("combobox"), "zzz")
    await expect(await palette.findByText("No results found.")).toBeVisible()
  },
}

function CreatePalette(props: StoryProps) {
  const [query, setQuery] = React.useState("")
  const create = {
    id: "create",
    items: [
      {
        value: "create",
        label: `New conversation: ${query}`,
        icon: <IconPlus stroke={1.75} />,
        keywords: [query],
      },
    ],
  }
  return (
    <Palette
      {...props}
      groups={query.trim() ? [...groups, create] : groups}
      query={query}
      onQueryChange={setQuery}
      closeOnSelect={false}
    />
  )
}

/* The query in the `keywords` keeps the action in view for any text. */
export const CreateFromQuery: Story = {
  name: "An action from the query",
  render: ({ open: _, onOpenChange: __, ...props }) => (
    <CreatePalette {...props} />
  ),
  play: async ({ canvasElement, args }) => {
    const palette = await openPalette(canvasElement)
    await userEvent.type(palette.getByRole("combobox"), "Launch")
    const option = await palette.findByRole("option", {
      name: /New conversation: Launch/,
    })
    await userEvent.click(option)
    await expect(args.onSelect).toHaveBeenCalledWith("create")
    await expect(screen.getByRole("dialog")).toBeVisible()
  },
}
