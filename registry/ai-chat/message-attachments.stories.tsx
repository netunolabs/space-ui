import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import {
  expect,
  fireEvent,
  fn,
  screen,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { Button } from "@/components/ui/button"

import { sampleImages } from "../.storybook/samples"
import type { MediaItem } from "./image-viewer"
import {
  type FileAttachment,
  MessageAttachments,
  MessageImage,
} from "./message-attachments"

const [canyon, , , peak, , , moonlight, arch] = sampleImages

const photos: MediaItem[] = [
  { ...canyon, name: "holiday-kit-photo-1.jpg", width: 560, height: 384 },
  { ...arch, name: "holiday-kit-photo-2.jpg", width: 560, height: 435 },
]

const delivered: MediaItem[] = [
  { ...peak, name: "holiday-kit-carousel-1.jpg", width: 409, height: 560 },
  { ...canyon, name: "holiday-kit-carousel-2.jpg", width: 560, height: 384 },
  { ...arch, name: "holiday-kit-carousel-3.jpg", width: 560, height: 435 },
]

/* The peak sample has the painting's dark frame at the edges: the 4:5 tile crops it, like the prototype. */
const cropFrame = "[&_img]:scale-108"

const briefing: FileAttachment = {
  name: "holiday-briefing.pdf",
  size: 240 * 1024,
  type: "application/pdf",
}

/* formatBytes separates the number from the unit with a non-breaking space, and the accessible name is compared as is. */
const briefingName = "holiday-briefing.pdf · 240\u00a0KB"

const budget: FileAttachment = {
  name: "december-budget.xlsx",
  size: Math.round(1.2 * 1024 * 1024),
}

/* The conversation around it is make-believe: the bubble and the agent's text come from other components. */
function Surface({
  from,
  children,
}: {
  from: "person" | "agent"
  children: React.ReactNode
}) {
  return (
    <div
      className={
        from === "person"
          ? "flex w-[504px] max-w-full flex-col items-end rounded-xl p-4 text-sm ring-1 ring-border"
          : "grid w-[504px] max-w-full justify-items-start rounded-xl p-4 text-sm ring-1 ring-border"
      }
    >
      {children}
    </div>
  )
}

function Bubble({ children }: { children: React.ReactNode }) {
  return (
    <p className="max-w-[75%] rounded-[14px] bg-surface-recessed px-3.5 py-2">
      {children}
    </p>
  )
}

const openCover = fn()

const meta = {
  title: "AI Chat/Media/Images and attachments in the message",
  component: MessageAttachments,
  tags: ["autodocs"],
  args: { from: "person", onOpenFile: fn(), onDownload: fn() },
  render: ({ from = "person", ...args }) => (
    <Surface from={from}>
      <Bubble>New Holiday Kit photos for the carousel</Bubble>
      <MessageAttachments from={from} {...args} />
    </Surface>
  ),
} satisfies Meta<typeof MessageAttachments>

export default meta
type Story = StoryObj<typeof meta>

async function openedViewer() {
  const dialog = await screen.findByRole("dialog")
  await waitFor(() => expect(dialog).toBeVisible())
  return within(dialog)
}

export const OnlyImages: Story = {
  name: "Images only",
  args: { media: photos },
  play: async ({ canvas }) => {
    const first = canvas.getByRole("button", {
      name: "holiday-kit-photo-1.jpg",
    })
    await expect(
      canvas.getByRole("button", { name: "holiday-kit-photo-2.jpg" }),
    ).toBeVisible()
    await userEvent.click(first)
    const viewer = await openedViewer()
    await expect(viewer.getByRole("status")).toHaveTextContent("1 / 2")
    await userEvent.keyboard("{ArrowRight}")
    await expect(viewer.getByRole("status")).toHaveTextContent("2 / 2")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(first).toHaveFocus())
  },
}

