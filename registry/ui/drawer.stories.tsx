import type { Meta, StoryObj } from "@storybook/react-vite"
import { createDrawerController } from "@ui-sdk/react/drawer"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { Button, buttonVariants } from "./button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHandle,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer"

const meta = {
  title: "Components/Drawer",
  component: Drawer,
  tags: ["autodocs"],
} satisfies Meta<typeof Drawer>

export default meta
type Story = StoryObj<typeof meta>

const page = within(document.body)

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const openDrawer = async (name: string) => {
  const drawer = await page.findByRole("dialog", { name })
  await waitFor(() => expect(drawer).toHaveAttribute("data-open"))
  return drawer
}

/* The bottom sheet: focus goes in, Tab stays inside, Esc closes and focus returns to the trigger. */
export const Default: Story = {
  render: () => (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>
        View post details
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Summer collection launch</DrawerTitle>
          <DrawerDescription>
            Scheduled for Friday, Dec 18, at 10:00, on Instagram and Facebook.
          </DrawerDescription>
        </DrawerHeader>
        <p className="text-sm">
          Carousel with 5 images and a 180-character caption.
        </p>
        <DrawerFooter>
          <DrawerClose className={buttonVariants()}>Approve</DrawerClose>
          <DrawerClose className={buttonVariants({ variant: "outline" })}>
            Close
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "View post details" })
    await expect(trigger).toHaveAttribute("aria-haspopup", "dialog")
    await userEvent.click(trigger)
    const drawer = await openDrawer("Summer collection launch")
    await expect(drawer).toHaveAttribute("data-side", "bottom")
    await expect(drawer).toHaveAccessibleDescription(
      "Scheduled for Friday, Dec 18, at 10:00, on Instagram and Facebook.",
    )
    await expect(drawer.querySelector("[data-slot=drawer-grip]")).not.toBeNull()
    const approve = page.getByRole("button", { name: "Approve" })
    await waitFor(() =>
      expect(drawer.contains(document.activeElement)).toBe(true),
    )
    approve.focus()
    await userEvent.tab()
    await expect(page.getByRole("button", { name: "Close" })).toHaveFocus()
    await userEvent.tab()
    await expect(drawer.contains(document.activeElement)).toBe(true)
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull())
    await expect(trigger).toHaveFocus()
  },
}

const sides = [
  { side: "right", label: "Right", title: "Filters" },
  { side: "left", label: "Left", title: "Menu" },
  { side: "top", label: "Top", title: "Notices" },
] as const

