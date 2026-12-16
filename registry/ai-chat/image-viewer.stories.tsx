import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconArrowsMaximize } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"

import { sampleImages } from "../.storybook/samples"
import { ImageViewer, type MediaItem } from "./image-viewer"

const [canyon, , springs, peak, , , moonlight, arch] = sampleImages

const gallery: MediaItem[] = [
  { ...peak, caption: "Holiday Kit standing, morning light" },
  { ...canyon, caption: "Holiday Kit on a wooden table, warm light" },
  { ...arch, caption: "Holiday Kit on a rock, with the sea behind it" },
  { ...springs, caption: "Holiday Kit with steam and soft light" },
]

const video: MediaItem = {
  kind: "video",
  poster: moonlight.src,
  alt: "Video: Holiday Kit unboxing",
  caption: "Holiday Kit unboxing",
  duration: 24,
  width: 1920,
  height: 1080,
}

/* The frame plays the preview: the inline viewer opens inside it and covers it, without letting the text below show. */
function Frame({
  phone,
  motion,
  children,
}: {
  phone?: boolean
  motion?: "reduce"
  children: React.ReactNode
}) {
  return (
    <div
      data-motion={motion}
      className={cn(
        "relative overflow-hidden bg-background ring-1 ring-border",
        phone
          ? "h-[640px] w-[360px] rounded-[28px]"
          : "h-[440px] w-[512px] rounded-xl",
      )}
    >
      <div aria-hidden="true" className="grid gap-3 px-10 py-8">
        {["w-4/5", "w-3/5", "mb-3.5 w-2/5", "w-4/5", "w-3/5", "w-2/5"].map(
          (width, index) => (
            <span
              key={`${index}-${width}`}
              className={cn("h-2 rounded-sm bg-border", width)}
            />
          ),
        )}
      </div>
      {children}
    </div>
  )
}

const meta = {
  title: "AI Chat/Media/Image viewer",
  component: ImageViewer,
  tags: ["autodocs"],
  args: { items: gallery, inline: true, defaultOpen: true, onDownload: fn() },
  decorators: [
    /* On the docs page the viewers mount together: none takes focus or traps Tab. */
    (Story, { args, viewMode }) => (
      <Story
        args={{ ...args, autoFocus: args.autoFocus ?? viewMode !== "docs" }}
      />
    ),
  ],
  render: (args) => (
    <Frame>
      <ImageViewer {...args} />
    </Frame>
  ),
} satisfies Meta<typeof ImageViewer>

export default meta
type Story = StoryObj<typeof meta>

const nextFrame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

/* The wheel and fingers go straight to the stage, as the browser delivers them; one frame between steps lets the zoom settle. */
async function wheel(stage: Element, deltaY: number, times = 1) {
  for (let step = 0; step < times; step++) {
    stage.dispatchEvent(
      new WheelEvent("wheel", { deltaY, bubbles: true, cancelable: true }),
    )
    await nextFrame()
  }
}

async function touch(
  target: Element,
  type: "pointerdown" | "pointermove" | "pointerup",
  pointerId: number,
  [clientX, clientY]: [number, number],
) {
  target.dispatchEvent(
    new PointerEvent(type, {
      pointerId,
      pointerType: "touch",
      clientX,
      clientY,
      bubbles: true,
    }),
  )
  await nextFrame()
}

/* The content fades in: wait for it to appear before looking at what is inside. */
async function opened() {
  const dialog = await screen.findByRole("dialog", {
    name: "Conversation images",
  })
  await waitFor(() => expect(dialog).toBeVisible())
  return within(dialog)
}

