"use client"

import {
  type Icon,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandTiktok,
  IconCircleDashed,
  IconDots,
  IconLayoutGrid,
  IconMovie,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

import type { DateInput } from "./chat-format"
import { useControllableState, useRetryFocus } from "./chat-hooks"
import type { MediaItem } from "./image-viewer"
import { PersonAvatar } from "./person-avatar"
import {
  PostDetails,
  type PostHandlers,
  type PostMetric,
  type PostStatus,
} from "./post-preview.details"
import { CaptionEditor, PostMedia } from "./post-preview.parts"
import { type PublishStatus, StatusLabel } from "./status-label"

type PostFormat =
  | "feed"
  | "carousel"
  | "reels"
  | "stories"
  | "tiktok"
  | "linkedin"

const formats: Record<
  PostFormat,
  { label: string; icon: Icon; ratio: string }
> = {
  feed: { label: "Feed", icon: IconBrandInstagram, ratio: "1 / 1" },
  carousel: { label: "Carousel", icon: IconLayoutGrid, ratio: "4 / 5" },
  reels: { label: "Reels", icon: IconMovie, ratio: "9 / 16" },
  stories: { label: "Stories", icon: IconCircleDashed, ratio: "9 / 16" },
  tiktok: { label: "TikTok", icon: IconBrandTiktok, ratio: "9 / 16" },
  linkedin: { label: "LinkedIn", icon: IconBrandLinkedin, ratio: "1 / 1" },
}
const ALL_FORMATS = Object.keys(formats) as PostFormat[]

type FormatTabsProps = {
  value: PostFormat
  options: PostFormat[]
  onChange: (format: PostFormat) => void
}

function FormatTabs({ value, options, onChange }: FormatTabsProps) {
  return (
    <SegmentedControl<PostFormat>
      aria-label="Post format"
      value={value}
      onValueChange={(next) => next && onChange(next)}
      loop
      className="h-7 gap-0.5 bg-transparent p-0"
    >
      {() =>
        options.map((format) => {
          const { label, icon: Glyph } = formats[format]
          return (
            <SegmentedControlItem
              key={format}
              value={format}
              aria-label={label}
              title={label}
              className="relative size-7 flex-none rounded-lg p-0 text-icon hover:bg-accent data-checked:after:absolute data-checked:after:inset-x-1.5 data-checked:after:-bottom-1 data-checked:after:h-0.5 data-checked:after:rounded-[1px] data-checked:after:bg-foreground"
            >
              <Glyph aria-hidden="true" stroke={1.75} />
            </SegmentedControlItem>
          )
        })
      }
    </SegmentedControl>
  )
}

const chipStatus: Record<PostStatus, PublishStatus> = {
  draft: "draft",
  pending: "pending-approval",
  approved: "approved",
  scheduled: "scheduled",
  published: "published",
  failed: "failed",
}

/* The preview's draft doesn't have the label's dot, as in the prototype. */
function PostStatusChip({
  status,
  at,
}: {
  status: PostStatus
  at?: DateInput
}) {
  return (
    <StatusLabel
      status={chipStatus[status]}
      mark={status === "draft" ? null : undefined}
      at={status === "scheduled" ? at : undefined}
      className="ml-auto"
    />
  )
}

function firstFormat(count: number, options: PostFormat[]): PostFormat {
  const preferred = count > 1 ? "carousel" : "feed"
  return options.includes(preferred) ? preferred : (options[0] ?? preferred)
}

type PostPreviewProps = PostHandlers & {
  /** Without the @: "lumicosmetics". */
  handle: string
  /** The account photo; without it, the initials of the @. */
  avatar?: React.ReactNode
  network?: string
  sponsored?: boolean
  media: MediaItem[]
  mediaPending?: boolean
  formats?: PostFormat[]
  format?: PostFormat
  defaultFormat?: PostFormat
  onFormatChange?: (format: PostFormat) => void
  caption?: string
  defaultCaption?: string
  onCaptionChange?: (caption: string) => void
  editing?: boolean
  defaultEditing?: boolean
  onEditingChange?: (editing: boolean) => void
  /** The network's character limit; going over it blocks the approval. */
  limit?: number
  status?: PostStatus
  scheduledAt?: DateInput
  /** Such as "Fri, 18:00". */
  bestTime?: string
  /** The button for when it failed, such as "Reconnect and publish"; defaults to "Try again". */
  retryLabel?: string
  /** The context line of the status, such as who it publishes to or the network's error. */
  note?: React.ReactNode
  publishedAt?: DateInput
  updatedAt?: DateInput
  now?: DateInput
  metrics?: PostMetric[]
  postUrl?: string
  onWriteAlt?: () => void
  onOpenMedia?: (index: number, item: MediaItem) => void
  className?: string
}

/* Editing swaps the caption, the data line and the actions for the field; leaving returns the focus to "Edit caption". */
function PostPreview({
  handle,
  avatar,
  network = "Instagram",
  sponsored,
  media,
  mediaPending,
  formats: options = ALL_FORMATS,
  format: formatProp,
  defaultFormat,
  onFormatChange,
  caption: captionProp,
  defaultCaption = "",
  onCaptionChange,
  editing: editingProp,
  defaultEditing = false,
  onEditingChange,
  limit = 2200,
  status = "draft",
  scheduledAt,
  className,
  ...details
}: PostPreviewProps) {
  const [format, setFormat] = useControllableState<PostFormat>({
    value: formatProp,
    defaultValue: defaultFormat ?? firstFormat(media.length, options),
    onChange: onFormatChange,
  })
  const [caption, setCaption] = useControllableState({
    value: captionProp,
    defaultValue: defaultCaption,
    onChange: onCaptionChange,
  })
  const [editing, setEditing] = useControllableState({
    value: editingProp,
    defaultValue: defaultEditing,
    onChange: onEditingChange,
  })
  const editRef = React.useRef<HTMLButtonElement>(null)
  const armReturn = useRetryFocus(editing, {
    target: (now) => (now ? null : editRef.current),
  })
  /* Approving or publishing swaps the buttons through the app: the focus of the button that left stays on the post. */
  const article = React.useRef<HTMLElement>(null)
  const armStatus = useRetryFocus(status, { container: article })
  const finish = (next?: string) => {
    if (next !== undefined) setCaption(next)
    armReturn()
    setEditing(false)
  }
  return (
    <article
      ref={article}
      tabIndex={-1}
      aria-label={`Preview of the ${network} post by @${handle}`}
      data-slot="post-preview"
      data-status={status}
      className={cn(
        "my-3 w-[400px] max-w-full overflow-hidden rounded-xl border border-border bg-card text-card-foreground outline-none",
        className,
      )}
    >
      <div className="flex h-9 items-center gap-2 border-b border-border-subtle pr-2 pl-1.5">
        <FormatTabs value={format} options={options} onChange={setFormat} />
        <PostStatusChip status={status} at={scheduledAt} />
      </div>
      <div className="flex h-11 items-center gap-2 px-3">
        {avatar ?? <PersonAvatar name={handle} size={28} hue="mars" />}
        <span className="text-[13px] font-medium">{handle}</span>
        {sponsored && (
          <span className="text-xs text-muted-foreground">Sponsored</span>
        )}
        <IconDots aria-hidden="true" stroke={1.75} className="ml-auto size-4" />
      </div>
      <PostMedia
        media={media}
        ratio={formats[format].ratio}
        pending={mediaPending}
        onOpenMedia={details.onOpenMedia}
      />
      {editing ? (
        <CaptionEditor
          initial={caption}
          limit={limit}
          onSave={finish}
          onCancel={() => finish()}
        />
      ) : (
        <PostDetails
          {...details}
          {...{ handle, network, status, caption, limit, editRef }}
          missingAlt={media.some((item) => !item.alt.trim())}
          mediaPending={!!mediaPending}
          onEdit={() => setEditing(true)}
          onAction={armStatus}
        />
      )}
    </article>
  )
}

export type { PostFormat, PostMetric, PostPreviewProps, PostStatus }
export { PostPreview }