/* The sheet comes from any edge; the small bar only appears on the bottom one. */
export const Sides: Story = {
  render: () => (
    <div className="flex gap-2">
      {sides.map(({ side, label, title }) => (
        <Drawer key={side} side={side}>
          <DrawerTrigger className={buttonVariants({ variant: "outline" })}>
            {label}
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>{title}</DrawerTitle>
              <DrawerDescription>
                The edge sheet {label.toLowerCase()}.
              </DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              <DrawerClose className={buttonVariants({ variant: "outline" })}>
                Close
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Right" }))
    const drawer = await openDrawer("Filters")
    await expect(drawer).toHaveAttribute("data-side", "right")
    await expect(drawer.querySelector("[data-slot=drawer-grip]")).toBeNull()
    await waitFor(() =>
      expect(Math.round(drawer.getBoundingClientRect().right)).toBe(
        window.innerWidth,
      ),
    )
    const box = drawer.getBoundingClientRect()
    await expect(Math.round(box.width)).toBe(384)
    await expect(Math.round(box.height)).toBe(window.innerHeight)
    await userEvent.click(page.getByRole("button", { name: "Close" }))
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull())
  },
}

const places = [
  "Instagram feed",
  "Instagram Stories",
  "Reels",
  "Facebook feed",
  "Facebook Stories",
  "Marketplace",
  "Messenger",
  "Audience Network",
]

/* With snap points, the small bar becomes the DrawerHandle: click, arrows, Home and End change the height. */
export const SnapPoints: Story = {
  render: () => (
    <Drawer snapPoints={[0.3, 0.6, 1]} defaultSnapPoint={0.3}>
      <DrawerTrigger className={buttonVariants({ variant: "outline" })}>
        Placements
      </DrawerTrigger>
      <DrawerContent showGrip={false} className="h-[calc(100dvh-3rem)]">
        <DrawerHandle />
        <DrawerHeader>
          <DrawerTitle>Where the ad appears</DrawerTitle>
          <DrawerDescription>Drag to see them all.</DrawerDescription>
        </DrawerHeader>
        <ul className="grid gap-2 text-sm">
          {places.map((place) => (
            <li key={place} className="rounded-lg bg-muted px-3 py-2">
              {place}
            </li>
          ))}
        </ul>
      </DrawerContent>
    </Drawer>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Placements" }))
    const drawer = await openDrawer("Where the ad appears")
    await expect(drawer).toHaveAttribute("data-snap-point", "0.3")
    const handle = page.getByRole("button", { name: "Resize" })
    handle.focus()
    await userEvent.keyboard("{ArrowUp}")
    await waitFor(() =>
      expect(drawer).toHaveAttribute("data-snap-point", "0.6"),
    )
    await userEvent.keyboard("{End}")
    await waitFor(() => expect(drawer).toHaveAttribute("data-expanded"))
    await userEvent.keyboard("{Home}")
    await waitFor(() =>
      expect(drawer).toHaveAttribute("data-snap-point", "0.3"),
    )
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(drawer).toHaveAttribute("data-snap-point", "0.6"),
    )
  },
}

type PostAction = "duplicate" | "archive" | "cancel"

/* An action sheet: the controller's `open()` returns the `value` of the DrawerClose that was picked. */
export const ActionSheet: Story = {
  render: function ActionSheet() {
    const [actions] = React.useState(() =>
      createDrawerController<undefined, PostAction>(),
    )
    const [choice, setChoice] = React.useState("none")
    const choose = async () => {
      const { returnValue = "cancel" } = await actions.open()
      setChoice(returnValue)
    }
    return (
      <div className="flex flex-col items-center gap-3">
        <Button variant="outline" onClick={choose}>
          Post options
        </Button>
        <p className="text-sm text-muted-foreground">Choice: {choice}</p>
        <Drawer controller={actions}>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Dec 18 post</DrawerTitle>
              <DrawerDescription>Draft, not scheduled yet.</DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              <DrawerClose
                value="duplicate"
                className={buttonVariants({ variant: "outline" })}
              >
                Duplicate
              </DrawerClose>
              <DrawerClose
                value="archive"
                className={buttonVariants({ variant: "destructive" })}
              >
                Archive
              </DrawerClose>
              <DrawerClose
                value="cancel"
                className={buttonVariants({ variant: "ghost" })}
              >
                Cancel
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Post options" }))
    await openDrawer("Dec 18 post")
    await userEvent.click(page.getByRole("button", { name: "Duplicate" }))
    await expect(await canvas.findByText("Choice: duplicate")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Post options" }))
    await openDrawer("Dec 18 post")
    await userEvent.keyboard("{Escape}")
    await expect(await canvas.findByText("Choice: cancel")).toBeVisible()
  },
}

/* `dismissible={false}`: Esc and an outside click only notify; DrawerClose closes it. */
export const NotDismissible: Story = {
  render: function NotDismissible() {
    const [attempt, setAttempt] = React.useState("")
    return (
      <Drawer
        dismissible={false}
        onDismissAttempt={(details) => setAttempt(details.reason)}
      >
        <DrawerTrigger className={buttonVariants({ variant: "outline" })}>
          Write caption
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>New caption</DrawerTitle>
            <DrawerDescription>
              {attempt
                ? "The caption has changes. Discard them to leave."
                : "Changes stay until you save or discard them."}
            </DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <DrawerClose className={buttonVariants()}>Save</DrawerClose>
            <DrawerClose className={buttonVariants({ variant: "outline" })}>
              Discard
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Write caption" }))
    const drawer = await openDrawer("New caption")
    await userEvent.keyboard("{Escape}")
    await expect(
      await page.findByText("The caption has changes. Discard them to leave."),
    ).toBeVisible()
    await expect(drawer).toHaveAttribute("data-open")
    await userEvent.click(page.getByRole("button", { name: "Discard" }))
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull())
  },
}

/* An `action` that returns a Promise keeps the sheet open, with the button pending, until it finishes. */
export const AsyncAction: Story = {
  render: function AsyncAction() {
    const [status, setStatus] = React.useState("Draft")
    return (
      <div className="flex flex-col items-center gap-3">
        <Drawer>
          <DrawerTrigger className={buttonVariants()}>Publish</DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Publish now?</DrawerTitle>
              <DrawerDescription>
                The post goes out on Instagram right after.
              </DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              <DrawerClose
                className={buttonVariants()}
                action={async () => {
                  await wait(600)
                  setStatus("Published")
                }}
              >
                {(state) => (state.pending ? "Publishing…" : "Publish")}
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
        <p className="text-sm text-muted-foreground">{status}</p>
      </div>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Publish" }))
    const drawer = await openDrawer("Publish now?")
    await userEvent.click(
      within(drawer).getByRole("button", { name: "Publish" }),
    )
    const pending = await within(drawer).findByRole("button", {
      name: "Publishing…",
    })
    await expect(pending).toHaveAttribute("data-pending")
    await expect(await canvas.findByText("Published")).toBeVisible()
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull())
  },
}
