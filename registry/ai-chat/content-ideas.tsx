"use client"

import {
  type Icon,
  IconBookmark,
  IconBookmarkFilled,
  IconLink,
  IconPencilPlus,
  IconTrendingDown,
  IconX,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { type DateInput, formatDayTime } from "./chat-format"
import { useControllableState, useRetryFocus } from "./chat-hooks"
import { textLink } from "./chat-prose"

type ContentIdeaFit = "high" | "medium" | "low"

type ContentIdeaEvidence = {
  label: string
  icon?: Icon
  /** The source number, the same as in the reply's citations. */
  source?: number
}

type ContentIdea = {
  id: string
  title: string
  /** Why now, in one line. */
  reason?: string
  evidence?: ContentIdeaEvidence[]
  fit?: ContentIdeaFit
  /** The idea is cooling off: "Falling since yesterday: searches down 28%". */
  cooling?: string
  /** With a value, saved, discarded and postRequested come from the app; without one, the row keeps the state after the click. */
  saved?: boolean
  discarded?: boolean
  postRequested?: boolean
  /** The post that came out of the idea. With it, the actions disappear. */
  post?: { title: string; scheduledAt?: DateInput }
}

type ContentIdeasActions = {
  /** Starts the post request with the idea attached. */
  onCreatePost?: (idea: ContentIdea) => void
  onSavedChange?: (idea: ContentIdea, saved: boolean) => void
  onDiscardedChange?: (idea: ContentIdea, discarded: boolean) => void
  onOpenPost?: (idea: ContentIdea) => void
}

type ContentIdeasProps = Omit<React.ComponentProps<"ol">, "children"> &
  ContentIdeasActions & {
    ideas: ContentIdea[]
  }

const fits: Record<ContentIdeaFit, { level: number; text: string }> = {
  high: { level: 3, text: "Strong fit" },
  medium: { level: 2, text: "Medium fit" },
  low: { level: 1, text: "Weak fit" },
}

function Fit({ fit }: { fit: ContentIdeaFit }) {
  const { level, text } = fits[fit]
  return (
    <span className="ml-1 inline-flex items-center gap-[3px] text-xs text-muted-foreground">
      {[1, 2, 3].map((dot) => (
        <span
          key={dot}
          aria-hidden="true"
          className={cn(
            "size-1.5 rounded-full",
            dot <= level ? "bg-foreground" : "bg-input",
          )}
        />
      ))}
      <span className="ml-[3px]">{text}</span>
    </span>
  )
}

function Evidence({ label, icon: Glyph, source }: ContentIdeaEvidence) {
  return (
    <span className="inline-flex h-6 items-center gap-1 rounded-sm bg-surface-recessed px-1.5 text-xs">
      {Glyph && (
        <Glyph aria-hidden="true" stroke={1.75} className="size-3 text-icon" />
      )}
      {label}
      {source !== undefined && (
        <sup className="top-0 text-[10px] leading-none text-muted-foreground">
          <span className="sr-only">source </span>
          {source}
        </sup>
      )}
    </span>
  )
}

type RowProps = ContentIdeasActions & {
  idea: ContentIdea
  number: number
}

type PostLinkRef = { postRef: React.Ref<HTMLButtonElement> }

function UsedIn({
  idea,
  onOpenPost,
  postRef,
}: Omit<RowProps, "number"> & PostLinkRef) {
  if (!idea.post) return null
  const { title, scheduledAt } = idea.post
  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-[13px] leading-[18px] text-muted-foreground">
      <IconLink aria-hidden="true" stroke={1.75} className="size-3.5" />
      <span>
        Became the post{" "}
        <button
          ref={postRef}
          type="button"
          className={textLink}
          onClick={() => onOpenPost?.(idea)}
        >
          {title}
        </button>
        {scheduledAt !== undefined &&
          ` · scheduled ${formatDayTime(scheduledAt)}`}
      </span>
    </p>
  )
}

type IdeaActionsProps = {
  idea: ContentIdea
  saved: boolean
  requested: boolean
  discardRef: React.Ref<HTMLButtonElement>
  onCreate: () => void
  onSave: () => void
  onDiscard: () => void
}

function IdeaActions({
  idea,
  saved,
  requested,
  discardRef,
  onCreate,
  onSave,
  onDiscard,
}: IdeaActionsProps) {
  return (
    <div className="mt-1.5 -ml-2 flex flex-wrap gap-0.5">
      <Button
        variant="quiet"
        size="compact"
        className="text-sm font-normal"
        disabled={requested}
        focusableWhenDisabled
        onClick={onCreate}
      >
        <IconPencilPlus aria-hidden="true" stroke={1.75} />
        {requested ? "Request sent" : "Create post"}
        <span className="sr-only">
          {requested ? "for the post" : ""} about {idea.title}
        </span>
      </Button>
      <Button
        variant="quiet"
        size="compact"
        className="text-sm font-normal aria-pressed:text-foreground"
        aria-pressed={saved}
        onClick={onSave}
      >
        {saved ? (
          <IconBookmarkFilled aria-hidden="true" />
        ) : (
          <IconBookmark aria-hidden="true" stroke={1.75} />
        )}
        <span aria-hidden="true">{saved ? "Saved" : "Save idea"}</span>
        <span className="sr-only">Save idea {idea.title}</span>
      </Button>
      <Button
        ref={discardRef}
        variant="quiet"
        size="compact"
        className="text-sm font-normal"
        onClick={onDiscard}
      >
        <IconX aria-hidden="true" stroke={1.75} />
        Discard<span className="sr-only"> idea {idea.title}</span>
      </Button>
    </div>
  )
}

