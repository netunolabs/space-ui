"use client"

import * as React from "react"

import { prefersReducedMotion } from "./chat-hooks"

type MarkdownChunk = {
  /** Where the block starts in the text: it doesn't change while the text grows, and serves as the key. */
  offset: number
  markdown: string
}

type MarkdownSplit = {
  /** The blocks past a safe boundary: they don't change anymore. */
  settled: MarkdownChunk[]
  /** The block that is still arriving. */
  tail: MarkdownChunk
  /** The tail is inside an open code fence. */
  fenced: boolean
}

const FENCE = /^ {0,3}(`{3,}|~{3,})/
const LIST_ITEM = /^ {0,3}(?:([-*+])|\d{1,9}([.)]))(?:[ \t]|$)/
const INDENTED = /^(?: {2,}|\t)\S/
const DEFINITION = /^ {0,3}\[[^\]\n]+\]:/m

function listMark(line: string) {
  const match = LIST_ITEM.exec(line)
  return match ? (match[1] ?? match[2]) : undefined
}

const blanks = (count: number) => Array.from({ length: count }, () => "")

function nextFence(fence: string, marker: string | undefined) {
  if (!marker) return fence
  if (!fence) return marker
  const closes = marker[0] === fence[0] && marker.length >= fence.length
  return closes ? "" : fence
}

/* Only complete lines count. A list followed by a blank line waits for the next one: an item with
   the same marker or an indented line continues it. */
function scanBlocks(text: string): MarkdownSplit {
  const settled: MarkdownChunk[] = []
  const lines = text.split("\n")
  const last = lines.pop() ?? ""
  let block: string[] = []
  let start = 0
  let position = 0
  let fence = ""
  let mark: string | undefined
  let gap = 0
  const settle = () => {
    if (block.length > 0)
      settled.push({ offset: start, markdown: block.join("\n") })
    block = []
    mark = undefined
    gap = 0
  }
  for (const line of lines) {
    const marker = line.match(FENCE)?.[1]
    fence = nextFence(fence, marker)
    const at = position
    position += line.length + 1
    if (!fence && !marker && !line.trim()) {
      if (mark === undefined) settle()
      else gap++
      continue
    }
    if (gap > 0 && listMark(line) !== mark && !INDENTED.test(line)) settle()
    if (block.length === 0) start = at
    block.push(...blanks(gap), line)
    gap = 0
    if (!INDENTED.test(line)) mark = listMark(line) ?? mark
  }
  if (block.length === 0) start = position
  return {
    settled,
    tail: {
      offset: start,
      markdown: [...block, ...blanks(gap), last].join("\n"),
    },
    fenced: fence !== "",
  }
}

/* Reference links and footnotes resolve across the whole document: with them, it doesn't split. */
function splitMarkdown(text: string): MarkdownSplit {
  const split = scanBlocks(text)
  if (!DEFINITION.test(text)) return split
  return { ...split, settled: [], tail: { offset: 0, markdown: text } }
}

const DANGLING_LINE = /(?:^|\n)[ \t]*(?:[-*+>=]+|#{1,6}|\d{1,9}[.)]?)[ \t]*$/
const UNFINISHED_URL = /!?\[([^\]\n]*)\]\([^)\n]*$/
const UNFINISHED_LINK = /!?\[([^\]\n]*)$/
const MARK = /`+|\*\*|__|\*|_/g
const WORD = /[\p{L}\p{N}]/u
const SPACE = /\s/

type OpenMark = { token: string; index: number }

/* `_` in the middle of a word (meta_api) doesn't count. */
function skipMark(text: string, token: string, index: number) {
  if (text[index - 1] === "\\") return true
  return (
    token[0] === "_" &&
    WORD.test(text[index - 1] ?? "") &&
    WORD.test(text[index + token.length] ?? "")
  )
}

/* Followed by a space, `*` and `_` don't open emphasis (2 * 3, a list item); at the end of the text, they still can. */
const opens = (text: string, token: string, index: number) =>
  token[0] === "`" || !SPACE.test(text[index + token.length] ?? "")

function openMarks(text: string) {
  const stack: OpenMark[] = []
  for (const match of text.matchAll(MARK)) {
    const token = match[0]
    const top = stack.at(-1)
    if (top?.token[0] === "`") {
      if (token === top.token) stack.pop()
      continue
    }
    if (skipMark(text, token, match.index)) continue
    if (top?.token === token) stack.pop()
    else if (opens(text, token, match.index))
      stack.push({ token, index: match.index })
  }
  return stack
}

/* Closes from the last opened to the first; a marker with nothing after it goes away. */
function closeMarks(text: string) {
  let out = text
  for (const { token, index } of openMarks(text).reverse()) {
    const empty = out.slice(index + token.length).trim() === ""
    out = empty ? out.slice(0, index) : `${out.trimEnd()}${token}`
  }
  return out
}

const cells = (row: string) =>
  row
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim())

function delimiterRow(columns: number, partial = "") {
  const given = cells(partial)
  const row = Array.from({ length: columns }, (_, column) =>
    /^:?-+:?$/.test(given[column] ?? "") ? given[column] : "---",
  )
  return `| ${row.join(" | ")} |`
}

/* A table with only the header, or with half of the dashes row, gets the whole row. */
function closeTable(text: string) {
  const lines = text.split("\n")
  let start = lines.length
  while (start > 0 && /^\s*\|/.test(lines[start - 1])) start--
  if (start === lines.length) return text
  const next = lines[start + 1]
  if (next !== undefined && !/^[\s|:-]*$/.test(next)) return text
  const columns = cells(lines[start]).length
  lines.splice(
    start + 1,
    next === undefined ? 0 : 1,
    delimiterRow(columns, next),
  )
  return lines.join("\n")
}

