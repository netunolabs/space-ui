"use client"

import { IconPlayerStop } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { ShineText } from "./activity-motion"
import { useAnnouncer } from "./announcer"
import type { DateInput } from "./chat-format"
import { useDelayed } from "./chat-hooks"
import { ReasoningRow } from "./reasoning-row"
import { hasContent } from "./work-row.helpers"

type WorkingIndicatorProps = Omit<
  React.ComponentProps<"div">,
  "ref" | "children"
> & {
  /** Shows the line. Hide it while the conversation is stopped, a request waits or the last row already shows the verb. */
  visible?: boolean
  /** "Working…" by default; or what the agent waits for: "Waiting for Meta Ads to respond…". */
  label?: string
  /** After "Stop", until the agent confirms. */
  stopping?: boolean
  /** The reasoning that is arriving: the line becomes "Thinking…", which opens. */
  reasoning?: React.ReactNode
  /** Start of the reasoning: the time of "Thinking…" shows from 2 s on. */
  reasoningStartedAt?: DateInput
  reasoningOpen?: boolean
  onReasoningOpenChange?: (open: boolean) => void
  /** Wait before showing, such as the 1.5 s in an empty conversation. */
  delay?: number
  /** What screen readers hear when it shows: "Paid media is working". Each text plays once per `turnId`. */
  announcement?: string
  /** Changes each turn: the same announcement plays again in the next turn. */
  turnId?: string | number
}

/* Hiding and showing in the same turn doesn't repeat the sentence; hidden, `announce("")` empties the region at once. */
function useAnnounceOnce(
  shown: boolean,
  text: string | undefined,
  turnId: string | number | undefined,
) {
  const { announce, region } = useAnnouncer()
  const said = React.useRef<string | undefined>(undefined)
  const speaking = React.useRef(false)
  React.useEffect(() => {
    if (!shown) {
      if (speaking.current) announce("")
      speaking.current = false
      return
    }
    const key = `${turnId ?? ""}|${text ?? ""}`
    if (!text || said.current === key) return
    said.current = key
    speaking.current = true
    announce(text)
  }, [shown, text, turnId, announce])
  return region
}

/* Enters with height and opacity in 180 ms; on leaving, it fades and the height drops at once. */
const enter =
  "mt-3 grid-rows-[1fr] opacity-100 transition-[grid-template-rows,opacity,margin-top] duration-180 ease-[cubic-bezier(0.16,1,0.3,1)] starting:mt-0 starting:grid-rows-[0fr] starting:opacity-0"

const leave =
  "mt-0 grid-rows-[0fr] opacity-0 [transition:opacity_120ms_ease-out,grid-template-rows_0s_120ms,margin-top_0s_120ms]"

/* The line at the end of the conversation while the agent works and no other shows it. No spinner, only the shine. */
function WorkingIndicator({
  visible = true,
  label = "Working…",
  stopping = false,
  reasoning,
  reasoningStartedAt,
  reasoningOpen,
  onReasoningOpenChange,
  delay = 0,
  announcement,
  turnId,
  ...props
}: WorkingIndicatorProps) {
  const shown = useDelayed(visible, delay)
  const announcer = useAnnounceOnce(shown, announcement, turnId)
  const thinking = hasContent(reasoning) && !stopping
  return (
    <div data-slot="working-indicator" {...props}>
      <div
        data-visible={shown || undefined}
        aria-hidden={!shown || undefined}
        inert={!shown}
        className={cn(
          "grid reduced-motion:transition-none",
          shown ? enter : leave,
        )}
      >
        <div className="min-h-0 overflow-hidden">
          {thinking ? (
            <ReasoningRow
              status="running"
              icon={null}
              startedAt={reasoningStartedAt}
              open={reasoningOpen}
              defaultOpen={false}
              onOpenChange={onReasoningOpenChange}
            >
              {reasoning}
            </ReasoningRow>
          ) : (
            <p className="flex min-h-7 items-center gap-1.5 px-2 text-sm leading-5 font-normal text-muted-foreground">
              {stopping && (
                <IconPlayerStop
                  aria-hidden="true"
                  stroke={1.75}
                  className="size-3.5 shrink-0 text-icon"
                />
              )}
              <ShineText active={shown}>
                {stopping ? "Stop requested" : label}
              </ShineText>
            </p>
          )}
        </div>
      </div>
      {announcer}
    </div>
  )
}

export type { WorkingIndicatorProps }
export { WorkingIndicator }