function IdeaBody({
  idea,
  onOpenPost,
  postRef,
  children,
}: Pick<RowProps, "idea" | "onOpenPost"> &
  PostLinkRef & { children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-sm leading-5 font-medium">{idea.title}</p>
      {idea.reason && (
        <p
          title={idea.reason}
          className="truncate text-[13px] leading-[18px] text-muted-foreground"
        >
          {idea.reason}
        </p>
      )}
      {(idea.evidence?.length || idea.fit) && (
        <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1">
          {idea.evidence?.map((item) => (
            <Evidence key={item.label} {...item} />
          ))}
          {idea.fit && <Fit fit={idea.fit} />}
        </div>
      )}
      {idea.cooling && (
        <p className="mt-1 flex items-center gap-1 text-xs leading-4 text-muted-foreground">
          <IconTrendingDown
            aria-hidden="true"
            stroke={1.75}
            className="size-3"
          />
          {idea.cooling}
        </p>
      )}
      {idea.post ? (
        <UsedIn idea={idea} onOpenPost={onOpenPost} postRef={postRef} />
      ) : (
        children
      )}
    </div>
  )
}

function IdeaRow({ idea, number, ...actions }: RowProps) {
  const [saved, setSaved] = useControllableState({
    value: idea.saved,
    defaultValue: false,
    onChange: (next) => actions.onSavedChange?.(idea, next),
  })
  const [discarded, setDiscarded] = useControllableState({
    value: idea.discarded,
    defaultValue: false,
    onChange: (next) => actions.onDiscardedChange?.(idea, next),
  })
  const [requested, setRequested] = useControllableState({
    value: idea.postRequested,
    defaultValue: false,
  })
  const undoRef = React.useRef<HTMLButtonElement>(null)
  const discardRef = React.useRef<HTMLButtonElement>(null)
  const armFocus = useRetryFocus(discarded, {
    target: (now) => (now ? undoRef : discardRef).current,
  })
  const postRef = React.useRef<HTMLButtonElement>(null)
  const armPost = useRetryFocus(Boolean(idea.post), {
    target: () => postRef.current,
  })

  const discard = (next: boolean) => {
    armFocus()
    setDiscarded(next)
  }

  return (
    <li
      data-slot="content-idea"
      data-discarded={discarded || undefined}
      className="grid grid-cols-[16px_minmax(0,1fr)] gap-x-2 px-2 py-2.5"
    >
      <span
        aria-hidden="true"
        className="text-xs leading-5 text-faint-foreground tabular-nums"
      >
        {number}
      </span>
      {discarded ? (
        <p className="flex min-w-0 items-center gap-2 text-[13px] leading-5 text-faint-foreground">
          <s className="truncate decoration-faint-foreground">{idea.title}</s>
          <span className="shrink-0">· discarded</span>
          <button
            ref={undoRef}
            type="button"
            className={cn(textLink, "shrink-0 text-inherit")}
            onClick={() => discard(false)}
          >
            Undo
            <span className="sr-only"> the dismissal of {idea.title}</span>
          </button>
        </p>
      ) : (
        <IdeaBody idea={idea} onOpenPost={actions.onOpenPost} postRef={postRef}>
          <IdeaActions
            idea={idea}
            saved={saved}
            requested={requested}
            discardRef={discardRef}
            onCreate={() => {
              armPost()
              setRequested(true)
              actions.onCreatePost?.(idea)
            }}
            onSave={() => setSaved(!saved)}
            onDiscard={() => discard(true)}
          />
        </IdeaBody>
      )}
    </li>
  )
}

/* A numbered list: the screen reader hears the position from the <ol>, and the visible number stays silent. */
function ContentIdeas({
  ideas,
  start = 1,
  onCreatePost,
  onSavedChange,
  onDiscardedChange,
  onOpenPost,
  className,
  ...props
}: ContentIdeasProps) {
  return (
    <ol
      data-slot="content-ideas"
      start={start}
      className={cn("min-w-0 divide-y divide-border-subtle", className)}
      {...props}
    >
      {ideas.map((idea, index) => (
        <IdeaRow
          key={idea.id}
          idea={idea}
          number={start + index}
          onCreatePost={onCreatePost}
          onSavedChange={onSavedChange}
          onDiscardedChange={onDiscardedChange}
          onOpenPost={onOpenPost}
        />
      ))}
    </ol>
  )
}

export type {
  ContentIdea,
  ContentIdeaEvidence,
  ContentIdeaFit,
  ContentIdeasProps,
}
export { ContentIdeas }