/* Closes bold, italic and code, and a half link becomes text. In an open code fence,
   the tail stays as it is. */
function repairMarkdown(tail: string) {
  if (splitMarkdown(tail).fenced) return tail
  const text = tail
    .trimEnd()
    .replace(DANGLING_LINE, "")
    .replace(UNFINISHED_URL, "$1")
    .replace(UNFINISHED_LINK, "$1")
  return closeTable(closeMarks(text))
}

type RenderMarkdown = (markdown: string) => React.ReactNode

type MarkdownBlockProps = { markdown: string; render: RenderMarkdown }

/* Compares only the text: a new `renderMarkdown` on each render doesn't repaint what has settled. */
const MarkdownBlock = React.memo(
  function MarkdownBlock({ markdown, render }: MarkdownBlockProps) {
    return render(markdown)
  },
  (previous, next) => previous.markdown === next.markdown,
)

type StreamingTextProps = {
  /** The markdown that has arrived so far. */
  text: string
  /** While it arrives, the tail is repaired before it shows. */
  streaming?: boolean
  /** The reply stopped midway (stopped, dropped, history): the tail stays repaired. Without it, a complete reply goes as it is. */
  stopped?: boolean
  /** The app's renderer, such as `(md) => <ReactMarkdown components={…}>{md}</ReactMarkdown>`. */
  renderMarkdown: RenderMarkdown
}

/* No wrapper and no live region: it goes inside the message's ChatProse, and the selection
   survives, because a settled block doesn't render again. */
function StreamingText({
  text,
  streaming = false,
  stopped = false,
  renderMarkdown,
}: StreamingTextProps) {
  const { settled, tail } = splitMarkdown(text)
  const cut = streaming || stopped
  const markdown = cut ? repairMarkdown(tail.markdown) : tail.markdown
  const chunks = markdown.trim()
    ? [...settled, { offset: tail.offset, markdown }]
    : settled
  return chunks.map((chunk) => (
    <MarkdownBlock
      key={chunk.offset}
      markdown={chunk.markdown}
      render={renderMarkdown}
    />
  ))
}

const PIN_DISTANCE = 8
const TOUCH_SLOP = 8
const INTENTS = [
  "wheel",
  "touchstart",
  "touchmove",
  "keydown",
  "pointerdown",
] as const
const UP_KEYS = new Set(["ArrowUp", "PageUp", "Home"])

type FollowState = { pinned: boolean; auto: boolean; touchY?: number }

/* Scrolling up lets go before the scroll event: text that arrives in between doesn't pull back.
   On touch, only a finger moving down scrolls up. */
function upward(event: Event, state: FollowState) {
  if (event instanceof WheelEvent) return event.deltaY < 0
  if (event instanceof KeyboardEvent) return UP_KEYS.has(event.key)
  const y =
    "touches" in event ? (event as TouchEvent).touches[0]?.clientY : undefined
  if (event.type === "touchstart") state.touchY = y
  const start = state.touchY
  return (
    event.type === "touchmove" &&
    y !== undefined &&
    start !== undefined &&
    y - start > TOUCH_SLOP
  )
}

function watchEnd(
  node: HTMLElement,
  state: FollowState,
  pin: (pinned: boolean) => void,
) {
  const atEnd = () =>
    node.scrollHeight - node.scrollTop - node.clientHeight <= PIN_DISTANCE
  const follow = () => {
    if (state.pinned) node.scrollTop = node.scrollHeight
  }
  const onScroll = () => {
    if (state.auto && !atEnd()) return
    state.auto = false
    pin(atEnd())
  }
  const onIntent = (event: Event) => {
    state.auto = false
    if (upward(event, state)) pin(false)
  }
  const grow = new MutationObserver(follow)
  grow.observe(node, { childList: true, subtree: true, characterData: true })
  const resize = new ResizeObserver(follow)
  resize.observe(node)
  if (node.firstElementChild) resize.observe(node.firstElementChild)
  node.addEventListener("scroll", onScroll, { passive: true })
  for (const type of INTENTS)
    node.addEventListener(type, onIntent, { passive: true })
  follow()
  return () => {
    grow.disconnect()
    resize.disconnect()
    node.removeEventListener("scroll", onScroll)
    for (const type of INTENTS) node.removeEventListener(type, onIntent)
  }
}

/* `ref` goes on the element that scrolls. The conversation column has its own; this one is for
   a standalone view, such as a panel or a preview. */
function useFollowEnd<T extends HTMLElement>(enabled = true) {
  const [node, setNode] = React.useState<T | null>(null)
  const [pinned, setPinned] = React.useState(true)
  const state = React.useRef<FollowState>({ pinned: true, auto: false })
  const pin = React.useCallback((next: boolean) => {
    state.current.pinned = next
    setPinned(next)
  }, [])
  React.useEffect(() => {
    if (!node || !enabled) return
    return watchEnd(node, state.current, pin)
  }, [node, enabled, pin])
  const scrollToEnd = React.useCallback(() => {
    if (!node) return
    state.current.auto = true
    pin(true)
    node.scrollTo({
      top: node.scrollHeight,
      behavior: prefersReducedMotion(node) ? "auto" : "smooth",
    })
  }, [node, pin])
  return { ref: setNode, pinned, scrollToEnd }
}

export type { MarkdownChunk, MarkdownSplit, RenderMarkdown, StreamingTextProps }
export { repairMarkdown, StreamingText, splitMarkdown, useFollowEnd }
