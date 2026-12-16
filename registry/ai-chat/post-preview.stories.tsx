import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import {
  expect,
  fireEvent,
  fn,
  screen,
  spyOn,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { Button } from "@/components/ui/button"

import { sampleImages } from "../.storybook/samples"
import type { MediaItem } from "./image-viewer"
import { PostPreview } from "./post-preview"

const [canyon, , springs, peak, , , , arch] = sampleImages

const carousel: MediaItem[] = [
  { src: peak.src, alt: "Holiday Kit photo 1" },
  { src: canyon.src, alt: "Holiday Kit photo 2" },
  { src: arch.src, alt: "Holiday Kit photo 3" },
]

const caption =
  "A gift that cares for those you love. Lumi Holiday Kit, arriving in 2 business days. #holidaygift #skincare"

const longCaption = [
  "A gift that cares for those you love. The Lumi Holiday Kit brings facial serum, moisturizer and a clay mask in a box ready to give, with a bow and a handwritten card.",
  "The serum has vitamin C and niacinamide and leaves the skin glowing within the first week. Use it in the morning, before sunscreen, with two or three drops on a clean face.",
  "The moisturizer is light, fragrance-free and works for combination and oily skin. Apply it in the morning and at night, with upward strokes.",
  "The green clay mask clears the pores and controls oil. Use it once or twice a week, leave it on for ten minutes and rinse with lukewarm water.",
  "All vegan, paraben-free and dermatologist-tested. The packaging is recyclable and the kit's box becomes a jewelry box.",
  "Delivery in 2 business days to state capitals and free shipping above $150. Orders placed by December 20 arrive before the holidays across the Southeast.",
  "Want to build your own? On the site you can swap the moisturizer for the tinted sunscreen or the micellar water at no extra cost. And if they'd rather have another gift, exchanges are free until January 15.",
  "To gift your team, we have progressive discounts from 5 kits and a personalized card with your message. Talk to us by direct message or on the WhatsApp link in the bio.",
  "Tell us in the comments: who would you give the Lumi Holiday Kit to? We'll give away 3 kits among those who tag two friends by Sunday, December 20. Results come out on Monday, the 21st, here on the profile, and we'll message the winners.",
  "Full rules at the link in the bio. Giveaway valid throughout Brazil, for people over 18 who follow @lumicosmetics. We never ask for a password or payment to deliver prizes.",
  "A tip from our dermatologist: in hot weather, choose gel textures and reapply sunscreen every two hours, even on cloudy days. The serum goes on before the sunscreen, never after, and the mask is for the night.",
  "And for those who ask every year: yes, the kit arrives gift-wrapped, with a separate invoice and no price in sight. You can send it straight to the recipient's home, with the card written exactly the way you want.",
  "#holidaygift #skincare #holidaykit #skincareroutine #skincarebrazil #vitaminc #holidaygifts #naturalbeauty #lumicosmetics",
].join("\n\n")

/* The peak sample has the painting's dark frame: the carousel crops 4% on each side, as in the prototype. */
const cropCarousel =
  "[&_[data-slot=carousel-item]]:overflow-hidden [&_[data-slot=carousel-item]_img]:scale-108"

const meta = {
  title: "AI Chat/Media/Post preview",
  component: PostPreview,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className={cropCarousel}>
        <Story />
      </div>
    ),
  ],
  args: {
    handle: "lumicosmetics",
    media: carousel,
    defaultCaption: caption,
    bestTime: "Fri, 18:00",
    onApprove: fn(),
    onSchedule: fn(),
    onPublishNow: fn(),
    onRequestChanges: fn(),
    onRetry: fn(),
    onShowDetails: fn(),
    onDownloadMedia: fn(),
    onOpenPanel: fn(),
    onWriteAlt: fn(),
    onFormatChange: fn(),
    onCaptionChange: fn(),
  },
} satisfies Meta<typeof PostPreview>

export default meta
type Story = StoryObj<typeof meta>

const mediaOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>('[data-slot="post-media"]')
const viewportOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>('[data-slot="carousel-viewport"]')

async function openedViewer() {
  const dialog = await screen.findByRole("dialog", { name: "Post media" })
  await waitFor(() => expect(dialog).toBeVisible())
  return within(dialog)
}

