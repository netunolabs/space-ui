"use client"

import {
  IconArrowBackUp,
  IconChevronDown,
  IconUserPlus,
} from "@tabler/icons-react"
import { Collapsible, CollapsibleTrigger } from "@ui-sdk/react/collapsible"
import { cn } from "cn"
import * as React from "react"

import { AgentAvatar, type AgentHue } from "./agent-avatar"
import { useAnnouncer } from "./announcer"
import type { DateInput } from "./chat-format"
import { textLink } from "./chat-prose"
import { DetailBox, type DetailItem, DetailList } from "./detail-box"
import {
  WorkRowDuration,
  WorkRowHeader,
  WorkRowIcon,
  WorkRowLines,
  WorkRowNested,
  WorkRowPanel,
  WorkRowPill,
  WorkRowRoot,
  type WorkRowRootProps,
  type WorkRowStatus,
  WorkRowStatusText,
  type WorkRowStatusTone,
  WorkRowTitle,
  WorkRowVerb,
} from "./work-row"
import { useWorkOpen } from "./work-row.helpers"

type DelegatedAgent = { name: string; hue: AgentHue }

type AgentDelegationStatus =
  | "calling"
  | "working"
  | "returned"
  | "failed"
  | "refused"

const defaultVerbs: Record<AgentDelegationStatus, string> = {
  calling: "Calling in",
  working: "Waiting",
  returned: "Called in",
  failed: "Call in",
  refused: "Called in",
}

const rowStatus: Record<AgentDelegationStatus, WorkRowStatus> = {
  calling: "running",
  working: "running",
  returned: "done",
  failed: "error",
  refused: "done",
}

const words: Partial<
  Record<AgentDelegationStatus, { text: string; tone: WorkRowStatusTone }>
> = {
  failed: { text: "failed", tone: "danger" },
  refused: { text: "declined", tone: "warning" },
}

function AgentName({ agent }: { agent: DelegatedAgent }) {
  return (
    <p className="flex items-center gap-1.5 text-xs leading-5 text-muted-foreground">
      <AgentAvatar hue={agent.hue} size={14} />
      {agent.name}
    </p>
  )
}

type AgentDelegationProps = Omit<
  WorkRowRootProps,
  "status" | "collapsible" | "children" | "title" | "tone"
> & {
  agent: DelegatedAgent
  /** What was asked, in parentheses: "check the limit". */
  task?: string
  status?: AgentDelegationStatus
  startedAt?: DateInput
  duration?: number
  now?: DateInput
  /** The work rows of the called agent; they can hold another delegation. */
  children?: React.ReactNode
  /** The final answer (or the reason for declining), in 14px prose. */
  answer?: React.ReactNode
  /** Why the call failed. */
  reason?: React.ReactNode
  verbs?: Partial<Record<AgentDelegationStatus, string>>
}

type DelegationBodyProps = Pick<
  AgentDelegationProps,
  "agent" | "answer" | "reason" | "children"
> & { working: boolean }

/* The called agent's rows sit flush with the 1px line; the answer comes below, in prose. */
function DelegationBody({
  agent,
  working,
  answer,
  reason,
  children,
}: DelegationBodyProps) {
  return (
    <DetailBox
      size="delegation"
      nested
      follow={working}
      label={`${agent.name}'s work`}
    >
      {(children || answer) && <AgentName agent={agent} />}
      {children && <WorkRowNested variant="flush">{children}</WorkRowNested>}
      {answer && (
        <div className="mt-1 px-2 text-sm leading-[22px] text-foreground">
          {answer}
        </div>
      )}
      {reason && <WorkRowLines>{reason}</WorkRowLines>}
    </DetailBox>
  )
}

/* Opens by itself while the called agent works; the body scrolls past 640px. */
function AgentDelegation({
  agent,
  task,
  status = "calling",
  startedAt,
  duration,
  now,
  children,
  answer,
  reason,
  verbs,
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: AgentDelegationProps) {
  const pending = status === "calling" || status === "working"
  const [expanded, setExpanded] = useWorkOpen(status === "working", {
    open,
    defaultOpen,
    onOpenChange,
    mode: "stay",
  })
  const verb = verbs?.[status] ?? defaultVerbs[status]
  const word = words[status]
  const hasBody = status !== "calling" && Boolean(children || answer || reason)
  const title = [`${verb} ${agent.name}`, task].filter(Boolean).join(": ")
  return (
    <WorkRowRoot
      status={rowStatus[status]}
      collapsible={hasBody}
      open={hasBody ? expanded : undefined}
      onOpenChange={setExpanded}
      {...props}
    >
      <WorkRowHeader>
        <WorkRowIcon icon={IconUserPlus} />
        <WorkRowTitle title={word ? `${title}, ${word.text}` : title}>
          <WorkRowVerb>{verb}</WorkRowVerb>{" "}
          <WorkRowPill>
            <AgentAvatar hue={agent.hue} size={14} />
            {agent.name}
          </WorkRowPill>
          {task && (
            <>
              {" "}
              <WorkRowVerb active={false}>({task})</WorkRowVerb>
            </>
          )}
        </WorkRowTitle>
        <WorkRowDuration
          seconds={duration}
          startedAt={pending ? startedAt : undefined}
          now={now}
        />
        {word && (
          <WorkRowStatusText tone={word.tone}>{word.text}</WorkRowStatusText>
        )}
      </WorkRowHeader>
      {hasBody && (
        <WorkRowPanel>
          <DelegationBody
            agent={agent}
            working={status === "working"}
            answer={answer}
            reason={reason}
          >
            {children}
          </DelegationBody>
        </WorkRowPanel>
      )}
    </WorkRowRoot>
  )
}

function AvatarPair({ agents }: { agents: DelegatedAgent[] }) {
  return (
    <span className="inline-flex shrink-0">
      {agents.map((agent, index) => (
        <AgentAvatar
          key={`${index}-${agent.name}`}
          hue={agent.hue}
          size={14}
          className={cn(
            "rounded-full ring-[1.5px] ring-background",
            index > 0 && "-ml-1",
          )}
        />
      ))}
    </span>
  )
}

type AgentHandoffProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Who hands over. Without it, the person did: "You called in…" or, on the way back, "You went back to…". */
  from?: DelegatedAgent
  to: DelegatedAgent
  /** `call` hands over; `return` gives it back to whoever called. */
  kind?: "call" | "return"
  /** The line below: the request or the result in one sentence. */
  reason?: React.ReactNode
  /** What was handed over (campaign, target CPA, cap), opened by the button. */
  details?: DetailItem[]
  detailsLabel?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Tells screen readers that the agent joined (or came back to) the conversation. */
  announce?: boolean
  /** The name as the trigger of the agent's identity popover. */
  renderName?: (agent: DelegatedAgent) => React.ReactNode
}

