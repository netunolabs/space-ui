import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, screen, userEvent, waitFor } from "storybook/test"

import { Toaster } from "@/components/ui/toast"

import { sampleImages } from "../.storybook/samples"
import { CompactComposer } from "./compact-composer"
import { Composer } from "./composer"
import {
  AttachmentCount,
  type ComposerAttachment,
  ComposerAttachments,
  type ComposerAttachmentsProps,
} from "./composer-attachments"
import { ComposerMenu } from "./composer-menu"
import { type ModelOption, ModelPicker } from "./model-picker"
import { SendButton } from "./send-button"
import { VoiceButton } from "./voice-recorder"

const [, beach, , , sunset, , moonlight, arch] = sampleImages

const photo: ComposerAttachment = {
  id: "photo-1",
  name: "holiday-kit-window.jpg",
  kind: "image",
  src: beach.src,
}

const sending: ComposerAttachment = {
  id: "photo-2",
  name: "holiday-kit-table.jpg",
  kind: "image",
  src: sunset.src,
  uploading: true,
}

const video: ComposerAttachment = {
  id: "video-1",
  name: "unboxing-carla.mp4",
  kind: "video",
  src: moonlight.src,
  duration: 24,
}

const guide: ComposerAttachment = {
  id: "pdf-1",
  name: "brand-guide-2026.pdf",
  kind: "file",
}

const prices: ComposerAttachment = {
  id: "xlsx-1",
  name: "holiday-price-list.xlsx",
  kind: "file",
  uploading: true,
}

const models: ModelOption[] = [{ value: "opus-5.5", name: "Opus 5.5" }]

const meta = {
  title: "AI Chat/Composer/Composer attachments",
  component: ComposerAttachments,
  tags: ["autodocs"],
  args: { items: [photo], onRemove: fn(), onOpen: fn() },
  decorators: [
    (Story) => (
      <div className="w-fit min-w-36 rounded-xl bg-background py-2 shadow-composer">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ComposerAttachments>

export default meta
type Story = StoryObj<typeof meta>

const opacityOf = (element: Element) => getComputedStyle(element).opacity

/* The thumbnail opens the viewer; the X only shows on hover or focus. */
export const ImageAttached: Story = {
  name: "Image attached",
  play: async ({ args, canvas }) => {
    const remove = canvas.getByRole("button", {
      name: "Remove holiday-kit-window.jpg",
    })
    await expect(opacityOf(remove)).toBe("0")
    const open = canvas.getByRole("button", {
      name: "Open holiday-kit-window.jpg",
    })
    await userEvent.click(open)
    await expect(args.onOpen).toHaveBeenCalledWith("photo-1")
    open.blur()
    await userEvent.unhover(open)
    await waitFor(() => expect(opacityOf(remove)).toBe("0"))
  },
}

export const VideoAttached: Story = {
  name: "Video attached",
  args: { items: [video] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("0:24")).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Open unboxing-carla.mp4" }),
    ).toBeInTheDocument()
  },
}

/* The thumbnail sits at 50% with the "Sending" banner; the screen reader hears the file name. */
export const ImageUploading: Story = {
  name: "Image sending",
  args: { items: [sending] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Sending holiday-kit-table.jpg",
    )
  },
}

/* The full name goes in the title; removing keeps focus where it was. */
export const FileAttached: Story = {
  name: "File attached",
  args: { items: [guide] },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByTitle("brand-guide-2026.pdf")).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove brand-guide-2026.pdf" }),
    )
    await expect(args.onRemove).toHaveBeenCalledWith("pdf-1")
  },
}

export const FileUploading: Story = {
  name: "File sending",
  args: { items: [prices] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Sending holiday-price-list.xlsx",
    )
  },
}

export const Failed: Story = {
  name: "Error attaching",
  args: {
    items: [guide],
    error: "Couldn't attach photo.heic: format not supported",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Couldn't attach photo.heic: format not supported",
    )
  },
}

/* In the compact composer, a counter replaces the thumbnails and says how many there are and how many are uploading. */
export const Compact: Story = {
  name: "Compact (counter)",
  decorators: [
    (Story) => (
      <div className="w-[min(728px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <CompactComposer
      label="Message to Paid media"
      value="Use these photos in the carousel and follow the brand guide"
      start={<AttachmentCount items={[photo, sending, guide]} />}
      end={
        <>
          <VoiceButton />
          <SendButton hasDraft uploading />
        </>
      }
    />
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText("3 attachments, 1 sending"),
    ).toBeInTheDocument()
    await expect(canvas.getByText("3")).toBeVisible()
  },
}

/* The X shows with focus inside the thumbnail, as on hover (the synthetic event does not trigger :hover). */
export const RemoveOnHover: Story = {
  name: "Remove on hover",
  args: {
    items: [{ ...photo, id: "photo-3", name: "beach-arch.jpg", src: arch.src }],
  },
  play: async ({ args, canvas }) => {
    const remove = canvas.getByRole("button", {
      name: "Remove beach-arch.jpg",
    })
    const tile = canvas.getByRole("button", { name: "Open beach-arch.jpg" })
    await userEvent.tab()
    await userEvent.tab()
    await expect(remove).toHaveFocus()
    await waitFor(() => expect(opacityOf(remove)).toBe("1"))
    await userEvent.keyboard("{Enter}")
    await expect(args.onRemove).toHaveBeenCalledWith("photo-3")
    remove.blur()
    await waitFor(() => expect(opacityOf(remove)).toBe("0"))
    await userEvent.click(tile)
    await expect(args.onOpen).toHaveBeenCalledWith("photo-3")
    await waitFor(() => expect(opacityOf(remove)).toBe("1"))
  },
}

