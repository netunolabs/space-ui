"use client"

import {
  type Icon,
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandTiktok,
  IconBrandYoutube,
  IconFile,
  IconMessage,
  IconPhoto,
  IconSpeakerphone,
} from "@tabler/icons-react"
import { cn } from "cn"
import type * as React from "react"

import { AgentAvatar, type AgentHue } from "./agent-avatar"
import { IconBox } from "./icon-box"
import { PersonAvatar } from "./person-avatar"
import { StatusDot, type StatusTone } from "./status-dot"

type MentionKind =
  | "agent"
  | "campaign"
  | "post"
  | "file"
  | "person"
  | "conversation"

type CampaignStatus = "active" | "problem" | "paused" | "ended"

type PostPlatform = "instagram" | "tiktok" | "linkedin" | "facebook" | "youtube"

const kinds: Record<MentionKind, { name: string; token: string }> = {
  agent: { name: "Agente", token: "agente" },
  campaign: { name: "Campanha", token: "campanha" },
  post: { name: "Post", token: "post" },
  file: { name: "Arquivo da marca", token: "arquivo" },
  person: { name: "Pessoa", token: "pessoa" },
  conversation: { name: "Conversa", token: "conversa" },
}

const platforms: Record<PostPlatform, { name: string; icon: Icon }> = {
  instagram: { name: "Instagram", icon: IconBrandInstagram },
  tiktok: { name: "TikTok", icon: IconBrandTiktok },
  linkedin: { name: "LinkedIn", icon: IconBrandLinkedin },
  facebook: { name: "Facebook", icon: IconBrandFacebook },
  youtube: { name: "YouTube", icon: IconBrandYoutube },
}

const campaignStatuses: Record<
  CampaignStatus,
  { word: string; tone?: StatusTone }
> = {
  active: { word: "ativa", tone: "success" },
  problem: { word: "com problema", tone: "danger" },
  paused: { word: "pausada" },
  ended: { word: "encerrada" },
}

const IMAGE_FILE = /\.(avif|gif|heic|jpe?g|png|svg|webp)$/i

/* A forma que vai para o texto copiado e para o prompt: "@campanha:Natal 2026". */
function serializeMention(kind: MentionKind, label: string) {
  return `@${kinds[kind].token}:${label}`
}

type MentionTarget = {
  kind: MentionKind
  label: string
  platform?: PostPlatform
  status?: CampaignStatus
}

/* "Campanha: Natal 2026 · ativa", "Post no Instagram: Carrossel Kit Natal". */
function describeMention({ kind, label, platform, status }: MentionTarget) {
  if (kind === "post" && platform)
    return `Post no ${platforms[platform].name}: ${label}`
  const word = kind === "campaign" && status && campaignStatuses[status].word
  return `${kinds[kind].name}: ${label}${word ? ` · ${word}` : ""}`
}

/* Na pílula sem link o `title` não chega ao leitor de tela: o estado vai também em texto. */
function spokenState({ kind, status }: MentionTarget, removed?: boolean) {
  if (removed) return " (não existe mais)"
  return kind === "campaign" && status
    ? ` · ${campaignStatuses[status].word}`
    : ""
}

function glyphFor({ kind, label, platform }: MentionTarget): Icon {
  if (kind === "campaign") return IconSpeakerphone
  if (kind === "post") return platform ? platforms[platform].icon : IconPhoto
  if (kind === "file") return IMAGE_FILE.test(label) ? IconPhoto : IconFile
  return IconMessage
}

function Leading({
  hue,
  removed,
  ...target
}: MentionTarget & { hue?: AgentHue; removed?: boolean }) {
  if (target.kind === "agent") return <AgentAvatar hue={hue} size={14} />
  if (target.kind === "person")
    return (
      <PersonAvatar
        name={target.label}
        size={14}
        initials={1}
        className="bg-input text-foreground"
      />
    )
  return (
    <IconBox
      icon={glyphFor(target)}
      tone={removed ? "faint" : "default"}
      className="[&>svg]:size-3.5"
    />
  )
}