function sentence({
  from,
  to,
  kind,
  renderName,
}: Pick<AgentHandoffProps, "from" | "to" | "kind" | "renderName">) {
  const name = (agent: DelegatedAgent) => renderName?.(agent) ?? agent.name
  const target = <b className="font-medium text-foreground">{name(to)}</b>
  if (!from)
    return kind === "return" ? (
      <>You went back to {target}</>
    ) : (
      <>You called in {target}</>
    )
  const verb = kind === "return" ? "handed back to" : "called in"
  return (
    <>
      {name(from)} {verb} {target}
    </>
  )
}

/* Conversation-level divider for when the speaker changes. The side lines are ::before and ::after. */
function AgentHandoff({
  from,
  to,
  kind = "call",
  reason,
  details,
  detailsLabel = "What was handed over",
  open,
  defaultOpen,
  onOpenChange,
  announce: announceArrival = false,
  renderName,
  className,
  ...props
}: AgentHandoffProps) {
  const { announce, region: announcer } = useAnnouncer()
  const arrival =
    kind === "return"
      ? `${to.name} is back in the conversation`
      : `${to.name} joined the conversation`
  React.useEffect(() => {
    if (announceArrival) announce(arrival)
  }, [announceArrival, arrival, announce])
  const hasDetails = details !== undefined && details.length > 0
  return (
    <Collapsible
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(next) => onOpenChange?.(next)}
      render={(part) => <div {...part} role="note" data-slot="agent-handoff" />}
      className={cn("min-w-0", className)}
      {...props}
    >
      <div className="grid grid-cols-[minmax(24px,1fr)_auto_minmax(24px,1fr)] items-start gap-3 p-2 before:mt-2.5 before:h-px before:bg-border after:mt-2.5 after:h-px after:bg-border">
        <div className="grid min-w-0 justify-items-center text-center">
          <span className="inline-flex items-center gap-2 text-[13px] leading-5 text-muted-foreground">
            <AvatarPair agents={from ? [from, to] : [to]} />
            <span>{sentence({ from, to, kind, renderName })}</span>
          </span>
          {(reason || hasDetails) && (
            <span className="inline-flex flex-wrap items-center justify-center gap-x-1 text-xs leading-5 text-faint-foreground">
              {reason && (
                <span>
                  {reason}
                  {hasDetails && <span aria-hidden="true"> ·</span>}
                </span>
              )}
              {hasDetails && (
                <CollapsibleTrigger
                  render={
                    <button type="button" data-slot="agent-handoff-trigger" />
                  }
                  className="group/handoff inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-xs font-normal text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground hover:duration-0 focus-visible:inset-ring-2 focus-visible:inset-ring-ring reduced-motion:transition-none"
                >
                  {detailsLabel}
                  <IconChevronDown
                    aria-hidden="true"
                    stroke={1.75}
                    className="size-3 text-faint-foreground transition-[rotate] duration-150 group-data-open/handoff:rotate-180 reduced-motion:transition-none"
                  />
                </CollapsibleTrigger>
              )}
            </span>
          )}
        </div>
      </div>
      {hasDetails && (
        <WorkRowPanel className="mx-auto w-full max-w-[420px] px-0 pt-0.5 pb-1.5">
          <DetailList items={details} />
        </WorkRowPanel>
      )}
      {announcer}
    </Collapsible>
  )
}

/* The composer placeholder while the called agent leads the conversation. */
const handoffPlaceholder = (agent: DelegatedAgent) => `Talking to ${agent.name}`

type AgentReturnLinkProps = Omit<React.ComponentProps<"button">, "children"> & {
  /** Who leads the conversation again: the agent that was called in leaves. */
  to: DelegatedAgent
}

/* In the header, while the called agent leads; the app switches the speaker and returns the focus to the composer. */
function AgentReturnLink({ to, className, ...props }: AgentReturnLinkProps) {
  return (
    <button
      type="button"
      data-slot="agent-return-link"
      className={cn(
        textLink,
        "inline-flex min-w-0 shrink-0 items-center gap-1 text-[13px] leading-5 whitespace-nowrap",
        className,
      )}
      {...props}
    >
      <IconArrowBackUp
        aria-hidden="true"
        stroke={1.75}
        className="size-3.5 shrink-0 text-icon"
      />
      Back to {to.name}
    </button>
  )
}

export type {
  AgentDelegationProps,
  AgentDelegationStatus,
  AgentHandoffProps,
  AgentReturnLinkProps,
  DelegatedAgent,
}
export { AgentDelegation, AgentHandoff, AgentReturnLink, handoffPlaceholder }