export const OnlyFiles: Story = {
  name: "Files only",
  args: { files: [briefing, budget] },
  render: (args) => (
    <Surface from="person">
      <Bubble>Here are the briefing and the December budget spreadsheet</Bubble>
      <MessageAttachments {...args} />
    </Surface>
  ),
  play: async ({ canvas, args }) => {
    const pdf = canvas.getByRole("button", {
      name: briefingName,
    })
    await expect(pdf).toHaveAttribute("title", briefingName)
    await expect(pdf).toHaveClass("hover:bg-accent")
    await expect(pdf.querySelector(".tabler-icon-file-type-pdf")).not.toBeNull()
    const sheet = canvas.getByRole("button", {
      name: "december-budget.xlsx · 1.2\u00a0MB",
    })
    await expect(sheet).toBeVisible()
    await expect(
      sheet.querySelector(".tabler-icon-file-spreadsheet"),
    ).not.toBeNull()
    await userEvent.click(pdf)
    await expect(args.onOpenFile).toHaveBeenCalledWith(briefing, 0)
  },
}

/* In a narrow column, a long file name ends in an ellipsis inside its chip. */
export const LongFileNarrow: Story = {
  name: "Long file name, narrow",
  args: {
    from: "agent",
    files: [
      { name: "holiday-kit-campaign-briefing-final-version.pdf", size: 2048 },
    ],
  },
  render: (args) => (
    <div className="w-48">
      <MessageAttachments {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector(
      '[data-slot="message-attachments"]',
    )
    const chip = canvasElement.querySelector(
      '[data-slot="message-attachment-file"]',
    )
    if (!root || !chip) throw new Error("attachment missing")
    await expect(chip.getBoundingClientRect().right).toBeLessThanOrEqual(
      root.getBoundingClientRect().right,
    )
  },
}

export const ImagesAndFiles: Story = {
  name: "Images and files",
  args: { media: photos, files: [briefing] },
  render: (args) => (
    <Surface from="person">
      <Bubble>Use these photos, and here is the briefing</Bubble>
      <MessageAttachments {...args} />
    </Surface>
  ),
  play: async ({ canvas, args }) => {
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: "holiday-kit-photo-1.jpg" }),
    ).toHaveFocus()
    await userEvent.tab()
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: briefingName }),
    ).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onOpenFile).toHaveBeenCalledWith(briefing, 0)
  },
}

export const Video: Story = {
  name: "Video (thumbnail with play)",
  args: {
    media: [
      {
        kind: "video",
        name: "holiday-kit-unboxing.mp4",
        alt: "Holiday Kit unboxing video",
        poster: moonlight.src,
        duration: 24,
        width: 560,
        height: 428,
      },
    ],
  },
  render: (args) => (
    <Surface from="person">
      <Bubble>Does this video work for the kit Reel?</Bubble>
      <MessageAttachments {...args} />
    </Surface>
  ),
  play: async ({ canvas }) => {
    const thumb = canvas.getByRole("button", {
      name: "holiday-kit-unboxing.mp4, 0:24 video",
    })
    await expect(thumb).toHaveTextContent("0:24")
    thumb.focus()
    await userEvent.keyboard("{Enter}")
    const viewer = await openedViewer()
    await expect(
      viewer.getByLabelText("Holiday Kit unboxing video"),
    ).toBeInTheDocument()
    await expect(
      viewer.getByRole("button", { name: "Play video" }),
    ).toBeVisible()
    await userEvent.click(viewer.getByRole("button", { name: "Close" }))
    await waitFor(() => expect(thumb).toHaveFocus())
  },
}

