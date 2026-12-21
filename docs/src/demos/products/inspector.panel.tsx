import { IconX } from "@tabler/icons-react"
import type { ReactNode } from "react"

import { IconAction } from "@/components/ui/ai-chat/icon-action"
import { useSidePanel } from "@/components/ui/ai-chat/side-panel"
import { StatusDot, type StatusTone } from "@/components/ui/ai-chat/status-dot"
import { EventLog } from "@/components/ui/app/event-log"
import { JsonView } from "@/components/ui/app/json-view"
import { PropertyList } from "@/components/ui/app/property-list"
import { TimingWaterfall } from "@/components/ui/app/timing-waterfall"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs"
import type { Turn } from "./inspector.data"
import { eventsOf, stateOf, type TurnState } from "./inspector.state"

const states: Record<TurnState, { label: string; tone: StatusTone }> = {
  running: { label: "Running", tone: "info" },
  done: { label: "Done", tone: "success" },
  failed: { label: "Failed", tone: "danger" },
  stopped: { label: "Stopped", tone: "warning" },
}

const count = (value: number) => value.toLocaleString("en-US")

export const duration = (ms: number) =>
  ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(2)} s`

export const firstText = ({ client, elapsed }: Turn) =>
  client.find(({ id, at }) => id === "text" && at <= elapsed)?.at

function State({ turn }: { turn: Turn }) {
  const state = stateOf(turn)
  const { label, tone } = states[state]
  return (
    <span className="inline-flex items-center gap-1.5">
      <StatusDot tone={tone} pulse={state === "running"} />
      {label}
    </span>
  )
}

function Events({ turn }: { turn: Turn }) {
  return (
    <EventLog
      key={turn.id}
      events={eventsOf(turn)}
      label="Events of the turn"
      formatTime={(at) => `+${count(at)} ms`}
      copyLabel="Copy the event"
      copiedLabel="Event copied"
    />
  )
}

function Timings({ turn }: { turn: Turn }) {
  const { elapsed, total, server, client } = turn
  const reached = ({ at }: { at: number }) => at <= elapsed
  return (
    <TimingWaterfall
      total={elapsed < total ? undefined : total}
      totalLabel="Turn"
      formatValue={duration}
      lanes={[
        {
          id: "server",
          label: "Server",
          description: "Since the request arrived",
          marks: server.filter(reached),
          emptyLabel: "No steps yet",
        },
        {
          id: "client",
          label: "Client",
          description: "Since the request left",
          marks: client.filter(reached),
          emptyLabel: "Nothing arrived yet",
        },
      ]}
    />
  )
}

type SummaryProps = { turn: Turn; agentName: string }

function Summary({ turn, agentName }: SummaryProps) {
  const { usage, failure } = turn
  const text = firstText(turn)
  const session = `sess_${turn.id}`
  const last = eventsOf(turn).find(({ at }) => at === turn.total)
  const tokens = (value?: number) =>
    last && value !== undefined ? count(value) : "—"
  return (
    <div className="flex flex-col gap-4">
      <PropertyList
        items={[
          { label: "HTTP status", value: turn.status, mono: true },
          { label: "Agent", value: agentName },
          { label: "Machine", value: turn.start },
          { label: "Session", value: session, mono: true, copyText: session },
          { label: "First text", value: text ? duration(text) : "—" },
          { label: "Duration", value: last ? duration(turn.total) : "—" },
          { label: "Input tokens", value: tokens(usage?.input) },
          { label: "Cached tokens", value: tokens(usage?.cached) },
          { label: "Output tokens", value: tokens(usage?.output) },
          ...(last && failure
            ? [{ label: "Error", value: failure.code, mono: true }]
            : []),
        ]}
      />
      {last && (
        <JsonView
          key={turn.id}
          value={last.detail}
          label={`The ${last.kind} event`}
          rootLabel={last.kind}
        />
      )}
    </div>
  )
}

function View({ value, children }: { value: string; children: ReactNode }) {
  return (
    <TabsPanel
      value={value}
      className="min-h-0 overflow-y-auto rounded-none p-2.5 [scrollbar-width:thin] focus-visible:inset-ring-2 focus-visible:inset-ring-ring focus-visible:ring-0"
    >
      {children}
    </TabsPanel>
  )
}

function CloseAction() {
  const { close } = useSidePanel()
  return (
    <IconAction
      label="Close the inspector"
      icon={IconX}
      side="bottom"
      onClick={close}
    />
  )
}

type InspectorPanelProps = {
  turn?: Turn
  agentName: string
  /** Over the chat, where the header's button is out of reach. */
  drawer: boolean
}

export function InspectorPanel({
  turn,
  agentName,
  drawer,
}: InspectorPanelProps) {
  const arrived = turn ? eventsOf(turn).length : 0
  return (
    <Tabs defaultValue="events" className="h-full min-h-0 gap-0">
      <div className="flex h-12 shrink-0 items-center gap-1.5 border-b px-2.5">
        <TabsList
          aria-label="What to see of the turn"
          className="flex-1 bg-foreground/6 data-[orientation=horizontal]:h-7.5"
        >
          <TabsTab value="events" className="px-1.5 text-xs">
            Events
          </TabsTab>
          <TabsTab value="timings" className="px-1.5 text-xs">
            Timings
          </TabsTab>
          <TabsTab value="turn" className="px-1.5 text-xs">
            Turn
          </TabsTab>
        </TabsList>
        {drawer && <CloseAction />}
      </div>
      {turn ? (
        <>
          <p className="flex h-8 shrink-0 items-center gap-1.5 border-b px-3 text-[11.5px] text-muted-foreground">
            <State turn={turn} />
            <span className="ml-auto truncate tabular-nums">
              {arrived} {arrived === 1 ? "event" : "events"} · {turn.at}
            </span>
          </p>
          <View value="events">
            <Events turn={turn} />
          </View>
          <View value="timings">
            <Timings turn={turn} />
          </View>
          <View value="turn">
            <Summary turn={turn} agentName={agentName} />
          </View>
        </>
      ) : (
        <p className="m-auto max-w-48 p-4 text-center text-xs text-pretty text-faint-foreground">
          Send a message to see its events, timings and turn here.
        </p>
      )}
    </Tabs>
  )
}
