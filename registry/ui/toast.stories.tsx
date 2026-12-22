import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, waitFor, within } from "storybook/test"

import { Button } from "./button"
import { createToaster, Toaster, toast } from "./toast"

const meta = {
  title: "Components/Toast",
  component: Toaster,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <>
        <Story />
        <Toaster />
      </>
    ),
  ],
} satisfies Meta<typeof Toaster>

export default meta
type Story = StoryObj<typeof meta>

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const Types: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        onClick={() =>
          toast("Draft saved", { description: "Friday, 10:00 · Instagram" })
        }
      >
        Default
      </Button>
      <Button variant="outline" onClick={() => toast.success("Post published")}>
        Success
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.warning("Budget almost used up", {
            description: "$12 left in the daily budget.",
          })
        }
      >
        Warning
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.error("Couldn't publish", {
            description: "Instagram rejected the image (3:1 aspect ratio).",
          })
        }
      >
        Error
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.info("Meta reviews ads within 24 h")}
      >
        Info
      </Button>
    </div>
  ),
}

/* Action (Undo) and cancel, with the reason it closed. */
export const WithAction: Story = {
  render: () => (
    <Button
      variant="outline"
      onClick={() =>
        toast("Post archived", {
          description: "“Summer collection”",
          action: {
            label: "Undo",
            onAction: () => toast.success("Post restored"),
          },
          cancel: { label: "Keep", onCancel: () => undefined },
        })
      }
    >
      Archive post
    </Button>
  ),
}

/* A loading toast that becomes a success or an error (alternates on each click). */
export const PromiseToast: Story = {
  render: function Render() {
    let attempts = 0
    function publish() {
      attempts += 1
      const ok = attempts % 2 === 1
      toast.promise(
        wait(1500).then(() => {
          if (!ok) throw new Error("Network failure")
        }),
        {
          loading: "Publishing post…",
          success: "Post published",
          error: {
            title: "Couldn't publish",
            description: "Check your connection and try again.",
            action: { label: "Try again", onAction: publish },
          },
        },
      )
    }
    return <Button onClick={publish}>Publish post</Button>
  },
}

/* Several at once: the stack collapses and expands on hover or focus. */
export const Stack: Story = {
  render: () => (
    <Button
      variant="outline"
      onClick={() => {
        toast.success("Post 1 published")
        toast.success("Post 2 published")
        toast.success("Post 3 published", {
          description: "The campaign's three posts are live.",
        })
      }}
    >
      Publish 3 posts
    </Button>
  ),
}

const drafts = createToaster({ duration: Number.POSITIVE_INFINITY })
const posts = createToaster({ duration: Number.POSITIVE_INFINITY })

/* Two stacks: F6 stays with the one that has the focus, even between its buttons, and goes back to the newest when it leaves. */
export const SharedShortcut: Story = {
  name: "F6 between two stacks",
  render: () => (
    <>
      <Toaster
        toaster={drafts}
        align="start"
        aria-label="Draft notifications"
      />
      <Toaster toaster={posts} align="end" aria-label="Post notifications" />
    </>
  ),
  play: async () => {
    const page = within(document.body)
    drafts.dismiss()
    posts.dismiss()
    try {
      drafts("Post archived", {
        action: { label: "Undo", onAction: () => undefined },
      })
      await page.findByRole("button", { name: "Undo" })
      posts.success("Post published")
      await page.findByText("Post published")
      const older = page.getByRole("region", {
        name: "Draft notifications",
      })
      const newer = page.getByRole("region", { name: "Post notifications" })
      await waitFor(() => expect(newer).toHaveAttribute("aria-keyshortcuts"))
      await expect(older).not.toHaveAttribute("aria-keyshortcuts")

      within(older).getByRole("button", { name: "Undo" }).focus()
      await waitFor(() => expect(older).toHaveAttribute("aria-keyshortcuts"))
      await expect(newer).not.toHaveAttribute("aria-keyshortcuts")
      within(older).getByRole("button", { name: "Close" }).focus()
      await expect(older).toHaveAttribute("aria-keyshortcuts")

      ;(document.activeElement as HTMLElement | null)?.blur()
      await waitFor(() => expect(newer).toHaveAttribute("aria-keyshortcuts"))
      await expect(older).not.toHaveAttribute("aria-keyshortcuts")
    } finally {
      drafts.dismiss()
      posts.dismiss()
    }
  },
}

const alerts = createToaster({ duration: Number.POSITIVE_INFINITY })

/* From the top, the stack grows down: the newest is at the edge and the older ones show below it. */
export const Top: Story = {
  render: () => <Toaster toaster={alerts} side="top" aria-label="Alerts" />,
  play: async () => {
    const page = within(document.body)
    alerts.dismiss()
    try {
      alerts.error("Check the email")
      alerts.error("Check the fields", {
        description: "Fix the highlighted fields to continue.",
      })
      const newest = await page.findByText("Check the fields")
      const region = page.getByRole("region", { name: "Alerts" })
      const cards = () =>
        Array.from(region.querySelectorAll("li"), (card) =>
          card.getBoundingClientRect(),
        )
      const front = newest.closest("li") as HTMLElement
      await waitFor(() => {
        expect(front.getBoundingClientRect().top).toBeCloseTo(16, 0)
        expect(Math.max(...cards().map((card) => card.bottom))).toBeGreaterThan(
          front.getBoundingClientRect().bottom + 4,
        )
      })
      within(front).getByRole("button", { name: "Close" }).focus()
      await waitFor(() => {
        const [first, second] = cards().sort((a, b) => a.top - b.top)
        expect(second.top - first.bottom).toBeCloseTo(12, 0)
      })
    } finally {
      ;(document.activeElement as HTMLElement | null)?.blur()
      alerts.dismiss()
    }
  },
}