export const InlineImage: Story = {
  name: "Image inside the reply",
  render: () => (
    <Surface from="agent">
      <p>
        I put together the carousel cover in 4:5, with the kit up front and warm
        light:
      </p>
      <MessageImage
        src={peak.src}
        alt="Cover of the Holiday Kit carousel"
        width={1080}
        height={1350}
        className={cropFrame}
      />
      <p>If you like it, I'll do the other two in the same style.</p>
    </Surface>
  ),
  play: async ({ canvas }) => {
    const image = canvas.getByRole("img", {
      name: "Cover of the Holiday Kit carousel",
    })
    const button = canvas.getByRole("button", {
      name: "Cover of the Holiday Kit carousel",
    })
    await expect(button.style.aspectRatio).toBe("1080 / 1350")
    await waitFor(() => expect(button).toHaveAttribute("data-state", "ready"))
    await expect(image).toHaveAttribute("loading", "lazy")
    await expect(image).toHaveAttribute("decoding", "async")
    await userEvent.click(button)
    const viewer = await openedViewer()
    await expect(viewer.queryByRole("status")).toBeNull()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(button).toHaveFocus())
  },
}

/* Without `onOpenFile`, the file is only text: it doesn't promise a click that does nothing. */
export const DeliveredByAgent: Story = {
  name: "Attachments delivered by the agent",
  args: {
    from: "agent",
    onOpenFile: undefined,
    media: delivered,
    files: [
      { name: "holiday-kit-captions.txt", size: 2048, type: "text/plain" },
    ],
  },
  render: (args) => (
    <Surface from="agent">
      <p>Done: the three carousel images and the captions.</p>
      <MessageAttachments {...args} />
    </Surface>
  ),
  play: async ({ canvas, canvasElement }) => {
    const thumbs = canvas.getAllByRole("button", {
      name: /^holiday-kit-carousel/,
    })
    await expect(thumbs).toHaveLength(3)
    const image = canvasElement.querySelector("img")
    await expect(image?.getBoundingClientRect().height).toBe(96)
    await expect(
      canvas.queryByRole("button", { name: /holiday-kit-captions/ }),
    ).toBeNull()
    const text = canvas.getByTitle("holiday-kit-captions.txt · 2 KB")
    await expect(text).toBeVisible()
    await expect(text.querySelector(".tabler-icon-file-text")).not.toBeNull()
    await userEvent.click(thumbs[2])
    const viewer = await openedViewer()
    await expect(viewer.getByRole("status")).toHaveTextContent("3 / 3")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  },
}

export const LoadingImage: Story = {
  name: "Image loading",
  render: () => (
    <Surface from="agent">
      <p>I put together the carousel cover in 4:5:</p>
      <MessageImage
        pending
        alt="Cover of the Holiday Kit carousel"
        width={1080}
        height={1350}
      />
    </Surface>
  ),
  play: async ({ canvas }) => {
    const tile = canvas.getByRole("img", { name: "Loading image" })
    await expect(tile.getBoundingClientRect().height).toBeGreaterThan(300)
    await expect(canvas.queryByRole("button")).toBeNull()
  },
}

/* Without alt in the markdown, the image is named "Image", on the button and in the viewer. */
export const ImageWithoutAlt: Story = {
  name: "Image without alt text",
  render: () => (
    <Surface from="agent">
      <p>Look at the palette I picked for the Holiday Kit:</p>
      <MessageImage src={canyon.src} width={560} height={384} />
    </Surface>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Image" })
    await expect(canvas.getByRole("img", { name: "Image" })).toBeVisible()
    await userEvent.click(button)
    const viewer = await openedViewer()
    await expect(viewer.getByRole("img", { name: "Image" })).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(button).toHaveFocus())
  },
}

/* With reduced motion, the arriving image and thumbnail stay still, without the pulse. */
export const LoadingReduced: Story = {
  name: "Loading, with reduced motion",
  render: () => (
    <div data-motion="reduce" className="grid gap-3">
      <Surface from="agent">
        <MessageImage pending alt="Carousel cover" width={1080} height={1350} />
      </Surface>
      <Surface from="person">
        <MessageAttachments
          media={[{ name: "holiday-kit-photo-3.jpg", alt: "", pending: true }]}
        />
      </Surface>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const pulses = canvasElement.querySelectorAll("[data-slot=skeleton]")
    await expect(pulses).toHaveLength(2)
    for (const pulse of pulses) {
      await expect(pulse).toHaveClass("animate-pulse")
      await expect(getComputedStyle(pulse).animationName).toBe("none")
    }
    await expect(
      canvasElement.querySelector("[data-slot=message-image]"),
    ).toHaveAccessibleName("Loading image")
  },
}

