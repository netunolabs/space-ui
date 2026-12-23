"use client"

import { type Icon, IconBrain } from "@tabler/icons-react"
import { cn } from "cn"
import type * as React from "react"

import { useKitText } from "@/components/ui/kit-text"

import type { DateInput } from "./chat-format"
import { ChatProse } from "./chat-prose"
import { DetailBox } from "./detail-box"
import { reasoningRowText } from "./reasoning-row.text"
import {
  useStatusWord,
  WorkRowHeader,
  WorkRowIcon,
  WorkRowNested,
  WorkRowPanel,
  WorkRowRoot,
  WorkRowTitle,
} from "./work-row"
import {
  hasContent,
  SpentVerb,
  useSpentTitle,
  useWorkOpen,
  WorkMeta,
  type WorkOpenProps,
  type WorkRootAttrs,
  workTitle,
} from "./work-row.helpers"

type ReasoningStatus = "running" | "done" | "stopped"

type ReasoningRowProps = WorkRootAttrs &
  WorkOpenProps & {
    status?: ReasoningStatus
    /** Seconds of the finished reasoning; up to 1 s, the row says only "Thought". */
    duration?: number
    /** Start of the reasoning in progress: the time shows from 2 s on. */
    startedAt?: DateInput
    now?: DateInput
    /** IconBrain by default; `null` removes the icon, as in the work indicator. */
    icon?: Icon | null
    /** The reasoning text, already rendered. It is only in the DOM while the row is open. */
    children?: React.ReactNode
  }

/* A stretch of reasoning: opens by itself while the text arrives and collapses when it ends. */
function ReasoningRow({
  status = "done",
  duration,
  startedAt,
  now,
  icon = IconBrain,
  open,
  defaultOpen,
  onOpenChange,
  children,
  ...props
}: ReasoningRowProps) {
  const running = status === "running"
  const body = hasContent(children)
  const [isOpen, setOpen] = useWorkOpen(running, {
    open,
    defaultOpen,
    onOpenChange,
  })
  const words = useKitText(reasoningRowText)
  const spent = { verb: words, running, duration }
  const title = useSpentTitle(spent)
  const word = useStatusWord(status)
  return (
    <WorkRowRoot
      status={status}
      collapsible={body}
      open={body ? isOpen : undefined}
      onOpenChange={setOpen}
      {...props}
    >
      <WorkRowHeader>
        {icon && <WorkRowIcon icon={icon} />}
        <WorkRowTitle title={workTitle([title], word)}>
          <SpentVerb {...spent} />
        </WorkRowTitle>
        <WorkMeta status={status} startedAt={startedAt} now={now} />
      </WorkRowHeader>
      {body && (
        <WorkRowPanel>
          <WorkRowNested variant="deep">
            <DetailBox label={words.detail} size="reasoning" follow={running}>
              <ChatProse className="text-[13px] leading-5 text-muted-foreground">
                {children}
              </ChatProse>
            </DetailBox>
          </WorkRowNested>
        </WorkRowPanel>
      )}
    </WorkRowRoot>
  )
}

type ReasoningImageProps = {
  alt?: string
  /** react-markdown's `node`: it doesn't go to the DOM. */
  node?: unknown
  className?: string
}

/* An image in the reasoning becomes text, like react-markdown's `components.img`. */
function ReasoningImage({ alt, className }: ReasoningImageProps) {
  return (
    <span data-slot="reasoning-image" className={cn(className)}>
      [Image: {alt || "no description"}]
    </span>
  )
}

export type { ReasoningImageProps, ReasoningRowProps, ReasoningStatus }
export { ReasoningImage, ReasoningRow, reasoningRowText }
