import {
  type Icon,
  IconFile,
  IconFileMusic,
  IconFileSpreadsheet,
  IconFileText,
  IconFileTypePdf,
  IconFileZip,
  IconMovie,
  IconPhoto,
} from "@tabler/icons-react"

type FileKind =
  | "image"
  | "video"
  | "audio"
  | "pdf"
  | "sheet"
  | "text"
  | "archive"
  | "other"

type FileLike = {
  name: string
  /** O tipo MIME; vale quando o nome não tem extensão conhecida. */
  type?: string
}

const byExtension: Record<string, FileKind> = {
  png: "image",
  jpg: "image",
  jpeg: "image",
  webp: "image",
  gif: "image",
  avif: "image",
  heic: "image",
  svg: "image",
  mp4: "video",
  mov: "video",
  m4v: "video",
  webm: "video",
  mp3: "audio",
  m4a: "audio",
  wav: "audio",
  ogg: "audio",
  opus: "audio",
  aac: "audio",
  pdf: "pdf",
  csv: "sheet",
  xls: "sheet",
  xlsx: "sheet",
  ods: "sheet",
  numbers: "sheet",
  txt: "text",
  md: "text",
  json: "text",
  doc: "text",
  docx: "text",
  rtf: "text",
  odt: "text",
  zip: "archive",
  rar: "archive",
  "7z": "archive",
  tar: "archive",
  gz: "archive",
}

/* A ordem conta: "text/csv" é planilha antes de ser texto. */
function kindOfType(type: string): FileKind | undefined {
  const [family = "", subtype = ""] = type.toLowerCase().split("/")
  if (family === "image" || family === "video" || family === "audio")
    return family
  if (subtype === "pdf") return "pdf"
  if (/sheet|excel|csv/.test(subtype)) return "sheet"
  if (/zip|rar|7z|tar|gzip/.test(subtype)) return "archive"
  if (family === "text" || /word|rtf|opendocument\.text/.test(subtype))
    return "text"
  return undefined
}

/* A extensão vem antes do MIME: o navegador manda um .csv como text/plain ou octet-stream. */
function fileKind({ name, type = "" }: FileLike): FileKind {
  const dot = name.lastIndexOf(".")
  const extension = dot > 0 ? name.slice(dot + 1).toLowerCase() : ""
  const known = Object.hasOwn(byExtension, extension)
  return (known ? byExtension[extension] : kindOfType(type)) ?? "other"
}

const icons: Record<FileKind, Icon> = {
  image: IconPhoto,
  video: IconMovie,
  audio: IconFileMusic,
  pdf: IconFileTypePdf,
  sheet: IconFileSpreadsheet,
  text: IconFileText,
  archive: IconFileZip,
  other: IconFile,
}

function fileKindIcon(kind: FileKind): Icon {
  return icons[kind]
}

export type { FileKind, FileLike }
export { fileKind, fileKindIcon }