export const MissingImage: Story = {
  name: "Image unavailable",
  render: () => (
    <Surface from="agent">
      <p>This is the cover we approved yesterday:</p>
      <MessageImage
        src="data:image/png;base64,AAAA"
        alt="Approved Holiday Kit cover"
        width={1080}
        height={1350}
      />
      <p>If you want, I can generate it again from the same request.</p>
    </Surface>
  ),
  play: async ({ canvas }) => {
    const missing = await canvas.findByRole("img", {
      name: "Image unavailable",
    })
    await expect(missing).toHaveTextContent("Image unavailable")
    await expect(canvas.queryByRole("button")).toBeNull()
  },
}

export const Sending: Story = {
  name: "Sending (thumbnail loading)",
  args: {
    media: [
      ...photos,
      { name: "holiday-kit-photo-3.jpg", alt: "", pending: true },
      {
        kind: "video",
        name: "holiday-kit-behind-the-scenes.mp4",
        alt: "",
        src: "data:video/mp4;base64,AAAA",
        duration: 12,
      },
    ],
  },
  play: async ({ canvas }) => {
    const video = canvas.getByRole("button", {
      name: "holiday-kit-behind-the-scenes.mp4, 0:12 video",
    })
    await expect(video).toHaveAttribute("data-state", "first-frame")
    const frame = video.querySelector("video")
    await expect(frame).toHaveAttribute("preload", "metadata")
    await expect(frame).toHaveAttribute("playsinline")
    await expect(frame).toHaveProperty("muted", true)
    await expect(frame).not.toHaveAttribute("controls")
    const sending = canvas.getByRole("button", {
      name: "holiday-kit-photo-3.jpg, loading",
    })
    await expect(sending).toHaveAttribute("data-state", "waiting")
    await expect(
      canvas.getByRole("button", { name: "holiday-kit-photo-1.jpg" }),
    ).toBeVisible()
  },
}

/* With `onOpenMedia` and `onOpen`, the app opens the media in the conversation gallery: this viewer doesn't mount. */
export const OpensElsewhere: Story = {
  name: "Opening in the conversation gallery",
  args: { media: photos, onOpenMedia: fn() },
  render: (args) => (
    <div className="grid gap-3">
      <Surface from="person">
        <Bubble>New Holiday Kit photos for the carousel</Bubble>
        <MessageAttachments {...args} />
      </Surface>
      <Surface from="agent">
        <p>This is the cover I'm going to use:</p>
        <MessageImage
          src={canyon.src}
          alt="Cover of the Holiday Kit carousel"
          width={560}
          height={384}
          onOpen={openCover}
        />
      </Surface>
    </div>
  ),
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "holiday-kit-photo-2.jpg" }),
    )
    await expect(args.onOpenMedia).toHaveBeenCalledWith(1, photos[1])
    await userEvent.click(
      canvas.getByRole("button", { name: "Cover of the Holiday Kit carousel" }),
    )
    await expect(openCover).toHaveBeenCalledOnce()
    await expect(screen.queryByRole("dialog")).toBeNull()
  },
}

/* Story only: the app removes the message images with the viewer open, and the outside button brings them back. */
function Removing(args: React.ComponentProps<typeof MessageAttachments>) {
  const [shown, setShown] = React.useState(true)
  return (
    <Surface from="person">
      <div className="flex gap-2">
        <Button variant="raised" size="sm" onClick={() => setShown(false)}>
          Remove the images
        </Button>
        <Button variant="raised" size="sm" onClick={() => setShown(true)}>
          Bring back the images
        </Button>
      </div>
      <MessageAttachments
        {...args}
        media={shown ? photos : []}
        files={[briefing]}
      />
    </Surface>
  )
}

