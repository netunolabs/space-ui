import type { AgentHue } from "@/components/ui/ai-chat/agent-avatar"
import type { EventLogEntry } from "@/components/ui/app/event-log"
import type { TimingMark } from "@/components/ui/app/timing-waterfall"
import type { WorkspaceSwitcherItem } from "@/components/ui/app/workspace-switcher"

export const account = { name: "Maya Chen", email: "maya@example.com" }

export const environments: WorkspaceSwitcherItem[] = [
  {
    id: "production",
    label: "Production",
    description: "api.example.com",
    meta: "us-east",
    status: "online",
  },
  {
    id: "staging",
    label: "Staging",
    description: "staging.example.com",
    meta: "eu-west",
    status: "online",
  },
  {
    id: "local",
    label: "Local",
    description: "localhost:8787",
    meta: "this machine",
    status: "offline",
  },
]

type Tool = { name: string; input: object; output: object }

export type Agent = {
  id: string
  name: string
  hue: AgentHue
  about: string
  tool: Tool
  /** What it says to anything typed in the demo. */
  reply: string
  suggestion: string
}

const orders: Agent = {
  id: "orders",
  name: "Order support",
  hue: "uranus",
  about: "I look up orders and tell customers where their package is.",
  tool: {
    name: "find_order",
    input: { order: 1042 },
    output: { order: 1042, status: "delayed", eta: "2026-12-18" },
  },
  reply:
    "Order 1042 is at the Denver hub. The carrier still promises it for Friday.",
  suggestion: "Where is order 1042?",
}

const billing: Agent = {
  id: "billing",
  name: "Billing assistant",
  hue: "saturn",
  about: "I answer questions about invoices and prepare refunds.",
  tool: {
    name: "get_invoice",
    input: { invoice: "INV-88" },
    output: { invoice: "INV-88", total: 240, currency: "USD", paid: true },
  },
  reply:
    "Invoice INV-88 is paid in full: $240. I can prepare the refund when you say so.",
  suggestion: "Is invoice INV-88 paid?",
}

const releases: Agent = {
  id: "releases",
  name: "Release notes",
  hue: "nebula",
  about: "I turn merged changes into notes that people can read.",
  tool: {
    name: "list_changes",
    input: { since: "v2.3.0", limit: 20 },
    output: { count: 12, breaking: 0, areas: ["search", "exports"] },
  },
  reply:
    "Version 2.4 has 12 changes and nothing breaks: faster search and exports in CSV.",
  suggestion: "What changed in 2.4?",
}

const agents = [orders, billing, releases]

export const agentNamed = (id: string) =>
  agents.find((agent) => agent.id === id) ?? orders

export const agentsIn = (environmentId: string) =>
  environmentId === "production" ? agents : [orders, billing]

type Failure = { code: string; message: string }

type Usage = { input: number; output: number; cached: number }

export type Turn = {
  id: string
  /** The time of day the request left. */
  at: string
  question: string
  start: "Warm" | "Cold"
  status: number
  events: EventLogEntry[]
  server: TimingMark[]
  client: TimingMark[]
  /** When the last event arrives. */
  total: number
  /** How far it has played; below `total`, the turn is still running. */
  elapsed: number
  stopped?: boolean
  failure?: Failure
  usage?: Usage
}

type Recording = Pick<Turn, "id" | "at" | "question" | "start"> & {
  agent: Agent
  answer?: string
  failure?: Failure
}

const CHUNK_WORDS = 3

function chunksOf(answer: string) {
  const words = answer.match(/\S+\s*/g) ?? []
  return Array.from(
    { length: Math.ceil(words.length / CHUNK_WORDS) },
    (_, index) =>
      words.slice(index * CHUNK_WORDS, (index + 1) * CHUNK_WORDS).join(""),
  )
}

/* Both clocks of a turn, from when its machine was ready: a cold one takes a second more. */
function clockOf(start: Turn["start"], chunks: number) {
  const ready = start === "Cold" ? 1184 : 92
  const tool = ready + 318
  const result = tool + 236
  const text = result + 174
  return { ready, tool, result, text, end: text + chunks * 68 + 41 }
}

function marksOf(
  clock: ReturnType<typeof clockOf>,
  failure: Failure | undefined,
): Pick<Turn, "server" | "client"> {
  const { ready, tool, result, text, end } = clock
  const server: TimingMark[] = [
    { id: "queued", label: "Queued", at: 12, tone: "neutral" },
    { id: "machine", label: "Machine", at: ready },
    { id: "context", label: "Context", at: tool - 22 },
    {
      id: "tool",
      label: "Tool",
      at: result - 9,
      tone: failure ? "danger" : "warning",
    },
  ]
  const client: TimingMark[] = [
    { id: "headers", label: "Headers", at: ready + 18 },
    { id: "session", label: "Session", at: ready + 24 },
  ]
  if (failure) {
    client.push({ id: "error", label: "Error", at: end, tone: "danger" })
    return { server, client }
  }
  server.push(
    { id: "token", label: "1st token", at: text - 26, tone: "success" },
    { id: "saved", label: "Saved", at: end - 14 },
  )
  client.push(
    { id: "text", label: "1st text", at: text, tone: "success" },
    { id: "finish", label: "Finish", at: end, tone: "success" },
  )
  return { server, client }
}