export const Draft: Story = {
  name: "Draft",
  play: async ({ canvas, canvasElement, args }) => {
    await expect(
      canvas.getByRole("article", {
        name: "Preview of the Instagram post by @lumicosmetics",
      }),
    ).toBeVisible()
    await expect(
      canvasElement.querySelector('[data-slot="status-dot"]'),
    ).toBeNull()
    const formats = canvas.getByRole("radiogroup", { name: "Post format" })
    const feed = within(formats).getByRole("radio", { name: "Feed" })
    const carousel = within(formats).getByRole("radio", { name: "Carousel" })
    await expect(carousel).toBeChecked()
    await userEvent.click(feed)
    await expect(feed).toBeChecked()
    await expect(args.onFormatChange).toHaveBeenCalledWith("feed")
    await expect(mediaOf(canvasElement)?.style.aspectRatio).toBe("1 / 1")
    await userEvent.keyboard("{ArrowRight}")
    await expect(carousel).toBeChecked()
    await expect(carousel).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(
      within(formats).getByRole("radio", { name: "Reels" }),
    ).toBeChecked()
    await expect(mediaOf(canvasElement)?.style.aspectRatio).toBe("9 / 16")
    await userEvent.keyboard("{ArrowLeft}")
    await expect(args.onFormatChange).toHaveBeenLastCalledWith("carousel")
    await expect(mediaOf(canvasElement)?.style.aspectRatio).toBe("4 / 5")
    await userEvent.click(canvas.getByRole("button", { name: "Next image" }))
    await expect(canvas.getByText("2/3")).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Previous image" }),
    )
    await expect(canvas.getByText("1/3")).toBeVisible()
    await waitFor(() => expect(viewportOf(canvasElement)?.scrollLeft).toBe(0))
    const viewport = viewportOf(canvasElement) as HTMLElement
    /* The spring of the previous arrow may still be settling, and it undoes a scroll made meanwhile. */
    await waitFor(() => {
      viewport.scrollTo({ left: viewport.clientWidth, behavior: "instant" })
      expect(canvas.getByText("2/3")).toBeVisible()
    })
    await userEvent.click(
      canvas.getByRole("button", { name: "Previous image" }),
    )
    await expect(canvas.getByText("1/3")).toBeVisible()
    await waitFor(() => expect(viewport.scrollLeft).toBe(0))
    await expect(canvas.getByText(/107\/2,200 characters/)).toBeVisible()
    await expect(canvas.getByText(/2 hashtags · alt text OK/)).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Approve" }))
    await expect(args.onApprove).toHaveBeenCalledOnce()
  },
}

export const Editing: Story = {
  name: "Editing the caption",
  args: { defaultEditing: true },
  play: async ({ canvas, args }) => {
    const field = canvas.getByRole("textbox", { name: "Post caption" })
    await waitFor(() => expect(field).toHaveFocus())
    await expect(canvas.getByText("107/2,200")).toBeVisible()
    await userEvent.type(field, " Hurry!")
    await expect(canvas.getByText("114/2,200")).toBeVisible()
    await userEvent.keyboard("{Control>}{Enter}{/Control}")
    await expect(args.onCaptionChange).toHaveBeenCalledWith(`${caption} Hurry!`)
    const edit = canvas.getByRole("button", { name: "Edit caption" })
    await waitFor(() => expect(edit).toHaveFocus())
    await expect(canvas.getByText(/Hurry!/)).toBeVisible()
    await userEvent.click(edit)
    await userEvent.type(
      canvas.getByRole("textbox", { name: "Post caption" }),
      " Lost draft",
    )
    await userEvent.keyboard("{Escape}")
    await expect(canvas.queryByText(/Lost draft/)).toBeNull()
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Edit caption" }),
      ).toHaveFocus(),
    )
    await userEvent.keyboard("{Enter}")
    await userEvent.type(
      canvas.getByRole("textbox", { name: "Post caption" }),
      " Now!",
    )
    await userEvent.keyboard("{Meta>}{Enter}{/Meta}")
    await expect(args.onCaptionChange).toHaveBeenLastCalledWith(
      `${caption} Hurry! Now!`,
    )
    await userEvent.click(canvas.getByRole("button", { name: "Edit caption" }))
  },
}