/* The images leave with the viewer open: it closes and doesn't reopen on its own when they come back. */
export const MediaRemovedWhileOpen: Story = {
  name: "Images leave with the viewer open",
  render: (args) => <Removing {...args} />,
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "holiday-kit-photo-1.jpg" }),
    )
    await openedViewer()
    fireEvent.click(
      canvas.getByRole("button", { name: "Remove the images", hidden: true }),
    )
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    fireEvent.click(
      canvas.getByRole("button", { name: "Bring back the images" }),
    )
    await expect(
      canvas.getByRole("button", { name: "holiday-kit-photo-1.jpg" }),
    ).toBeVisible()
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    await expect(screen.queryByRole("dialog")).toBeNull()
  },
}

/* Story only: the agent redoes the image with the viewer open, and the outside button delivers it back. */
function RedoingImage() {
  const [pending, setPending] = React.useState(false)
  return (
    <Surface from="agent">
      <div className="flex gap-2">
        <Button variant="raised" size="sm" onClick={() => setPending(true)}>
          Redo the image
        </Button>
        <Button variant="raised" size="sm" onClick={() => setPending(false)}>
          Deliver the image
        </Button>
      </div>
      <MessageImage
        src={canyon.src}
        alt="Cover of the Holiday Kit carousel"
        width={560}
        height={384}
        pending={pending}
      />
    </Surface>
  )
}

/* The redone image leaves the open viewer: it closes, focus waits on the frame and goes back to the image, never to the body. */
export const ImageRedoneWhileOpen: Story = {
  name: "Image redone with the viewer open",
  render: () => <RedoingImage />,
  play: async ({ canvas }) => {
    const image = { name: "Cover of the Holiday Kit carousel" }
    await userEvent.click(canvas.getByRole("button", image))
    await openedViewer()
    fireEvent.click(
      canvas.getByRole("button", { name: "Redo the image", hidden: true }),
    )
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    const waiting = canvas.getByRole("img", { name: "Loading image" })
    await expect(waiting).toBeVisible()
    await waitFor(() => expect(waiting).toHaveFocus())
    fireEvent.click(canvas.getByRole("button", { name: "Deliver the image" }))
    const back = await canvas.findByRole("button", image)
    await expect(back).toBeVisible()
    await waitFor(() => expect(back).toHaveFocus())
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    await expect(screen.queryByRole("dialog")).toBeNull()
  },
}

/* The person clicks another message while the image is redone: when it arrives, focus doesn't jump to the button. */
export const ImageRedoneAfterLeaving: Story = {
  name: "Image redone after the person leaves",
  render: () => (
    <div className="grid gap-3">
      <p className="text-sm">Can you change the background to a warmer tone?</p>
      <RedoingImage />
    </div>
  ),
  play: async ({ canvas }) => {
    const image = { name: "Cover of the Holiday Kit carousel" }
    await userEvent.click(canvas.getByRole("button", image))
    await openedViewer()
    fireEvent.click(
      canvas.getByRole("button", { name: "Redo the image", hidden: true }),
    )
    const waiting = await canvas.findByRole("img", {
      name: "Loading image",
    })
    await waitFor(() => expect(waiting).toHaveFocus())
    await userEvent.click(canvas.getByText(/warmer tone/))
    await expect(document.body).toHaveFocus()
    fireEvent.click(canvas.getByRole("button", { name: "Deliver the image" }))
    const back = await canvas.findByRole("button", image)
    await expect(back).toBeVisible()
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    await expect(back).not.toHaveFocus()
    await expect(document.body).toHaveFocus()
  },
}
