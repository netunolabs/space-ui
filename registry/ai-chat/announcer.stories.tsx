import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"

import { type Announce, AnnouncerContext, useAnnouncer } from "./announcer"

const meta = {
  title: "AI Chat/Base/Announcer",
  tags: ["autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

function SaveDraft() {
  const { announce, region } = useAnnouncer()
  return (
    <>
      <Button variant="outline" onClick={() => announce("Draft saved")}>
        Save draft
      </Button>
      {region}
    </>
  )
}

const regionOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=announcer]")

/* Without context, the hook mounts its own `polite` region and the text leaves by itself after 2 s. */
export const Default: Story = {
  name: "Without context",
  render: () => <SaveDraft />,
  play: async ({ canvas, canvasElement }) => {
    const region = regionOf(canvasElement)
    await expect(region).toHaveAttribute("role", "status")
    await expect(region).toHaveAttribute("aria-live", "polite")
    await expect(region).toHaveClass("sr-only")
    await expect(region).toBeEmptyDOMElement()
    await userEvent.click(canvas.getByRole("button", { name: "Save draft" }))
    await expect(region).toHaveTextContent("Draft saved")
    await waitFor(() => expect(region).toBeEmptyDOMElement(), {
      timeout: 3000,
    })
  },
}

/* The same text twice swaps the region's node: screen readers read it again. */
export const Repeated: Story = {
  name: "The same text again",
  render: () => <SaveDraft />,
  play: async ({ canvas, canvasElement }) => {
    const region = regionOf(canvasElement)
    const save = canvas.getByRole("button", { name: "Save draft" })
    await userEvent.click(save)
    const first = region?.firstElementChild
    await expect(first).toHaveTextContent("Draft saved")
    await userEvent.click(save)
    const second = region?.firstElementChild
    await expect(second).toHaveTextContent("Draft saved")
    await expect(second).not.toBe(first)
    await expect(first).not.toBeInTheDocument()
    await expect(region?.childElementCount).toBe(1)
  },
}

function SaveOrClear() {
  const { announce, region } = useAnnouncer()
  return (
    <div className="flex gap-2">
      <Button variant="outline" onClick={() => announce("Draft saved")}>
        Save draft
      </Button>
      <Button variant="outline" onClick={() => announce("")}>
        Clear the region
      </Button>
      {region}
    </div>
  )
}

/* Without context, empty text clears the region right away, without waiting 2 s; the next announcement is read as usual. */
export const EmptyText: Story = {
  name: "Empty text clears the region",
  render: () => <SaveOrClear />,
  play: async ({ canvas, canvasElement }) => {
    const region = regionOf(canvasElement)
    const save = canvas.getByRole("button", { name: "Save draft" })
    await userEvent.click(save)
    await expect(region).toHaveTextContent("Draft saved")
    await userEvent.click(
      canvas.getByRole("button", { name: "Clear the region" }),
    )
    await expect(region).toBeEmptyDOMElement()
    await userEvent.click(save)
    await expect(region).toHaveTextContent("Draft saved")
  },
}

type Heard = { id: number; text: string }

/* With `AnnouncerContext`, the app's region speaks (never getting empty text) and the hook mounts none; a non-function return undoes nothing. */
export const WithContext: Story = {
  name: "With context",
  render: function Render() {
    const [heard, setHeard] = React.useState<Heard[]>([])
    const queue = React.useRef<string[]>([])
    const announce = React.useCallback<Announce>((text) => {
      setHeard((list) => [...list, { id: list.length, text }])
      return queue.current.push(text)
    }, [])
    return (
      <AnnouncerContext.Provider value={announce}>
        <div className="flex w-72 flex-col items-start gap-3">
          <SaveOrClear />
          <ol
            aria-label="App announcements"
            className="w-full space-y-1 text-sm text-muted-foreground"
          >
            {heard.map((item) => (
              <li key={item.id}>{item.text}</li>
            ))}
          </ol>
        </div>
      </AnnouncerContext.Provider>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(regionOf(canvasElement)).toBeNull()
    const save = canvas.getByRole("button", { name: "Save draft" })
    await userEvent.click(save)
    await userEvent.click(save)
    await userEvent.click(
      canvas.getByRole("button", { name: "Clear the region" }),
    )
    const log = canvas.getByRole("list", { name: "App announcements" })
    const items = within(log).getAllByRole("listitem")
    await expect(items.map((item) => item.textContent)).toEqual([
      "Draft saved",
      "Draft saved",
    ])
    await expect(regionOf(canvasElement)).toBeNull()
  },
}

/* The app's region that returns an undo: empty text removes this hook's last announcement, and only that one. */
export const WithContextRetract: Story = {
  name: "With a context that undoes the announcement",
  render: function Render() {
    const [heard, setHeard] = React.useState<Heard[]>([])
    const serial = React.useRef(0)
    const announce = React.useCallback<Announce>((text) => {
      serial.current += 1
      const id = serial.current
      setHeard((list) => [...list, { id, text }])
      return () => setHeard((list) => list.filter((item) => item.id !== id))
    }, [])
    return (
      <AnnouncerContext.Provider value={announce}>
        <div className="flex w-72 flex-col items-start gap-3">
          <SaveOrClear />
          <ol
            aria-label="App announcements"
            className="w-full space-y-1 text-sm text-muted-foreground"
          >
            {heard.map((item) => (
              <li key={item.id}>{item.text}</li>
            ))}
          </ol>
        </div>
      </AnnouncerContext.Provider>
    )
  },
  play: async ({ canvas }) => {
    const save = canvas.getByRole("button", { name: "Save draft" })
    const clear = canvas.getByRole("button", { name: "Clear the region" })
    const log = canvas.getByRole("list", { name: "App announcements" })
    await userEvent.click(save)
    await userEvent.click(save)
    await expect(within(log).getAllByRole("listitem")).toHaveLength(2)
    await userEvent.click(clear)
    await expect(within(log).getAllByRole("listitem")).toHaveLength(1)
    await userEvent.click(clear)
    await expect(within(log).getAllByRole("listitem")).toHaveLength(1)
  },
}
