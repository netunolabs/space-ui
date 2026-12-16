import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import { type CalendarPost, ContentCalendar } from "./content-calendar"

const agent = { name: "Community manager", hue: "uranus" as const }

const carousel: CalendarPost = {
  id: "carousel",
  date: "2026-12-17",
  time: "18:00",
  platform: "instagram",
  title: "Holiday Kit carousel",
  image: sampleImages[3],
  caption:
    "Three photos of the kit and the caption “A gift that cares for the people you love”. Best time of the week for the account.",
  agent,
}

const week: CalendarPost[] = [
  {
    id: "reels",
    date: "2026-12-14",
    time: "18:00",
    platform: "instagram",
    title: "Night ritual Reel",
    agent,
  },
  {
    id: "poll",
    date: "2026-12-15",
    time: "12:30",
    platform: "instagram",
    title: "Gift poll Stories",
    agent,
  },
  {
    id: "live",
    date: "2026-12-15",
    time: "20:00",
    platform: "instagram",
    title: "Live with the dermatologist",
    status: "existing",
  },
  {
    id: "tutorial",
    date: "2026-12-16",
    time: "19:00",
    platform: "tiktok",
    title: "Serum tutorial",
    agent,
  },
  carousel,
  {
    id: "unboxing",
    date: "2026-12-18",
    time: "12:30",
    platform: "tiktok",
    title: "Kit unboxing",
    image: sampleImages[0],
    agent,
  },
  {
    id: "shipping",
    date: "2026-12-19",
    time: "10:00",
    platform: "instagram",
    title: "Last day of free shipping",
    agent,
  },
  {
    id: "behind-the-scenes",
    date: "2026-12-20",
    time: "11:00",
    platform: "linkedin",
    title: "Year-end behind the scenes",
    status: "existing",
  },
]

const christmasLive: CalendarPost = {
  id: "holiday-live",
  date: "2026-12-17",
  time: "18:00",
  platform: "instagram",
  title: "Holiday live",
  status: "existing",
}

const meta = {
  title: "AI Chat/Media/Content calendar",
  component: ContentCalendar,
  tags: ["autodocs"],
  args: {
    posts: week,
    weekStart: "2026-12-14",
    onMove: fn(),
    onApproveAll: fn(),
    onViewChange: fn(),
    onOpenPostChange: fn(),
    onPreview: fn(),
    onReschedule: fn(),
    onRemove: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ContentCalendar>

export default meta
type Story = StoryObj<typeof meta>

const carouselName = (day: string, time = "18:00") =>
  `Instagram, ${day}, ${time}, Holiday Kit carousel, proposed`

const moveHint =
  "Drag or use the arrow keys: left and right change the day, up and down change the time by 30 minutes."

/* The arrows move the post by day and time, focus stays on it and the screen reader hears "Moved to Friday, 18, 18:00". */
export const Proposed: Story = {
  name: "Proposed",
  play: async ({ args, canvas }) => {
    await expect(
      canvas.getByText("Plan for Dec 14 – 20 · 6 posts"),
    ).toBeVisible()
    await expect(
      canvas.getByRole("table", { name: "Week of Dec 14 – 20" }),
    ).toBeInTheDocument()
    const headers = canvas.getAllByRole("columnheader")
    await expect(headers.map((header) => header.textContent)).toEqual([
      "Mon 14",
      "Tue 15",
      "Wed 16",
      "Thu 17",
      "Fri 18",
      "Sat 19",
      "Sun 20",
    ])
    const slot = canvas.getByRole("button", {
      name: carouselName("Thursday, 17"),
    })
    await expect(slot).toHaveAccessibleDescription(moveHint)
    slot.focus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(args.onMove).toHaveBeenCalledWith(
      expect.objectContaining({ id: "carousel" }),
      { date: "2026-12-18", time: "18:00" },
    )
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: carouselName("Friday, 18") }),
      ).toHaveFocus(),
    )
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Moved to Friday, 18, 18:00",
    )
    await userEvent.keyboard("{ArrowLeft}")
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: carouselName("Thursday, 17") }),
      ).toHaveFocus(),
    )
    await userEvent.keyboard("{ArrowDown}")
    await expect(args.onMove).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: "carousel" }),
      { date: "2026-12-17", time: "18:30" },
    )
    await waitFor(() =>
      expect(
        canvas.getByRole("button", {
          name: carouselName("Thursday, 17", "18:30"),
        }),
      ).toHaveFocus(),
    )
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Moved to Thursday, 17, 18:30",
    )
    await userEvent.keyboard("{ArrowUp}")
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: carouselName("Thursday, 17") }),
      ).toHaveFocus(),
    )
    await expect(
      canvas.getByRole("button", { name: "Approve all" }),
    ).toBeVisible()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* The request survives a width change: the button moves and still says "Approval requested". */