export const OverLimit: Story = {
  name: "Over the character limit",
  args: {
    media: [{ src: canyon.src, alt: "Holiday Kit on the table" }],
    defaultCaption: longCaption,
    bestTime: undefined,
  },
  play: async ({ canvas, canvasElement }) => {
    const note =
      "Goes 41 characters over the limit for Instagram. Trim it to approve."
    const approve = canvas.getByRole("button", { name: "Approve" })
    await expect(approve).toHaveAttribute("aria-disabled", "true")
    await expect(approve).toHaveAccessibleDescription(note)
    await expect(canvas.getByText(note)).toBeVisible()
    await expect(canvas.getByText("2,241/2,200 characters")).toBeVisible()
    await expect(canvas.queryByText(/#lumicosmetics/)).toBeNull()
    await userEvent.click(
      canvas.getByRole("button", { name: "Read more of the caption" }),
    )
    await expect(canvas.getByText("#lumicosmetics")).toBeVisible()
    await expect(
      canvasElement.querySelector('[data-slot="post-caption"]'),
    ).toHaveFocus()
    await userEvent.click(canvas.getByRole("button", { name: "Edit caption" }))
    const field = canvas.getByRole("textbox", { name: "Post caption" })
    const live = () =>
      canvasElement.querySelector(
        '[data-slot="post-caption-editor"] [data-slot=announcer]',
      )
    await userEvent.clear(field)
    await waitFor(() =>
      expect(live()).toHaveTextContent("Back within the limit"),
    )
    await userEvent.paste(longCaption)
    await waitFor(() =>
      expect(live()).toHaveTextContent("Over the limit by 41 characters"),
    )
    await expect(canvas.getByText("2,241/2,200")).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await expect(
      canvas.getByRole("button", { name: "Approve" }),
    ).toHaveAttribute("aria-disabled", "true")
  },
}

export const MissingAlt: Story = {
  name: "No alt text",
  args: { media: [{ src: arch.src, alt: "" }] },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText("No alt text")).toBeVisible()
    await expect(canvas.queryByText(/alt text OK/)).toBeNull()
    await userEvent.click(
      canvas.getByRole("button", { name: "Write alt text" }),
    )
    await expect(args.onWriteAlt).toHaveBeenCalledOnce()
  },
}

export const Pending: Story = {
  name: "Waiting for approval",
  args: {
    status: "pending",
    note: "Publishes now on Instagram @lumicosmetics, to 48.2K followers.",
  },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText("Waiting for approval")).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Approve and publish" }),
    )
    await expect(args.onApprove).toHaveBeenCalledOnce()
    await userEvent.click(
      canvas.getByRole("button", { name: "Request changes" }),
    )
    await expect(args.onRequestChanges).toHaveBeenCalledOnce()
    const more = canvas.getByRole("button", { name: "More post actions" })
    await userEvent.click(more)
    const download = await screen.findByRole("menuitem", {
      name: "Download media",
    })
    await waitFor(() => expect(download).toBeVisible())
    await expect(
      screen.queryByRole("menuitem", { name: "Request changes" }),
    ).toBeNull()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await expect(
      canvas.queryByRole("button", { name: "Edit caption" }),
    ).toBeNull()
  },
}

export const Approved: Story = {
  name: "Approved",
  args: {
    status: "approved",
    media: [{ src: canyon.src, alt: "Holiday Kit on the table" }],
    note: "Approved by you today at 14:32. You still need to choose when to publish.",
  },
  play: async ({ canvas, args }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    await expect(canvas.getByText("Approved")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Schedule" }))
    await expect(args.onSchedule).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole("button", { name: "Publish now" }))
    await expect(args.onPublishNow).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole("button", { name: "Copy caption" }))
    await expect(write).toHaveBeenCalledWith(caption)
    await expect(
      await canvas.findByRole("button", { name: "Caption copied" }),
    ).toBeVisible()
    write.mockRestore()
  },
}

export const Scheduled: Story = {
  name: "Scheduled",
  args: {
    status: "scheduled",
    scheduledAt: "2026-12-11T18:00:00-03:00",
    note: "Goes out Fri, Dec 11, at 18:00 (Brasília time). You can change it until 17:45.",
  },
  play: async ({ canvas, canvasElement, args }) => {
    await expect(
      canvas.getByText("Scheduled · Fri, Dec 11, 18:00"),
    ).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Change time" }))
    await expect(args.onSchedule).toHaveBeenCalledOnce()
    viewportOf(canvasElement)?.focus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(canvas.getByText("2/3")).toBeVisible()
    await userEvent.keyboard("{Enter}")
    const viewer = await openedViewer()
    await expect(viewer.getByRole("status")).toHaveTextContent("2 / 3")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(viewportOf(canvasElement)).toHaveFocus())
    await userEvent.keyboard("{ArrowLeft}")
    await expect(canvas.getByText("1/3")).toBeVisible()
    await waitFor(() => expect(viewportOf(canvasElement)?.scrollLeft).toBe(0))
  },
}

