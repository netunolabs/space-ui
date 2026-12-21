import { useEffect, useReducer, useRef } from "react"

import { formatTime } from "@/components/ui/ai-chat/chat-format"
import type { FileAttachment } from "@/components/ui/ai-chat/message-attachments"
import {
  type Conversation,
  ME,
  type Message,
  memberOf,
  start,
} from "./workspace.data"

type State = { conversations: Conversation[]; currentId: string }

type Action =
  | { type: "open" | "favorite"; id: string }
  | { type: "create" }
  | { type: "send" | "reply"; id: string; message: Message }

const REPLY_MS = 1400

const today = (
  from: Message["from"],
  text: string,
  files?: FileAttachment[],
): Message => ({
  from,
  text,
  files,
  day: "Today",
  time: formatTime(new Date()),
})

const agentOf = ({ channel, members: [other] }: Conversation) =>
  !channel && memberOf(other).kind === "agent" ? other : undefined

/* An empty conversation opens again instead of piling up new ones. */
function create({ conversations }: State): State {
  const empty = conversations.find(({ messages }) => messages.length === 0)
  if (empty) return { conversations, currentId: empty.id }
  const added: Conversation = {
    id: `new-${conversations.length}`,
    channel: {
      name: "New conversation",
      hue: "aurora",
      about: "Only you for now",
    },
    members: [],
    messages: [],
  }
  return { conversations: [added, ...conversations], currentId: added.id }
}

function reduce(state: State, action: Action): State {
  if (action.type === "create") return create(state)
  const update = (change: (one: Conversation) => Partial<Conversation>) =>
    state.conversations.map((one) =>
      one.id === action.id ? { ...one, ...change(one) } : one,
    )
  switch (action.type) {
    case "open":
      return {
        conversations: update(() => ({ unread: 0 })),
        currentId: action.id,
      }
    case "favorite":
      return {
        ...state,
        conversations: update((one) => ({ favorite: !one.favorite })),
      }
    case "send":
      return {
        ...state,
        conversations: update((one) => ({
          messages: [...one.messages, action.message],
          working: agentOf(one) !== undefined,
        })),
      }
    case "reply":
      return {
        ...state,
        conversations: update((one) => ({
          messages: [...one.messages, action.message],
          working: false,
          unread: one.id === state.currentId ? 0 : (one.unread ?? 0) + 1,
        })),
      }
  }
}

export function useWorkspace() {
  const [state, dispatch] = useReducer(reduce, {
    conversations: start,
    currentId: "website-launch",
  })
  const replies = useRef(new Map<string, number>())
  useEffect(
    () => () => {
      replies.current.forEach(window.clearTimeout)
      replies.current.clear()
    },
    [],
  )

  const { conversations, currentId } = state
  const current =
    conversations.find(({ id }) => id === currentId) ?? conversations[0]

  function send(text: string, files?: FileAttachment[]) {
    const { id } = current
    const agent = agentOf(current)
    dispatch({ type: "send", id, message: today(ME, text, files) })
    if (!agent || replies.current.has(id)) return
    const answer = () => {
      replies.current.delete(id)
      dispatch({
        type: "reply",
        id,
        message: today(agent, "On it. I'll post the result here."),
      })
    }
    replies.current.set(id, window.setTimeout(answer, REPLY_MS))
  }

  return {
    conversations,
    current,
    send,
    open: (id: string) => dispatch({ type: "open", id }),
    create: () => dispatch({ type: "create" }),
    toggleFavorite: () => dispatch({ type: "favorite", id: current.id }),
  }
}