export const ApprovalRequested: Story = {
  name: "Approval requested",
  play: async ({ args, canvas, canvasElement }) => {
    const frame = canvasElement.querySelector("[data-slot=content-calendar]")
      ?.parentElement as HTMLElement
    await userEvent.click(canvas.getByRole("button", { name: "Approve all" }))
    await expect(args.onApproveAll).toHaveBeenCalledOnce()
    const requested = () =>
      canvas.getByRole("button", { name: "Approval requested" })
    await expect(requested()).toHaveAttribute("aria-disabled", "true")
    frame.style.width = "360px"
    await waitFor(() =>
      expect(canvas.getByRole("radio", { name: "List" })).toBeChecked(),
    )
    await expect(requested()).toBeVisible()
    frame.style.width = ""
    await waitFor(() => expect(canvas.getByRole("table")).toBeVisible())
    requested().focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onApproveAll).toHaveBeenCalledOnce()
    requested().blur()
  },
}

/* When the app approves, the button becomes the label: focus on the button goes to the label, not to the body. */
export const ApprovalDone: Story = {
  name: "Approval done",
  render: function Render(args) {
    const [posts, setPosts] = React.useState(args.posts)
    const approveAll = () => {
      args.onApproveAll?.()
      setPosts(
        posts.map((post) =>
          post.status ? post : { ...post, status: "approved" as const },
        ),
      )
    }
    return <ContentCalendar {...args} posts={posts} onApproveAll={approveAll} />
  },
  play: async ({ canvas }) => {
    const approve = canvas.getByRole("button", { name: "Approve all" })
    approve.focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(
        canvas.getByText("Approved · 6 scheduled").closest("[tabindex]"),
      ).toHaveFocus(),
    )
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* The "+" disappears when the day gets the post: focus goes to the new post. */
export const AddToEmptyDay: Story = {
  name: "New post on an empty day",
  args: { posts: week.filter((post) => post.id !== "unboxing") },
  render: function Render(args) {
    const [posts, setPosts] = React.useState(args.posts)
    const addDraft = (date: string) => {
      args.onAddPost?.(date)
      const draft: CalendarPost = {
        id: `new-${date}`,
        date,
        time: "12:00",
        platform: "tiktok",
        title: "Draft",
      }
      setPosts([...posts, draft])
    }
    return <ContentCalendar {...args} posts={posts} onAddPost={addDraft} />
  },
  play: async ({ canvas }) => {
    canvas.getByRole("button", { name: "Add post on Fri 18" }).focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(
        canvas.getByRole("button", {
          name: "TikTok, Friday, 18, 12:00, Draft, proposed",
        }),
      ).toHaveFocus(),
    )
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

export const Approved: Story = {
  name: "Approved",
  args: {
    posts: week.map((post) =>
      post.status === "existing" ? post : { ...post, status: "approved" },
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Approved · 6 scheduled")).toBeVisible()
    await expect(
      canvas.queryByRole("button", { name: "Approve all" }),
    ).not.toBeInTheDocument()
    const slot = canvas.getByRole("button", {
      name: "TikTok, Friday, 18, 12:30, Kit unboxing, approved",
    })
    await expect(slot).toHaveAttribute("draggable", "false")
    await expect(slot).not.toHaveAccessibleDescription(moveHint)
  },
}

/* What was already scheduled shows faded and without actions; the empty day shows the "+" on hover. */
export const Existing: Story = {
  name: "Existing (context)",
  args: {
    posts: week.filter((post) => !["unboxing", "shipping"].includes(post.id)),
    onAddPost: fn(),
  },
  play: async ({ args, canvas }) => {
    await expect(
      canvas.getByText("Plan for Dec 14 – 20 · 4 posts"),
    ).toBeVisible()
    await expect(
      canvas.getByText(
        "Instagram, Tuesday, 15, 20:00, Live with the dermatologist, already scheduled",
      ),
    ).toHaveClass("sr-only")
    await expect(
      canvas.queryByRole("button", { name: /Live with the dermatologist/ }),
    ).not.toBeInTheDocument()
    const add = canvas.getByRole("button", { name: "Add post on Fri 18" })
    await expect(add).toHaveClass("opacity-0", "group-hover/day:opacity-100")
    await expect(getComputedStyle(add).opacity).toBe("0")
    add.focus()
    await waitFor(() => expect(getComputedStyle(add).opacity).toBe("1"))
    await userEvent.click(add)
    await expect(args.onAddPost).toHaveBeenCalledWith("2026-12-18")
    await userEvent.click(
      canvas.getByRole("button", { name: /Serum tutorial/ }),
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove from the plan" }),
    )
    await expect(args.onRemove).toHaveBeenCalledWith(
      expect.objectContaining({ id: "tutorial" }),
    )
    await expect(
      canvas.getByRole("heading", { name: "Plan for Dec 14 – 20 · 3 posts" }),
    ).toHaveFocus()
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Serum tutorial left the plan",
    )
  },
}

export const Conflict: Story = {
  name: "Conflict",
  args: {
    posts: [
      ...week.filter((post) => post.id !== "carousel"),
      { ...carousel, conflict: true },
      christmasLive,
    ],
    conflict: {
      message: "Thu 17, 18:00: the carousel clashes with the Holiday live.",
      resolveLabel: "Move to 19:30",
      onResolve: fn(),
      onKeep: fn(),
    },
  },
  play: async ({ args, canvas }) => {
    await expect(
      canvas.getByRole("button", {
        name: `${carouselName("Thursday, 17")}, time conflict`,
      }),
    ).toBeInTheDocument()
    await userEvent.click(canvas.getByRole("button", { name: "Move to 19:30" }))
    await expect(args.conflict?.onResolve).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole("button", { name: "Keep" }))
    await expect(args.conflict?.onKeep).toHaveBeenCalledOnce()
  },
}

const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))