/* With the focus on the viewport, the ring comes from the frame's ::after, drawn on top of the photos. */
export const MediaFocusRing: Story = {
  name: "Focus ring on top of the photos",
  play: async ({ canvasElement }) => {
    const frame = mediaOf(canvasElement) as HTMLElement
    const ring = () => getComputedStyle(frame, "::after").boxShadow
    await expect(ring()).toBe("none")
    const viewport = viewportOf(canvasElement) as HTMLElement
    viewport.focus({ focusVisible: true } as FocusOptions)
    await expect(viewport).toHaveFocus()
    await waitFor(() => expect(ring()).toContain("inset"))
    await expect(getComputedStyle(frame, "::after").zIndex).toBe("1")
    await expect(getComputedStyle(viewport).boxShadow).not.toContain("inset")
    viewport.blur()
  },
}

export const Published: Story = {
  name: "Published with the first metrics",
  args: {
    status: "published",
    media: [{ src: springs.src, alt: "Holiday Kit with steam and soft light" }],
    now: "2026-12-11T14:00:00-03:00",
    publishedAt: "2026-12-11T12:00:00-03:00",
    updatedAt: "2026-12-11T13:40:00-03:00",
    metrics: [
      { label: "likes", value: 1200 },
      { label: "comments", value: 86 },
      { label: "saves", value: 14 },
      { label: "reach", value: 9800 },
    ],
    postUrl: "https://www.instagram.com/lumicosmetics/",
  },
  play: async ({ canvas, canvasElement, args }) => {
    await expect(
      canvasElement.querySelector('[data-slot="status-label"]'),
    ).toHaveTextContent("Published")
    await expect(canvas.getByText("1.2K")).toBeVisible()
    await expect(canvas.getByText("9.8K")).toBeVisible()
    await expect(canvas.getByText(/20 min ago/)).toBeVisible()
    const link = canvas.getByRole("link", {
      name: "View on Instagram (opens in a new tab)",
    })
    await expect(link).toHaveAttribute("target", "_blank")
    await expect(link).toHaveAttribute("rel", "noopener noreferrer")
    await userEvent.click(
      canvas.getByRole("button", { name: "More post actions" }),
    )
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Download media" }),
    )
    await expect(args.onDownloadMedia).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await userEvent.click(
      canvas.getByRole("button", { name: "More post actions" }),
    )
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Open in the panel" }),
    )
    await expect(args.onOpenPanel).toHaveBeenCalledOnce()
  },
}

/* A `postUrl` that isn't a web address, such as `javascript:`, doesn't become the button to view it on the network. */
export const PublishedUnsafeUrl: Story = {
  name: "Published with an unsafe address",
  args: {
    status: "published",
    media: [{ src: springs.src, alt: "Holiday Kit with steam and soft light" }],
    now: "2026-12-11T14:00:00-03:00",
    publishedAt: "2026-12-11T12:00:00-03:00",
    postUrl: "javascript:alert(1)",
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvasElement.querySelector('[data-slot="status-label"]'),
    ).toHaveTextContent("Published")
    await expect(canvas.queryByRole("link", { name: /View on/ })).toBeNull()
    await expect(canvas.queryByText(/View on/)).toBeNull()
  },
}

/* The new tab comes from the host, as in ChatProseLink: the app's own link opens in place, with no icon or notice. */
export const PublishedOwnLink: Story = {
  name: "Published with a link to the app itself",
  args: {
    status: "published",
    media: [{ src: springs.src, alt: "Holiday Kit with steam and soft light" }],
    now: "2026-12-11T14:00:00-03:00",
    publishedAt: "2026-12-11T12:00:00-03:00",
    postUrl: "/posts/holiday-kit",
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "View on Instagram" })
    await expect(link).toHaveAttribute("href", "/posts/holiday-kit")
    await expect(link).not.toHaveAttribute("target")
    await expect(link.querySelector(".tabler-icon-external-link")).toBeNull()
  },
}

