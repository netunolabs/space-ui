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

/* `_` no meio da palavra (meta_api) e `*` solto (2 * 3) não são ênfase e ficam. */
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

/* Cerca, régua e sublinhado de título não são lidos; o sublinhado (=== ou ---) logo abaixo de um
   parágrafo faz dele um título. */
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

/* Uma linha só de ênfase sem ponto final ("**Resumo**") é título, como o "## Resumo". */
function startUnit(reader: Reader, line: string, text: string) {
  const heading = HEADING.test(line) || EMPHASIS_TITLE.test(line)
  reader.units.push({ text, heading })
  if (heading || line.trim().startsWith("|")) reader.open = ""
  else reader.open = STARTS_BLOCK.test(line) ? "block" : "paragraph"
}

/* Cada título, item, linha de tabela e parágrafo vira uma unidade; a linha que só continua o
   parágrafo entra na anterior. */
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

/* Dois-pontos no fim viram ponto: "Separei as 3 legendas:" antes da lista é lido como frase. */
function asSentence(text: string) {
  const trimmed = text.trim().replace(/[\s:;,]+$/, "")
  return /[.!?…]$/.test(trimmed) ? trimmed : `${trimmed}.`
}

/* "R$ 1.200,00" e "vs. a semana" não terminam frase: o ponto vale seguido do fim, ou de espaço e
   algo que não seja minúscula. */
const SENTENCE = /^.+?[.!?…](?=\s*$|\s+[^\p{Ll}])/su

/* Lê o markdown da resposta: pula o título, para no fim do primeiro parágrafo ou item. */
function firstSentence(markdown: string) {
  const units = speechUnits(markdown)
  const unit = units.find((candidate) => !candidate.heading) ?? units[0]
  if (!unit) return ""
  return asSentence(SENTENCE.exec(unit.text)?.[0] ?? unit.text)
}

/* A resposta inteira em texto corrido, sem a marcação do markdown. */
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
      ? ` ${formatCount(suggestions, "sugestão", "sugestões")}.`
      : ""
  return body ? `Resposta pronta: ${body}${count}` : `Resposta pronta.${count}`
}

export type { ReplyMode }
export { asSentence, firstSentence, readyAnnouncement, speakable }
