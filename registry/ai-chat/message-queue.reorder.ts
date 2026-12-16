"use client"

import {
  type ChangeDetails,
  createChange,
  createReorder,
  definePrimitive,
  type ReorderDraft,
  type ReorderMessage,
  type ReorderReason,
} from "@ui-sdk/core"
import { createParts } from "@ui-sdk/react/primitive"

type QueueOrderOptions = {
  value?: string[]
  onValueChange?: (
    value: string[],
    details: ChangeDetails<ReorderReason>,
  ) => void
  /** The text of each message, for what the screen reader says. */
  labels?: Record<string, string>
}

type QueueItemProps = { value: string }

function spokenStep(message: ReorderMessage) {
  const place = `position ${message.position} of ${message.total}`
  if (message.type === "grab")
    return `Moving “${message.label}”, ${place}. Arrow keys move it, Space drops it, Esc cancels.`
  if (message.type === "move")
    return `${place[0].toUpperCase()}${place.slice(1)}.`
  if (message.type === "drop") return `“${message.label}” dropped at ${place}.`
  return `“${message.label}” went back to ${place}.`
}

/* The order is the list of ids; the handle takes the keys and the drag, the row only joins the list. */
const queueOrder = definePrimitive({
  name: "message-queue",
  options: { value: "list", onValueChange: "callback", labels: "value" },
  controlled: ["value"],
  state: (options: QueueOrderOptions) => ({
    value: options.value ?? ([] as string[]),
    moving: null as ReorderDraft | null,
  }),
  sync: (options) =>
    options.value === undefined ? {} : { value: options.value },
  api: (context) => {
    const change = createChange(context)
    return {
      reorder: createReorder(context, {
        slot: "item",
        key: "value",
        draft: "moving",
        set: (value, details) => change("value", value, details),
        label: (key) => context.options().labels?.[key],
        message: spokenStep,
      }),
    }
  },
  slots: (slot) => ({
    root: slot<object, { order: string[] }>({
      role: "list",
      state: (state, { api }) => ({ order: api.reorder.order(state) }),
    }),
    item: slot<QueueItemProps, { moving: boolean; dragging: boolean }>({
      props: { value: "string" },
      role: "listitem",
      state: (state, part) => ({
        moving: part.api.reorder.moving(state, part.key),
        dragging: part.api.reorder.dragging(state, part.key),
      }),
      attrs: (state, part) => ({
        "data-moving": part.api.reorder.moving(state, part.key)
          ? ""
          : undefined,
        "data-dragging": part.api.reorder.dragging(state, part.key)
          ? ""
          : undefined,
      }),
      bind: (el, part) => part.api.reorder.bind(el, part),
    }),
    handle: slot<{ value?: string }>({
      props: { value: { kind: "string", from: "item" } },
      attrs: () => ({ type: "button", style: "touch-action:none" }),
      on: {
        keydown: (event, { api, key }) => api.reorder.keydown(event, key),
        pointerdown: (event, { api, key }) =>
          api.reorder.pointerdown(event, key),
      },
    }),
  }),
})

const {
  Root: QueueOrder,
  Item: QueueOrderItem,
  Handle: QueueOrderHandle,
} = createParts(queueOrder, { root: "div", item: "div", handle: "button" })

export type { QueueOrderOptions }
export { QueueOrder, QueueOrderHandle, QueueOrderItem }
