"use client"

import * as React from "react"

import { prefersReducedMotion } from "./chat-hooks"

type MarkdownChunk = {
  /** Onde o bloco começa no texto: não muda enquanto o texto cresce, e serve de chave. */
  offset: number
  markdown: string
}

type MarkdownSplit = {
  /** Os blocos que já passaram de uma fronteira segura: não mudam mais. */
  settled: MarkdownChunk[]
  /** O bloco que ainda está chegando. */
  tail: MarkdownChunk
  /** A cauda está dentro de uma cerca de código aberta. */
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

/* Só as linhas completas contam. Lista seguida de linha em branco espera a próxima: item do
   mesmo marcador ou linha recuada a continuam. */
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

/* Link de referência e nota de rodapé resolvem no documento inteiro: com eles, não corta. */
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

/* `_` no meio da palavra (meta_api) não conta. */
function skipMark(text: string, token: string, index: number) {
  if (text[index - 1] === "\\") return true
  return (
    token[0] === "_" &&
    WORD.test(text[index - 1] ?? "") &&
    WORD.test(text[index + token.length] ?? "")
  )
}

/* Seguido de espaço, `*` e `_` não abrem ênfase (2 * 3, item de lista); no fim do texto, ainda podem. */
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

/* Fecha do último aberto para o primeiro; um marcador sem nada depois some. */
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

/* Uma tabela que só tem o cabeçalho, ou a linha de traços pela metade, ganha a linha inteira. */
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

/* Fecha negrito, itálico e código, e o link pela metade vira texto. Numa cerca de código
   aberta, a cauda fica como está. */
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

/* Compara só o texto: um `renderMarkdown` novo a cada render não repinta o que já assentou. */
const MarkdownBlock = React.memo(
  function MarkdownBlock({ markdown, render }: MarkdownBlockProps) {
    return render(markdown)
  },
  (previous, next) => previous.markdown === next.markdown,
)

type StreamingTextProps = {
  /** O markdown que chegou até agora. */
  text: string
  /** Enquanto chega, a cauda é consertada antes de aparecer. */
  streaming?: boolean
  /** A resposta parou no meio (parada, queda, histórico): a cauda segue consertada. Sem ele, a resposta completa vai como está. */
  stopped?: boolean
  /** O renderizador do app, como `(md) => <ReactMarkdown components={…}>{md}</ReactMarkdown>`. */
  renderMarkdown: RenderMarkdown
}

/* Sem embrulho e sem região viva: vai dentro do ChatProse da mensagem, e a seleção não se
   perde, porque o bloco assentado não renderiza de novo. */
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

/* Rolar para cima solta antes do evento de scroll: um texto que chega no meio não puxa de volta.
   No toque, só o dedo descendo rola para cima. */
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

/* `ref` vai no elemento que rola. A coluna da conversa tem a própria; esta serve a uma
   vista solta, como um painel ou uma prévia. */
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