/* An ad has "Sponsored" next to the @, as on the network. */
export const Sponsored: Story = {
  name: "Sponsored ad",
  args: {
    sponsored: true,
    status: "pending",
    media: [{ src: canyon.src, alt: "Holiday Kit on the table" }],
    note: "$40/day ad for 7 days, for women aged 25 to 44 in São Paulo.",
  },
  play: async ({ canvas }) => {
    const label = canvas.getByText("Sponsored")
    await expect(label).toBeVisible()
    await expect(label.previousElementSibling).toHaveTextContent(
      "lumicosmetics",
    )
  },
}

export const Failed: Story = {
  name: "Failed to publish",
  args: {
    status: "failed",
    retryLabel: "Reconnect and publish",
    media: [
      { src: arch.src, alt: "Holiday Kit on a rock, with the sea behind it" },
    ],
    note: "Instagram rejected the post: the account connection expired yesterday.",
  },
  play: async ({ canvas, canvasElement, args }) => {
    await expect(canvas.getByText("Failed")).toBeVisible()
    await expect(
      canvasElement.querySelector(
        '[data-slot="status-label"] .tabler-icon-alert-triangle',
      ),
    ).not.toBeNull()
    await expect(
      canvas.getByText(/the account connection expired/),
    ).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Reconnect and publish" }),
    )
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole("button", { name: "View details" }))
    await expect(args.onShowDetails).toHaveBeenCalledOnce()
  },
}

export const MediaLoading: Story = {
  name: "Media loading",
  args: { mediaPending: true, defaultFormat: "feed" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("img", { name: "Loading media" }),
    ).toBeVisible()
    const approve = canvas.getByRole("button", { name: "Approve" })
    await expect(approve).toHaveAttribute("aria-disabled", "true")
    await expect(approve).toHaveAccessibleDescription(
      "You can approve once the media finishes loading.",
    )
    await expect(canvas.getByRole("button", { name: "Schedule" })).toBeEnabled()
  },
}

/* One character over: the note and the announcement use the singular. */
export const OverLimitByOne: Story = {
  name: "One character over the limit",
  args: { limit: 106 },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByText(
        "Goes 1 character over the limit for Instagram. Trim it to approve.",
      ),
    ).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Edit caption" }))
    const field = canvas.getByRole("textbox", { name: "Post caption" })
    const live = () =>
      canvasElement.querySelector(
        '[data-slot="post-caption-editor"] [data-slot=announcer]',
      )
    await waitFor(() => expect(field).toHaveFocus())
    await userEvent.keyboard("{Backspace}")
    await waitFor(() =>
      expect(live()).toHaveTextContent("Back within the limit"),
    )
    await userEvent.keyboard("s")
    await waitFor(() =>
      expect(live()).toHaveTextContent("Over the limit by 1 character"),
    )
    await expect(live()).not.toHaveTextContent("characters")
    await userEvent.keyboard("{Escape}")
  },
}

/* Without `defaultFormat`, the initial format is one of the tabs the preview offers. */
export const VerticalFormats: Story = {
  name: "Vertical formats only",
  args: {
    formats: ["reels", "tiktok"],
    media: [{ src: springs.src, alt: "Holiday Kit with steam and soft light" }],
  },
  play: async ({ canvas, canvasElement }) => {
    const formats = canvas.getByRole("radiogroup", { name: "Post format" })
    await expect(
      within(formats).getByRole("radio", { name: "Reels" }),
    ).toBeChecked()
    await expect(mediaOf(canvasElement)?.style.aspectRatio).toBe("9 / 16")
  },
}

/* Story only: the app removes the last photo of the carousel, as when it is redone. */
function Shrinking(args: React.ComponentProps<typeof PostPreview>) {
  const [media, setMedia] = React.useState(carousel)
  return (
    <div className="grid justify-items-start gap-3">
      <Button
        variant="raised"
        size="sm"
        onClick={() => setMedia(media.slice(0, -1))}
      >
        Remove the last photo
      </Button>
      <PostPreview {...args} media={media} />
    </div>
  )
}

