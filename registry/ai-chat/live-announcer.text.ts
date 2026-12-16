import { formatCount } from "./chat-format"

type ReplyMode = "first-sentence" | "full"

type SpeechUnit = { text: string; heading: boolean }

type Reader = {
  units: SpeechUnit[]
  fence: string
  open: "" | "block" | "paragraph"
}

const FENCE = /^\s{0,3}(`{3,}|~{3,})/
const UNDERLINE = /^\s{0,3}(?:=+|-+)\s*$/
const RULE = /^\s{0,3}(?:([-*_])(?:[ \t]*\1){2,}|\|?[\s:|-]*-[\s:|-]*\|?)\s*$/
const HEADING = /^\s{0,3}#{1,6}\s/
const EMPHASIS_TITLE = /^\s{0,3}(\*\*?|__?)(?=[^*_\s])[^*_]*[^*_\s.!?…]\1\s*$/
const BLOCK_MARK = /^\s*(?:#{1,6}\s+|>\s?|[-*+]\s+|\d{1,9}[.)]\s+)+/
const STARTS_BLOCK = /^\s*(?:#{1,6}\s|>|[-*+]\s|\d{1,9}[.)]\s|\|)/

/* `_` inside a word (meta_api) and a loose `*` (2 * 3) are not emphasis and stay. */
function inlinePlain(text: string) {
  return text
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/!?\[([^\]]*)\]\[[^\]]*\]/g, "$1")
    .replace(/`+([^`]*)`+/g, "$1")
    .replace(/(\*\*|__|~~)(?=\S)(.+?)(?<=\S)\1/g, "$2")
    .replace(/\*(?=\S)(.+?)(?<=\S)\*/g, "$1")
    .replace(
      /(^|[^\p{L}\p{N}_])_(?=\S)(.+?)(?<=\S)_(?![\p{L}\p{N}_])/gu,
      "$1$2",
    )
    .replace(/\\([\\`*_[\]()#+.!|~>-])/g, "$1")
}

const tableRow = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((cell) => inlinePlain(cell.trim()))
    .filter(Boolean)
    .join(", ")

function lineText(line: string) {
  if (line.trim().startsWith("|")) return tableRow(line)
  return inlinePlain(line.replace(BLOCK_MARK, "")).trim()
}

/* Fences, rules and heading underlines are not read; an underline (=== or ---) right below a
   paragraph makes it a heading. */
function readMarker(reader: Reader, line: string) {
  const marker = FENCE.exec(line)?.[1]
  if (reader.fence) {
    if (marker?.startsWith(reader.fence) && line.trim() === marker)
      reader.fence = ""
  } else if (marker) reader.fence = marker
  else if (UNDERLINE.test(line)) {
    const last = reader.units.at(-1)
    if (last && reader.open === "paragraph") last.heading = true
  } else if (!RULE.test(line)) return false
  return true
}

/* A line of only emphasis with no final period ("**Summary**") is a heading, like "## Summary". */
function startUnit(reader: Reader, line: string, text: string) {
  const heading = HEADING.test(line) || EMPHASIS_TITLE.test(line)
  reader.units.push({ text, heading })
  if (heading || line.trim().startsWith("|")) reader.open = ""
  else reader.open = STARTS_BLOCK.test(line) ? "block" : "paragraph"
}

/* Each heading, item, table row and paragraph becomes a unit; a line that only continues the
   paragraph joins the previous one. */
function speechUnits(markdown: string) {
  const reader: Reader = { units: [], fence: "", open: "" }
  for (const line of markdown.split("\n")) {
    const text = readMarker(reader, line) ? "" : lineText(line)
    const last = reader.units.at(-1)
    if (!text) reader.open = ""
    else if (last && reader.open && !STARTS_BLOCK.test(line))
      last.text += ` ${text}`
    else startUnit(reader, line, text)
  }
  return reader.units
}

/* A trailing colon becomes a period: "I put together the 3 captions:" before the list is read as a sentence. */
function asSentence(text: string) {
  const trimmed = text.trim().replace(/[\s:;,]+$/, "")
  return /[.!?…]$/.test(trimmed) ? trimmed : `${trimmed}.`
}

/* "$1,200.00" and "vs. last week" don't end a sentence: the period counts when followed by the end, or by
   a space and something that isn't lowercase. */
const SENTENCE = /^.+?[.!?…](?=\s*$|\s+[^\p{Ll}])/su

/* Reads the reply's markdown: skips the heading, stops at the end of the first paragraph or item. */
function firstSentence(markdown: string) {
  const units = speechUnits(markdown)
  const unit = units.find((candidate) => !candidate.heading) ?? units[0]
  if (!unit) return ""
  return asSentence(SENTENCE.exec(unit.text)?.[0] ?? unit.text)
}

/* The whole reply as running text, without the markdown marks. */
function speakable(markdown: string) {
  return speechUnits(markdown)
    .map((unit) => asSentence(unit.text))
    .join(" ")
}

type ReadyOptions = { suggestions?: number; mode?: ReplyMode }

function readyAnnouncement(
  reply: string,
  { suggestions = 0, mode = "first-sentence" }: ReadyOptions = {},
) {
  const body = mode === "full" ? speakable(reply) : firstSentence(reply)
  const count =
    suggestions > 0
      ? ` ${formatCount(suggestions, "suggestion", "suggestions")}.`
      : ""
  return body ? `Reply ready: ${body}${count}` : `Reply ready.${count}`
}

export type { ReplyMode }
export { asSentence, firstSentence, readyAnnouncement, speakable }