const pill = cn(
  "inline-flex max-w-60 min-w-0 items-center gap-1 rounded-full border border-border bg-surface-recessed py-0.5 pr-2 pl-1 align-top text-xs leading-4 font-medium whitespace-nowrap text-foreground no-underline",
  "transition-colors duration-100 reduced-motion:transition-none",
  "data-selected:border-input data-selected:bg-state-active",
  "data-removed:text-faint-foreground data-removed:line-through",
)

const interactive =
  "cursor-pointer outline-ring hover:bg-state-active focus-visible:outline-2 focus-visible:outline-offset-2"

/* O editor põe o foco na pílula selecionada (tabIndex -1): a tecla chega nela, e não no texto. */
function removal(
  selected: boolean | undefined,
  onRemove: (() => void) | undefined,
  onKeyDown: React.KeyboardEventHandler<HTMLElement> | undefined,
) {
  if (!onRemove) return { onKeyDown }
  return {
    tabIndex: -1,
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      onKeyDown?.(event)
      const erase = event.key === "Backspace" || event.key === "Delete"
      if (!erase || !selected || event.defaultPrevented) return
      event.preventDefault()
      onRemove()
    },
  }
}

type MentionPillProps = Omit<
  React.HTMLAttributes<HTMLElement>,
  "children" | "title"
> &
  MentionTarget & {
    hue?: AgentHue
    /** Com `href`, a pílula é um link: leva até o item. */
    href?: string
    /** Sem `href`, abre o item (no painel lateral, por exemplo) e vira um botão. */
    onOpen?: () => void
    /** No composer: a menção sob o cursor, que o Backspace apaga inteira. */
    selected?: boolean
    /** No editor: com a pílula selecionada e com o foco, Backspace ou Delete apagam a menção inteira. */
    onRemove?: () => void
    /** O item foi apagado: risca o nome e para de levar a algum lugar. */
    removed?: boolean
    title?: string
  }

/* O nome é o texto, e o `title` ("Campanha: Natal 2026 · ativa") vira a descrição.
   Copiar mantém a forma serializada (`data-mention`), com `copyCleanText`. */
function MentionPill({
  kind,
  label,
  platform,
  status,
  hue,
  href,
  onOpen,
  selected,
  onRemove,
  removed,
  title,
  className,
  onKeyDown,
  ...props
}: MentionPillProps) {
  const target = { kind, label, platform, status }
  const description =
    title ?? (removed ? "Não existe mais" : describeMention(target))
  const tone = kind === "campaign" && status && campaignStatuses[status].tone
  const inert = removed || (href === undefined && !onOpen)
  const spoken = inert ? spokenState(target, removed) : ""
  const content = (
    <>
      <Leading hue={hue} removed={removed} {...target} />
      <span className="min-w-0 truncate">{label}</span>
      {tone && !removed && <StatusDot tone={tone} className="ml-px size-1.5" />}
      {spoken && <span className="sr-only">{spoken}</span>}
    </>
  )
  const shared = {
    "data-slot": "mention-pill",
    "data-kind": kind,
    "data-mention": serializeMention(kind, label),
    "data-selected": selected || undefined,
    "data-removed": removed || undefined,
    title: description,
    ...props,
  }
  if (inert)
    return (
      <span
        className={cn(pill, onRemove && "outline-none", className)}
        {...shared}
        {...removal(selected, onRemove, onKeyDown)}
      >
        {content}
      </span>
    )
  if (href === undefined)
    return (
      <button
        type="button"
        className={cn(pill, interactive, className)}
        onKeyDown={onKeyDown}
        {...shared}
        onClick={(event) => {
          shared.onClick?.(event)
          onOpen?.()
        }}
      >
        {content}
      </button>
    )
  return (
    <a
      href={href}
      className={cn(pill, interactive, className)}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.key !== " " || event.defaultPrevented) return
        event.preventDefault()
        event.currentTarget.click()
      }}
      {...shared}
    >
      {content}
    </a>
  )
}

const BLOCK =
  /^(ADDRESS|ARTICLE|ASIDE|BLOCKQUOTE|DD|DETAILS|DIV|DL|DT|FIELDSET|FIGCAPTION|FIGURE|FOOTER|FORM|H[1-6]|HEADER|HR|LI|MAIN|NAV|OL|P|PRE|SECTION|SUMMARY|TABLE|TBODY|TFOOT|THEAD|TR|UL)$/