/* No arrows or counter; focus starts on Close, Tab doesn't leave the viewer and Download delivers the image. */
export const Single: Story = {
  name: "Single image",
  args: { items: [gallery[1]] },
  play: async ({ args }) => {
    const view = await opened()
    const dialog = screen.getByRole("dialog", { name: "Conversation images" })
    await expect(getComputedStyle(dialog).backgroundColor).toMatch(/^rgb\(/)
    await expect(dialog).toHaveAttribute("aria-modal", "true")
    await expect(dialog).toHaveAccessibleDescription(
      "+ and - change the zoom and 0 fits to the screen.",
    )
    await expect(getComputedStyle(dialog).transitionProperty).toBe("opacity")
    await expect(getComputedStyle(dialog).transitionDuration).toBe("0.15s")
    const close = view.getByRole("button", { name: "Close" })
    await expect(close).toHaveClass(
      "bg-media-control",
      "hover:bg-media-control-hover",
    )
    await waitFor(() => expect(close).toHaveFocus())
    await userEvent.tab({ shift: true })
    await expect(dialog).toContainElement(document.activeElement as HTMLElement)
    await userEvent.tab()
    await userEvent.tab()
    await expect(dialog).toContainElement(document.activeElement as HTMLElement)
    close.focus()
    await expect(view.queryByRole("button", { name: "Next image" })).toBeNull()
    await expect(view.queryByRole("status")).toBeNull()
    await expect(
      view.getByText("Holiday Kit on a wooden table, warm light"),
    ).toBeVisible()
    await userEvent.click(view.getByRole("button", { name: "Download" }))
    await expect(args.onDownload).toHaveBeenCalledWith(gallery[1], 0)
  },
}

/* Mounted open with autoFocus={false} (demo, restored state), focus stays where it is and Tab leaves; the next opening traps it. */
export const WithoutFocus: Story = {
  name: "Open without taking focus",
  args: { items: [gallery[1]], autoFocus: false },
  render: function Render(args) {
    const [open, setOpen] = React.useState(true)
    return (
      <div className="grid justify-items-start gap-2">
        <Frame>
          <ImageViewer {...args} open={open} onOpenChange={setOpen} />
        </Frame>
        <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
          Open again
        </Button>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const view = await opened()
    const dialog = screen.getByRole("dialog", { name: "Conversation images" })
    await expect(dialog).not.toHaveAttribute("aria-modal")
    await expect(dialog).not.toContainElement(
      document.activeElement as HTMLElement | null,
    )
    const close = view.getByRole("button", { name: "Close" })
    close.focus()
    await userEvent.tab()
    await expect(view.getByRole("button", { name: "Download" })).toHaveFocus()
    await userEvent.tab()
    const reopen = canvas.getByRole("button", { name: "Open again" })
    await expect(reopen).toHaveFocus()
    await userEvent.click(close)
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await userEvent.click(reopen)
    const again = await opened()
    await waitFor(() =>
      expect(again.getByRole("button", { name: "Close" })).toHaveFocus(),
    )
    await expect(
      screen.getByRole("dialog", { name: "Conversation images" }),
    ).toHaveAttribute("aria-modal", "true")
    await userEvent.tab({ shift: true })
    await expect(
      screen.getByRole("dialog", { name: "Conversation images" }),
    ).toContainElement(document.activeElement as HTMLElement)
  },
}

/* The arrows and the keyboard go through all of them; "View full screen" opens on the same image and returns focus. */
export const Gallery: Story = {
  name: "Gallery with previous and next",
  render: function Render(args) {
    const [index, setIndex] = React.useState(1)
    const [full, setFull] = React.useState(false)
    return (
      <div className="grid justify-items-start gap-2">
        <Frame>
          <ImageViewer {...args} index={index} onIndexChange={setIndex} />
        </Frame>
        <Button variant="raised" size="sm" onClick={() => setFull(true)}>
          <IconArrowsMaximize aria-hidden="true" />
          View full screen
        </Button>
        <ImageViewer
          items={args.items}
          index={index}
          onIndexChange={setIndex}
          open={full}
          onOpenChange={setFull}
        />
      </div>
    )
  },
  play: async ({ canvas }) => {
    const view = await opened()
    const count = view.getByRole("status")
    await expect(count).toHaveTextContent("2 / 4")
    await userEvent.click(view.getByRole("button", { name: "Next image" }))
    await expect(count).toHaveTextContent("3 / 4")
    await expect(
      view.getByText("Holiday Kit on a rock, with the sea behind it"),
    ).toBeVisible()
    await userEvent.keyboard("{ArrowRight}")
    await expect(count).toHaveTextContent("4 / 4")
    await userEvent.keyboard("{ArrowRight}")
    await expect(count).toHaveTextContent("1 / 4")
    await userEvent.keyboard("{ArrowLeft}")
    await expect(count).toHaveTextContent("4 / 4")
    await userEvent.click(view.getByRole("button", { name: "Previous image" }))
    await userEvent.click(view.getByRole("button", { name: "Previous image" }))
    await expect(count).toHaveTextContent("2 / 4")

    const opener = canvas.getByRole("button", { name: "View full screen" })
    await userEvent.click(opener)
    const dialogs = await screen.findAllByRole("dialog", {
      name: "Conversation images",
    })
    const full = dialogs[dialogs.length - 1]
    await waitFor(() => expect(full).toBeVisible())
    await expect(getComputedStyle(full).backgroundColor).toBe(
      "rgba(10, 10, 10, 0.7)",
    )
    await expect(within(full).getByRole("status")).toHaveTextContent("2 / 4")
    await userEvent.keyboard("{Escape}")
    await waitFor(() =>
      expect(screen.getAllByRole("dialog")).toHaveLength(dialogs.length - 1),
    )
    await waitFor(() => expect(opener).toHaveFocus())
  },
}

/* Play in the center and its own bar with the duration; the arrow keys inside the video don't switch items. */
export const Video: Story = {
  name: "Video",
  args: { items: [...gallery.slice(0, 3), video], defaultIndex: 3 },
  play: async () => {
    const view = await opened()
    const count = view.getByRole("status")
    await expect(count).toHaveTextContent("4 / 4")
    await expect(count).toHaveTextContent("Video 4 of 4")
    await expect(
      view.getByLabelText("Video: Holiday Kit unboxing"),
    ).not.toHaveAttribute("controls")
    await expect(view.getByText("0:00 / 0:24")).toBeVisible()
    await expect(view.getByText("Holiday Kit unboxing · 0:24")).toBeVisible()
    await expect(view.getByRole("button", { name: "Play video" })).toBeVisible()
    await userEvent.click(view.getByRole("button", { name: "Mute" }))
    await expect(
      view.getByLabelText("Video: Holiday Kit unboxing"),
    ).toHaveProperty("muted", true)
    await userEvent.click(view.getByRole("button", { name: "Unmute" }))
    const position = view.getByRole("slider", { name: "Video position" })
    position.focus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(count).toHaveTextContent("4 / 4")
    await expect(view.getByText("0:01 / 0:24")).toBeVisible()
    await userEvent.keyboard("{Home}")
    await expect(view.getByText("0:00 / 0:24")).toBeVisible()
  },
}

/* In Safari on iPhone the video has no `requestFullscreen`: Full screen uses `webkitEnterFullscreen`. */
export const VideoFullscreenIphone: Story = {
  name: "Full screen video on iPhone",
  args: { items: [video] },
  play: async () => {
    const view = await opened()
    const player = view.getByLabelText("Video: Holiday Kit unboxing")
    const enter = fn()
    Object.defineProperty(player, "requestFullscreen", { value: undefined })
    Object.defineProperty(player, "webkitEnterFullscreen", { value: enter })
    await userEvent.click(view.getByRole("button", { name: "Full screen" }))
    await expect(enter).toHaveBeenCalledOnce()
  },
}

/* Before the metadata, `webkitEnterFullscreen` throws InvalidStateError: the tap causes no uncaught error and the viewer stays open. */
export const VideoFullscreenIphoneNoMetadata: Story = {
  name: "Full screen video without metadata on iPhone",
  args: { items: [video] },
  play: async () => {
    const view = await opened()
    const player = view.getByLabelText("Video: Holiday Kit unboxing")
    const enter = fn(() => {
      throw new DOMException("No metadata", "InvalidStateError")
    })
    Object.defineProperty(player, "requestFullscreen", { value: undefined })
    Object.defineProperty(player, "webkitEnterFullscreen", { value: enter })
    const errors: unknown[] = []
    const record = (event: ErrorEvent) => {
      errors.push(event.error)
      event.preventDefault()
    }
    window.addEventListener("error", record)
    try {
      await userEvent.click(view.getByRole("button", { name: "Full screen" }))
    } finally {
      window.removeEventListener("error", record)
    }
    await expect(enter).toHaveBeenCalledOnce()
    await expect(errors).toEqual([])
    await expect(
      screen.getByRole("dialog", { name: "Conversation images" }),
    ).toBeVisible()
  },
}

/* An image still arriving shows the frame with the spinner, with no visible text and without its caption. */
export const Loading: Story = {
  name: "Loading",
  args: {
    items: gallery.map((item, index) =>
      index === 2 ? { ...item, pending: true } : item,
    ),
    defaultIndex: 2,
  },
  play: async () => {
    const view = await opened()
    await expect(view.getByRole("img", { name: "Loading image" })).toBeVisible()
    await expect(view.getByRole("status")).toHaveTextContent("3 / 4")
    await expect(
      view.queryByText("Holiday Kit on a rock, with the sea behind it"),
    ).toBeNull()
  },
}

/* + zooms in, dragging pans, 0 resets; "Fit to screen" only shows when zoomed, and closing resets the zoom. */
export const Zoomed: Story = {
  name: "Zoomed (drag)",
  args: { items: [gallery[2]] },
  render: function Render(args) {
    const [open, setOpen] = React.useState(true)
    return (
      <div className="grid justify-items-start gap-2">
        <Frame>
          <ImageViewer {...args} open={open} onOpenChange={setOpen} />
        </Frame>
        <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
          Open again
        </Button>
      </div>
    )
  },
  play: async ({ canvas }) => {
    let view = await opened()
    const zoomedIn = view.getByRole("img", { name: arch.alt })
    await waitFor(() => expect(zoomedIn).toHaveStyle({ opacity: "1" }))
    await expect(getComputedStyle(zoomedIn).backgroundImage).toContain(
      "repeating-conic-gradient",
    )
    await userEvent.keyboard("++")
    await expect(zoomedIn.style.transform).toContain("scale(1.5625)")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await userEvent.click(canvas.getByRole("button", { name: "Open again" }))
    view = await opened()
    const image = view.getByRole("img", { name: arch.alt })
    await waitFor(() => expect(image).toHaveStyle({ opacity: "1" }))
    await expect(image.style.transform).toContain("scale(1)")
    await waitFor(() => expect(image).toHaveStyle({ opacity: "1" }))
    await expect(
      view.queryByRole("button", { name: "Fit to screen" }),
    ).toBeNull()
    await userEvent.keyboard("++")
    await expect(image.style.transform).toContain("scale(1.5625)")
    const fit = view.getByRole("button", { name: "Fit to screen" })
    await userEvent.keyboard("0")
    await expect(image.style.transform).toContain("scale(1)")
    await expect(fit).not.toBeInTheDocument()
    await userEvent.keyboard("+++")
    const box = image.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    await userEvent.pointer([
      {
        keys: "[MouseLeft>]",
        target: image,
        coords: { clientX: x, clientY: y },
      },
      { target: image, coords: { clientX: x - 40, clientY: y + 24 } },
      { keys: "[/MouseLeft]", target: image },
    ])
    await expect(image.style.transform).toContain("translate(-40px, 24px)")
    await expect(
      view.getByRole("button", { name: "Fit to screen" }),
    ).toBeVisible()
    await userEvent.keyboard("-")
    await expect(image.style.transform).toContain("scale(1.5625)")
    await userEvent.keyboard("--")
    await expect(image.style.transform).toContain("scale(1)")
    await expect(
      view.queryByRole("button", { name: "Fit to screen" }),
    ).toBeNull()
    await userEvent.keyboard("+++")
  },
}

/* The wheel zooms up to 8x and back to 1x; a two-finger pinch zooms and pans together. */
export const WheelAndPinch: Story = {
  name: "Zoom with the wheel and pinch (from 1x to 8x)",
  args: { items: [gallery[2]] },
  play: async () => {
    const view = await opened()
    const image = view.getByRole("img", { name: arch.alt })
    await waitFor(() => expect(image).toHaveStyle({ opacity: "1" }))
    const stage = image.closest("[data-slot=image-viewer-stage]") as HTMLElement
    await wheel(stage, -100)
    await waitFor(() => expect(image.style.transform).toContain("scale(1.15)"))
    await wheel(stage, -100, 20)
    await waitFor(() => expect(image.style.transform).toContain("scale(8)"))
    await expect(
      view.getByRole("button", { name: "Fit to screen" }),
    ).toBeVisible()
    await wheel(stage, 100, 20)
    await waitFor(() =>
      expect(image.style.transform).toBe("translate(0px, 0px) scale(1)"),
    )
    stage.setPointerCapture = () => undefined
    const box = image.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    await touch(image, "pointerdown", 21, [x - 20, y])
    await touch(image, "pointerdown", 22, [x + 20, y])
    await touch(image, "pointermove", 22, [x + 60, y])
    await touch(image, "pointerup", 22, [x + 60, y])
    await touch(image, "pointerup", 21, [x - 20, y])
    await waitFor(() =>
      expect(image.style.transform).toBe("translate(20px, 0px) scale(2)"),
    )
  },
}

/* With reduced motion (from the system or the app), the viewer appears and disappears without the fade. */
export const ReducedMotion: Story = {
  name: "Reduced motion (no fade)",
  args: { items: [gallery[0]] },
  render: (args) => (
    <Frame motion="reduce">
      <ImageViewer {...args} />
    </Frame>
  ),
  play: async () => {
    await opened()
    const dialog = screen.getByRole("dialog", { name: "Conversation images" })
    await expect(getComputedStyle(dialog).transitionProperty).toBe("none")
  },
}

/* Outside a frame, the overlay covers the whole screen and the buttons respect the device's safe area. */
export const FullScreen: Story = {
  name: "Full screen (safe area)",
  args: { inline: false, items: [gallery[0]] },
  render: (args) => <ImageViewer {...args} />,
  play: async () => {
    const view = await opened()
    const dialog = screen.getByRole("dialog", { name: "Conversation images" })
    await expect(getComputedStyle(dialog).position).toBe("fixed")
    const box = dialog.getBoundingClientRect()
    await expect([box.width, box.height]).toEqual([
      window.innerWidth,
      window.innerHeight,
    ])
    await expect(dialog.className).toContain("env(safe-area-inset-top)")
    await expect(dialog.className).toContain("env(safe-area-inset-bottom)")
    const close = view.getByRole("button", { name: "Close" })
    await expect(close.getBoundingClientRect().top).toBe(16)
  },
}

/* On a phone the viewer fills the screen; a tall image fills the frame and the arrows stay within thumb reach. */
export const Phone: Story = {
  name: "Phone",
  args: { defaultIndex: 0 },
  render: (args) => (
    <Frame phone>
      <ImageViewer {...args} />
    </Frame>
  ),
  play: async () => {
    const view = await opened()
    await expect(view.getByRole("status")).toHaveTextContent("1 / 4")
    await userEvent.click(view.getByRole("button", { name: "Previous image" }))
    await expect(view.getByRole("status")).toHaveTextContent("4 / 4")
    await userEvent.click(view.getByRole("button", { name: "Next image" }))
    await expect(view.getByRole("status")).toHaveTextContent("1 / 4")
    await waitFor(() =>
      expect(view.getByRole("img", { name: peak.alt })).toHaveStyle({
        opacity: "1",
      }),
    )
  },
}