/* Each event waits a frame, as in a real drag: React renders between them. */
async function drag(source: Element, target: Element, drop: boolean) {
  const dataTransfer = new DataTransfer()
  const init = { bubbles: true, cancelable: true, dataTransfer }
  source.dispatchEvent(new DragEvent("dragstart", init))
  await frame()
  target.dispatchEvent(new DragEvent("dragover", init))
  await frame()
  if (drop) target.dispatchEvent(new DragEvent("drop", init))
}

/* It drops on a day and the post changes; the screenshot is taken mid-drag, with the preview on Saturday. */
export const Dragging: Story = {
  name: "Dragging",
  play: async ({ args, canvas, canvasElement }) => {
    const day = (date: string) =>
      canvasElement.querySelector(`[data-date="${date}"]`) as Element
    await drag(
      canvas.getByRole("button", { name: /Serum tutorial/ }),
      day("2026-12-17"),
      true,
    )
    await expect(args.onMove).toHaveBeenCalledWith(
      expect.objectContaining({ id: "tutorial" }),
      { date: "2026-12-17", time: "19:00" },
    )
    await waitFor(() =>
      expect(
        within(day("2026-12-17") as HTMLElement).getByRole("button", {
          name: /Serum tutorial/,
        }),
      ).toBeInTheDocument(),
    )
    canvas.getByRole("button", { name: /Serum tutorial/ }).focus()
    await userEvent.keyboard("{ArrowLeft}")
    const unboxing = canvas.getByRole("button", { name: /Kit unboxing/ })
    await drag(unboxing, day("2026-12-19"), false)
    await waitFor(() =>
      expect(
        canvas.getByText("Drop to move Kit unboxing to Sat 19, 12:30"),
      ).toBeVisible(),
    )
    await expect(unboxing).toHaveClass("opacity-35")
    await expect(unboxing).toHaveAttribute("aria-disabled", "true")
  },
}

export const OpenPost: Story = {
  name: "Post open",
  args: { defaultOpenPostId: "carousel" },
  play: async ({ args, canvas }) => {
    const slot = canvas.getByRole("button", {
      name: carouselName("Thursday, 17"),
    })
    await expect(slot).toHaveAttribute("aria-expanded", "true")
    const detail = canvas.getByRole("region", { name: "Holiday Kit carousel" })
    await expect(slot).toHaveAttribute("aria-controls", detail.id)
    await expect(detail).toHaveTextContent("Instagram · Thu 17, 18:00")
    await expect(detail).toHaveTextContent("proposed by Community manager")
    const panel = within(detail)
    await userEvent.click(panel.getByRole("button", { name: "Open preview" }))
    await expect(args.onPreview).toHaveBeenCalledWith(carousel)
    await userEvent.click(panel.getByRole("button", { name: "Change time" }))
    await expect(args.onReschedule).toHaveBeenCalledWith(carousel)
    await userEvent.keyboard("{Escape}")
    await expect(detail).not.toBeInTheDocument()
    await expect(slot).toHaveFocus()
    await expect(slot).toHaveAttribute("aria-expanded", "false")
    await expect(args.onOpenPostChange).toHaveBeenLastCalledWith(null)
    await userEvent.click(slot)
    await expect(slot).toHaveAttribute("aria-expanded", "true")
    await userEvent.keyboard("{Escape}")
    await expect(slot).toHaveAttribute("aria-expanded", "false")
    await expect(slot).toHaveFocus()
    await userEvent.click(slot)
    await expect(args.onOpenPostChange).toHaveBeenLastCalledWith("carousel")
  },
}