/* On the last photo, the carousel shrinks: the counter, the dots and the click follow the photo left at the end. */
export const MediaShrinks: Story = {
  name: "Carousel loses the open photo",
  args: { onOpenMedia: fn() },
  render: (args) => <Shrinking {...args} />,
  play: async ({ canvas, canvasElement, args }) => {
    const next = canvas.getByRole("button", { name: "Next image" })
    await userEvent.click(next)
    await userEvent.click(next)
    await expect(canvas.getByText("3/3")).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove the last photo" }),
    )
    await expect(canvas.getByText("2/2")).toBeVisible()
    const dots = canvasElement.querySelectorAll(
      '[data-slot="post-preview"] span.size-1\\.5.bg-foreground',
    )
    await expect(dots).toHaveLength(1)
    await userEvent.click(viewportOf(canvasElement) as HTMLElement)
    await expect(args.onOpenMedia).toHaveBeenCalledWith(1, carousel[1])
  },
}

/* Story only: the app redoes the media with the viewer open, and the outside button delivers it back. */
function Redoing(args: React.ComponentProps<typeof PostPreview>) {
  const [pending, setPending] = React.useState(false)
  return (
    <div className="grid justify-items-start gap-3">
      <div className="flex gap-2">
        <Button variant="raised" size="sm" onClick={() => setPending(true)}>
          Redo the media
        </Button>
        <Button variant="raised" size="sm" onClick={() => setPending(false)}>
          Deliver the media
        </Button>
      </div>
      <PostPreview {...args} mediaPending={pending} />
    </div>
  )
}

/* The media leaves the open viewer: it closes, the focus waits on the frame and returns to the carousel, never to the body. */
export const MediaRedoneWhileOpen: Story = {
  name: "Media redone with the viewer open",
  render: (args) => <Redoing {...args} />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(viewportOf(canvasElement) as HTMLElement)
    await openedViewer()
    fireEvent.click(
      canvas.getByRole("button", { name: "Redo the media", hidden: true }),
    )
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    const waiting = canvas.getByRole("img", { name: "Loading media" })
    await expect(waiting).toBeVisible()
    await waitFor(() => expect(waiting).toHaveFocus())
    fireEvent.click(canvas.getByRole("button", { name: "Deliver the media" }))
    await waitFor(() => expect(viewportOf(canvasElement)).toBeVisible())
    await waitFor(() => expect(viewportOf(canvasElement)).toHaveFocus())
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    await expect(screen.queryByRole("dialog")).toBeNull()
  },
}

type PublishingProps = React.ComponentProps<typeof PostPreview> & {
  delay?: number
}

/* Story only: the app publishes when the person approves, as the server would; with `delay`, the response takes a while. */
function Publishing({ delay, ...args }: PublishingProps) {
  const [status, setStatus] = React.useState(args.status)
  const publish = () => {
    args.onApprove?.()
    if (delay === undefined) return setStatus("published")
    return new Promise((resolve) => setTimeout(resolve, delay)).then(() =>
      setStatus("published"),
    )
  }
  return <PostPreview {...args} status={status} onApprove={publish} />
}

async function expectPublishedWithFocus(root: HTMLElement) {
  const post = root.querySelector('[data-slot="post-preview"]')
  await waitFor(() => expect(post).toHaveAttribute("data-status", "published"))
  await expect(post).toHaveFocus()
}

/* Approving swaps the post's buttons: the focus that was on "Approve and publish" stays on the post, not on the body. */
export const ApprovedByKeyboard: Story = {
  name: "Approved with the keyboard",
  args: { status: "pending" },
  render: (args) => <Publishing {...args} />,
  play: async ({ canvas, canvasElement }) => {
    canvas.getByRole("button", { name: "Approve and publish" }).focus()
    await userEvent.keyboard("{Enter}")
    await expectPublishedWithFocus(canvasElement)
    await expect(
      canvas.queryByRole("button", { name: "Approve and publish" }),
    ).toBeNull()
  },
}

/* While the `onApprove` Promise runs, the button stays pending: a second Enter doesn't approve again. */
export const SlowApproval: Story = {
  name: "Slow approval, with Enter pressed twice",
  args: { status: "pending" },
  render: (args) => <Publishing {...args} delay={300} />,
  play: async ({ args, canvas, canvasElement }) => {
    const approve = canvas.getByRole("button", { name: "Approve and publish" })
    approve.focus()
    await userEvent.keyboard("{Enter}")
    await userEvent.keyboard("{Enter}")
    await expect(args.onApprove).toHaveBeenCalledOnce()
    await expect(approve).toHaveAttribute("aria-busy", "true")
    await expectPublishedWithFocus(canvasElement)
  },
}
