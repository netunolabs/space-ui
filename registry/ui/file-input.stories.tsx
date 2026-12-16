import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconPhotoPlus } from "@tabler/icons-react"
import * as React from "react"
import { expect, fireEvent, within } from "storybook/test"

import { Button } from "./button"
import {
  FileInput,
  FileInputCard,
  FileInputDropzone,
  FileInputList,
  FileInputTrigger,
  type FileRejection,
  formatFileSize,
} from "./file-input"

const MB = 1024 * 1024

const reasonText: Record<string, string> = {
  "file-type": "type not accepted",
  "file-too-large": "larger than 8 MB",
  "file-too-small": "empty file",
  "too-many-files": "over 10 media files",
  duplicate: "already added",
}

function Rejected({ items }: { items: FileRejection[] }) {
  if (items.length === 0) return null
  return (
    <ul className="text-xs text-destructive" aria-live="polite">
      {items.map(({ file, reasons }) => (
        <li key={`${file.name}-${file.size}`}>
          {file.name}: {reasons.map((r) => reasonText[r] ?? r).join(", ")}
        </li>
      ))}
    </ul>
  )
}

const meta = {
  title: "Components/FileInput",
  component: FileInput,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="w-[30rem]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FileInput>

export default meta
type Story = StoryObj<typeof meta>

/*
  Drag photos and videos, paste a screenshot (Ctrl/⌘+V with the area focused) or use the
  button. Images and videos only, up to 8 MB each, 10 at most.
*/
export const PostMedia: Story = {
  render: () => {
    const [rejected, setRejected] = React.useState<FileRejection[]>([])
    return (
      <FileInput
        multiple
        accept={["image/*", "video/*"]}
        maxFiles={10}
        maxSize={8 * MB}
        onReject={setRejected}
        onValueChange={() => setRejected([])}
      >
        <FileInputDropzone>
          <IconPhotoPlus aria-hidden="true" />
          <p className="font-medium text-foreground">
            Drag photos and videos here
          </p>
          <p className="text-xs">
            Or paste from the clipboard. Up to 8 MB each.
          </p>
          <FileInputTrigger>Choose files</FileInputTrigger>
        </FileInputDropzone>
        <Rejected items={rejected} />
        <FileInputList aria-label="Post media">
          <FileInputCard />
        </FileInputList>
      </FileInput>
    )
  },
}

/* Custom validation: rejects the same file twice. */
export const NoDuplicates: Story = {
  render: () => {
    const [files, setFiles] = React.useState<File[]>([])
    const [rejected, setRejected] = React.useState<FileRejection[]>([])
    return (
      <FileInput
        multiple
        accept="image/*"
        value={files}
        onValueChange={(next) => {
          setFiles(next)
          setRejected([])
        }}
        validate={(file) =>
          files.some((f) => f.name === file.name && f.size === file.size)
            ? "duplicate"
            : null
        }
        onReject={setRejected}
      >
        <FileInputDropzone>
          <p>Drag images. Repeat one to see it rejected.</p>
          <FileInputTrigger>Choose images</FileInputTrigger>
        </FileInputDropzone>
        <Rejected items={rejected} />
        <FileInputList aria-label="Images">
          <FileInputCard />
        </FileInputList>
        <p className="text-xs text-muted-foreground">
          {files.length} file(s),{" "}
          {formatFileSize(
            files.reduce((t, f) => t + f.size, 0),
            "en-US",
          )}
        </p>
      </FileInput>
    )
  },
}

/* In a <form>: the files go in the FormData; `required` blocks an empty submit. */
export const InForm: Story = {
  render: () => {
    const [submitted, setSubmitted] = React.useState<string | null>(null)
    return (
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          const files = new FormData(event.currentTarget).getAll("media")
          setSubmitted(
            files
              .map((f) => (f instanceof File ? f.name : String(f)))
              .join(", "),
          )
        }}
      >
        <FileInput name="media" multiple required accept="image/*">
          <div className="flex items-center gap-3">
            <FileInputTrigger>Attach cover</FileInputTrigger>
            <span className="text-sm text-muted-foreground">
              Required to publish.
            </span>
          </div>
          <FileInputList aria-label="Cover">
            <FileInputCard />
          </FileInputList>
        </FileInput>
        <div className="flex gap-2">
          <Button type="submit">Publish</Button>
          <Button type="reset" variant="ghost">
            Clear
          </Button>
        </div>
        {submitted !== null && (
          <output className="font-mono text-xs text-muted-foreground">
            FormData.media: {submitted || "(empty)"}
          </output>
        )}
      </form>
    )
  },
}

function Banner({ locale }: { locale?: string }) {
  return (
    <FileInput accept="image/*">
      <FileInputTrigger>{locale ?? "Default"}</FileInputTrigger>
      <FileInputList aria-label={`Banner, ${locale ?? "default"}`}>
        <FileInputCard locale={locale} />
      </FileInputList>
    </FileInput>
  )
}

/* The size is formatted in en-US by default; `locale` changes the language, as in DatePicker and TimeInput. */
export const SizeInLocale: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-4">
      <Banner />
      <Banner locale="en-US" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const banner = new File([new Uint8Array(1_200_000)], "holiday-banner.jpg", {
      type: "image/jpeg",
    })
    const inputs =
      canvasElement.querySelectorAll<HTMLInputElement>("input[type=file]")
    await expect(inputs).toHaveLength(2)
    const picked = new DataTransfer()
    picked.items.add(banner)
    for (const input of inputs)
      fireEvent.change(input, { target: { files: picked.files } })
    const canvas = within(canvasElement)
    await expect(
      within(canvas.getByRole("list", { name: "Banner, default" })).getByText(
        "1.2 MB",
      ),
    ).toBeVisible()
    await expect(
      within(canvas.getByRole("list", { name: "Banner, en-US" })).getByText(
        "1.2 MB",
      ),
    ).toBeVisible()
  },
}

export const Disabled: Story = {
  // Text of a disabled control is exempt from contrast (WCAG 1.4.3).
  parameters: {
    a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } },
  },
  render: () => (
    <FileInput disabled>
      <FileInputDropzone>
        <p>Media upload paused during the review.</p>
        <FileInputTrigger>Choose files</FileInputTrigger>
      </FileInputDropzone>
    </FileInput>
  ),
}