/* On phones the week becomes a list; "Week" still opens the grid, with sideways scrolling. */
export const MobileList: Story = {
  name: "List on a phone",
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ args, canvas }) => {
    await expect(canvas.getByText("Dec 14 – 20 · 6 posts")).toBeVisible()
    await expect(canvas.getByRole("radio", { name: "List" })).toBeChecked()
    await expect(canvas.queryByRole("table")).not.toBeInTheDocument()
    await expect(canvas.getAllByRole("list")).toHaveLength(7)
    const item = canvas.getByRole("button", {
      name: carouselName("Thursday, 17"),
    })
    await userEvent.click(item)
    await expect(item).toHaveAttribute("aria-expanded", "true")
    await userEvent.click(item)
    await userEvent.click(canvas.getByRole("radio", { name: "Week" }))
    await expect(args.onViewChange).toHaveBeenCalledWith("week")
    await expect(canvas.getByRole("table")).toBeInTheDocument()
    await userEvent.click(canvas.getByRole("radio", { name: "List" }))
    await expect(
      canvas.getByRole("button", { name: "Approve all" }),
    ).toBeVisible()
  },
}

/* A time outside HH:MM (coming from the app) does not move with the up and down arrows: nothing becomes "NaN:NaN". */
export const MalformedTime: Story = {
  name: "Time outside the format",
  args: { posts: [{ ...carousel, time: "6 pm" }] },
  play: async ({ args, canvas }) => {
    const slot = canvas.getByRole("button", {
      name: carouselName("Thursday, 17", "6 pm"),
    })
    slot.focus()
    await userEvent.keyboard("{ArrowDown}")
    await userEvent.keyboard("{ArrowUp}")
    await expect(args.onMove).not.toHaveBeenCalled()
    await expect(canvas.getByRole("status")).not.toHaveTextContent("NaN")
    await expect(slot).toHaveFocus()
    slot.blur()
  },
}

/* Minutes outside 00 to 59 are not HH:MM: no arrow moves the post or normalizes "10:75" to another time. */
export const OutOfRangeTime: Story = {
  name: "Time outside the range",
  args: { posts: [{ ...carousel, time: "10:75" }] },
  play: async ({ args, canvas }) => {
    const slot = canvas.getByRole("button", {
      name: carouselName("Thursday, 17", "10:75"),
    })
    slot.focus()
    await userEvent.keyboard("{ArrowDown}")
    await userEvent.keyboard("{ArrowLeft}")
    await expect(args.onMove).not.toHaveBeenCalled()
    await expect(slot).toHaveAccessibleName(
      carouselName("Thursday, 17", "10:75"),
    )
    await expect(slot).toHaveFocus()
    slot.blur()
  },
}

const morning: CalendarPost = {
  id: "good-morning",
  date: "2026-12-17",
  time: "9:00",
  platform: "instagram",
  title: "Good morning Stories",
  agent,
}

/* A one-digit hour becomes "09:00": it opens the day before 18:00 and moves with the arrows, instead of getting stuck at the end. */
export const SingleDigitHour: Story = {
  name: "One-digit hour",
  args: { posts: [carousel, morning] },
  play: async ({ args, canvas, canvasElement }) => {
    const day = canvasElement.querySelector(
      '[data-date="2026-12-17"]',
    ) as HTMLElement
    const slots = within(day).getAllByRole("button")
    await expect(slots.map((slot) => slot.textContent)).toEqual([
      "09:00 Good morning Stories",
      "18:00 Holiday Kit carousel",
    ])
    const slot = canvas.getByRole("button", {
      name: "Instagram, Thursday, 17, 09:00, Good morning Stories, proposed",
    })
    slot.focus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(args.onMove).toHaveBeenCalledWith(
      expect.objectContaining({ id: "good-morning" }),
      { date: "2026-12-17", time: "09:30" },
    )
    await waitFor(() =>
      expect(
        canvas.getByRole("button", {
          name: "Instagram, Thursday, 17, 09:30, Good morning Stories, proposed",
        }),
      ).toHaveFocus(),
    )
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* In a reply with `headingLevel={2}`, the plan becomes an h3 and the heading outline skips no levels. */
export const HeadingLevel: Story = {
  name: "Title level",
  args: { headingLevel: 3 },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 3, name: /^Plan for / }),
    ).toBeVisible()
    await expect(canvas.queryByRole("heading", { level: 5 })).toBeNull()
  },
}