/* Fica fora da cópia: o que pede (`data-clipboard-ignore`), o texto só do leitor de tela, o escondido e os botões. */
const IGNORED =
  "[data-clipboard-ignore], .sr-only, [hidden], button:not([data-mention]), [role=toolbar]"

/* Conta na lista da página, e não num clone: selecionar do item 2 em diante copia "2.". */
function listMark(item: Element) {
  const list = item.parentElement
  if (list?.tagName !== "OL") return "- "
  const start = Number(list.getAttribute("start") ?? 1)
  return `${start + [...list.children].indexOf(item)}. `
}

function blockMark(block: Element) {
  const heading = /^H([1-6])$/.exec(block.tagName)
  if (heading) return `${"#".repeat(Number(heading[1]))} `
  return block.tagName === "LI" ? listMark(block) : ""
}

function selectedText(node: Text, range: Range) {
  const start = node === range.startContainer ? range.startOffset : 0
  const end = node === range.endContainer ? range.endOffset : node.length
  return node.data.slice(start, end)
}

/* A menção entra inteira, mesmo cortada pela seleção. */
function atomText(element: Element) {
  if (element.tagName === "BR") return "\n"
  return element.getAttribute("data-mention")
}

type Flow = "block" | "inline" | "item" | "contents" | "skip"

const CELL = /^T[DH]$/

/* Na página vale o `display` calculado (o filho de flex vira bloco); num clone fora dela, a tag. */
function flowOf(element: Element, inline: boolean): Flow {
  if (!element.isConnected) {
    if (BLOCK.test(element.tagName)) return "block"
    return CELL.test(element.tagName) ? "item" : "inline"
  }
  const { display } = getComputedStyle(element)
  if (display === "none") return "skip"
  if (display === "contents") return "contents"
  if (display.startsWith("inline")) return "inline"
  return inline || display === "table-cell" ? "item" : "block"
}

/* Texto limpo para a área de transferência: menção serializada e um bloco por parágrafo, com o texto solto entre eles. */
function clipboardText(range: Range) {
  const blocks: string[] = []
  let line = ""
  let mark = ""
  const flush = () => {
    const text = line.trim()
    line = ""
    if (!text) return
    blocks.push(mark + text)
    mark = ""
  }
  const visitChildren = (node: Node, inline: boolean) => {
    for (const child of node.childNodes) visit(child, inline)
  }
  const visitBlock = (block: Element) => {
    const own = blockMark(block)
    flush()
    if (own) mark = own
    visitChildren(block, false)
    flush()
    if (own) mark = ""
  }
  /* Dentro de um elemento em linha (a pílula de status, um chip), o que seria bloco vira um espaço. */
  const visitElement = (element: Element, inline: boolean) => {
    const flow = flowOf(element, inline)
    if (flow === "block") return visitBlock(element)
    if (flow === "skip") return
    if (flow === "item" && /\S$/.test(line))
      line += CELL.test(element.tagName) ? "\t" : " "
    visitChildren(element, flow === "contents" ? inline : true)
  }
  const visit = (node: Node, inline: boolean) => {
    if (!range.intersectsNode(node)) return
    if (node instanceof Text) line += selectedText(node, range)
    if (!(node instanceof Element) || node.matches(IGNORED)) return
    const atom = atomText(node)
    if (atom === null) visitElement(node, inline)
    else line += atom
  }
  visit(range.commonAncestorContainer, false)
  flush()
  return blocks.join("\n\n")
}

/* Para o `onCopy` de quem mostra texto com menções: o Cmd+C leva o texto limpo. Sem texto, fica a cópia nativa. */
function copyCleanText(event: React.ClipboardEvent) {
  const selection = document.getSelection()
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return
  const text = clipboardText(selection.getRangeAt(0))
  if (!text) return
  event.preventDefault()
  event.clipboardData.setData("text/plain", text)
}

export type {
  CampaignStatus,
  MentionKind,
  MentionPillProps,
  MentionTarget,
  PostPlatform,
}
export {
  clipboardText,
  copyCleanText,
  describeMention,
  MentionPill,
  serializeMention,
}