const bodyOf = (event: EventLogEntry) => ({
  ...event,
  detail: { type: event.kind, ...(event.detail as object) },
})

/* Everything a turn logs, up front: a recorded turn starts at its end, and a live one plays from zero. */
export function record({
  agent,
  answer = "",
  failure,
  ...turn
}: Recording): Turn {
  const chunks = failure ? [] : chunksOf(answer)
  const clock = clockOf(turn.start, chunks.length)
  const { ready, tool, result, text, end } = clock
  const session = `sess_${turn.id}`
  const usage = {
    input: 1180 + turn.question.length,
    output: chunks.length * 5,
    cached: turn.start === "Warm" ? 1024 : 0,
  }
  const events: EventLogEntry[] = [
    {
      id: "request",
      at: 2,
      kind: "request",
      tone: "info",
      summary: `${agent.id}, streaming`,
      detail: { agent: agent.id, stream: true, input: turn.question },
    },
    {
      id: "session",
      at: ready + 24,
      kind: "session",
      tone: "info",
      summary: session,
      detail: { id: session, start: turn.start.toLowerCase() },
    },
    {
      id: "tool_call",
      at: tool,
      kind: "tool_call",
      tone: "warning",
      summary: agent.tool.name,
      detail: { name: agent.tool.name, input: agent.tool.input },
    },
  ]
  if (turn.start === "Cold")
    events.splice(1, 0, {
      id: "ping",
      at: 1000,
      kind: "ping",
      summary: "The connection is alive",
    })
  if (failure)
    events.push({
      id: "error",
      at: end,
      kind: "error",
      tone: "danger",
      summary: failure.code,
      detail: failure,
    })
  else
    events.push(
      {
        id: "tool_result",
        at: result,
        kind: "tool_result",
        summary: agent.tool.name,
        detail: { name: agent.tool.name, output: agent.tool.output },
      },
      ...chunks.map((delta, index) => ({
        id: `text-${index}`,
        at: text + index * 68,
        kind: "text",
        summary: JSON.stringify(delta),
        detail: { delta },
      })),
      {
        id: "finish",
        at: end,
        kind: "finish",
        tone: "success",
        summary: `stop, ${usage.output} tokens`,
        detail: { reason: "stop", usage },
      },
    )
  return {
    ...turn,
    ...marksOf(clock, failure),
    status: failure ? 504 : 200,
    events: events.map((event) => (event.detail ? bodyOf(event) : event)),
    total: end,
    elapsed: end,
    failure,
    usage: failure ? undefined : usage,
  }
}

export type Conversation = {
  id: string
  environmentId: string
  agentId: string
  title: string
  turns: Turn[]
}

export const recorded: Conversation[] = [
  {
    id: "late-delivery",
    environmentId: "production",
    agentId: "orders",
    title: "Late order 1042",
    turns: [
      record({
        id: "7f3a9c",
        at: "14:02",
        agent: orders,
        start: "Cold",
        question: "Why is order 1042 late?",
        answer:
          "A storm closed the Denver hub for a day. The package is there now, and the carrier promises it for Friday.",
      }),
      record({
        id: "81be04",
        at: "14:03",
        agent: orders,
        start: "Warm",
        question: "Write one line for the customer.",
        answer:
          "Your order is on its way again after a storm in Denver, and it arrives on Friday.",
      }),
    ],
  },
  {
    id: "refund",
    environmentId: "production",
    agentId: "billing",
    title: "Refund INV-88",
    turns: [
      record({
        id: "c25d17",
        at: "13:40",
        agent: billing,
        start: "Warm",
        question: "Refund invoice INV-88.",
        failure: {
          code: "tool_timeout",
          message: "The billing service took too long to respond",
        },
      }),
    ],
  },
  {
    id: "release",
    environmentId: "production",
    agentId: "releases",
    title: "Changes in 2.4",
    turns: [
      record({
        id: "e90b52",
        at: "11:18",
        agent: releases,
        start: "Cold",
        question: releases.suggestion,
        answer: releases.reply,
      }),
    ],
  },
  {
    id: "staging-invoice",
    environmentId: "staging",
    agentId: "billing",
    title: "Test the lookup",
    turns: [
      record({
        id: "3d6f28",
        at: "Yesterday",
        agent: billing,
        start: "Cold",
        question: billing.suggestion,
        answer: billing.reply,
      }),
    ],
  },
]