/* With a photo uploading, Enter and send wait (`canSubmit` and `uploading` go together); removing keeps
   the cursor in the editor. */
type InComposerArgs = ComposerAttachmentsProps & {
  onSend?: (text: string) => void
}

export const InComposer: StoryObj<InComposerArgs> = {
  name: "In the composer, with an attachment uploading",
  decorators: [
    (Story) => (
      <div className="w-[min(728px,calc(100vw-2rem))] p-3">
        <Story />
      </div>
    ),
  ],
  render: ({ onSend, ...args }) => (
    <Composer
      label="Message to Paid media"
      defaultValue="Use these photos in the carousel and follow the brand guide"
      shortcut={null}
      canSubmit={false}
      onSubmit={(text) => onSend?.(text)}
      onCollapse={() => {}}
      tray={<ComposerAttachments {...args} />}
      start={
        <>
          <ComposerMenu />
          <ModelPicker models={models} />
        </>
      }
      end={
        <>
          <VoiceButton />
          <SendButton hasDraft uploading />
        </>
      }
    />
  ),
  args: { items: [photo, sending, guide], onSend: fn() },
  play: async ({ args, canvasElement }) => {
    const field = screen.getByRole("textbox", {
      name: "Message to Paid media",
    })
    await userEvent.click(field)
    await userEvent.keyboard("{Enter}")
    await expect(args.onSend).not.toHaveBeenCalled()
    await userEvent.click(
      screen.getByRole("button", { name: "Remove holiday-kit-window.jpg" }),
    )
    await expect(args.onRemove).toHaveBeenCalledWith("photo-1")
    await expect(field).toHaveFocus()
    await waitFor(() =>
      expect(
        canvasElement.querySelector("[data-slot=composer-live]"),
      ).toHaveTextContent("holiday-kit-window.jpg removed"),
    )
    await expect(
      screen.getByRole("button", { name: "Send. Waiting for the attachments" }),
    ).toHaveAttribute("aria-disabled", "true")
  },
}

/* Two attachments with the same name: the second shows as "name 2", on screen and in the button names. */
export const DuplicateNames: Story = {
  name: "Repeated names",
  args: {
    items: [
      photo,
      { ...photo, id: "photo-4", src: arch.src },
      guide,
      { ...guide, id: "pdf-2" },
    ],
  },
  play: async ({ args, canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Open holiday-kit-window 2.jpg" }),
    ).toBeVisible()
    await expect(canvas.getByText("brand-guide-2026 2.pdf")).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove brand-guide-2026 2.pdf" }),
    )
    await expect(args.onRemove).toHaveBeenCalledWith("pdf-2")
  },
}

function UndoDemo(props: ComposerAttachmentsProps) {
  const [items, setItems] = React.useState(props.items)
  return (
    <ComposerAttachments
      {...props}
      items={items}
      onRemove={(id) => {
        props.onRemove?.(id)
        setItems((current) => current.filter((item) => item.id !== id))
      }}
      onRestore={(restored) => {
        props.onRestore?.(restored)
        setItems((current) =>
          props.items.filter(
            (item) => item.id === restored.id || current.includes(item),
          ),
        )
      }}
    />
  )
}

/* With `onRestore`, removing shows a toast with Undo, which brings the attachment back to the same place. */
export const UndoRemove: Story = {
  name: "Remove with undo",
  args: { items: [photo, video, guide], onRestore: fn() },
  decorators: [
    (Story) => (
      <>
        <Story />
        <Toaster />
      </>
    ),
  ],
  render: (args) => <UndoDemo {...args} />,
  play: async ({ args, canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove unboxing-carla.mp4" }),
    )
    await expect(args.onRemove).toHaveBeenCalledWith("video-1")
    await expect(canvas.queryByText("0:24")).toBeNull()
    await screen.findByText("unboxing-carla.mp4 removed")
    await userEvent.click(screen.getByRole("button", { name: "Undo" }))
    await expect(args.onRestore).toHaveBeenCalledWith(video)
    const tiles = canvas.getAllByRole("button", { name: /^Open/ })
    await expect(tiles.map((tile) => tile.getAttribute("aria-label"))).toEqual([
      "Open holiday-kit-window.jpg",
      "Open unboxing-carla.mp4",
    ])
  },
}

function KeyboardDemo(props: ComposerAttachmentsProps) {
  const [items, setItems] = React.useState(props.items)
  return (
    <Composer
      label="Message to Paid media"
      shortcut={null}
      tray={
        <ComposerAttachments
          {...props}
          items={items}
          onRemove={(id) => {
            props.onRemove?.(id)
            setItems((current) => current.filter((item) => item.id !== id))
          }}
        />
      }
    />
  )
}

/* With the keyboard, the removed X passes focus to the X that took its place, the previous one and, on the last, the editor. */
export const RemoveWithKeyboard: Story = {
  name: "Remove with the keyboard",
  args: { items: [photo, video, guide] },
  decorators: [
    (Story) => (
      <div className="w-[min(728px,calc(100vw-2rem))] p-3">
        <Story />
      </div>
    ),
  ],
  render: (args) => <KeyboardDemo {...args} />,
  play: async ({ args, canvas }) => {
    const remove = (name: string) =>
      canvas.getByRole("button", { name: `Remove ${name}` })
    remove("unboxing-carla.mp4").focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onRemove).toHaveBeenCalledWith("video-1")
    await waitFor(() => expect(remove("brand-guide-2026.pdf")).toHaveFocus())
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(remove("holiday-kit-window.jpg")).toHaveFocus())
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(
        canvas.getByRole("textbox", { name: "Message to Paid media" }),
      ).toHaveFocus(),
    )
  },
}
