"use client"

import {
  type Icon,
  IconAlertTriangle,
  IconChevronRight,
  IconCircleCheck,
  IconCircleX,
  IconMessage,
  IconRepeat,
  IconSend,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { prefersReducedMotion, useControllableState } from "./chat-hooks"
import { ChatProse } from "./chat-prose"
import { IconBox, type IconBoxTone } from "./icon-box"
import { MentionPill, type MentionPillProps } from "./mention-pill"

type PeerMessageKind =
  | "received"
  | "sent"
  | "routine"
  | "finished"
  | "failed"
  | "needs-you"

type KindLook = {
  icon: Icon
  tone: IconBoxTone
  /** As palavras do cabeçalho; nos avisos elas vêm depois do agente. */
  words: string
  after?: boolean
  empty: string
}

const looks: Record<PeerMessageKind, KindLook> = {
  received: {
    icon: IconMessage,
    tone: "default",
    words: "Mensagem de",
    empty: "Enviou uma mensagem",
  },
  sent: {
    icon: IconSend,
    tone: "default",
    words: "Enviada para",
    empty: "Enviou uma mensagem",
  },
  routine: {
    icon: IconRepeat,
    tone: "default",
    words: "Rotina",
    empty: "Rodou uma rotina",
  },
  finished: {
    icon: IconCircleCheck,
    tone: "success",
    words: "terminou",
    after: true,
    empty: "Enviou uma mensagem",
  },
  failed: {
    icon: IconCircleX,
    tone: "danger",
    words: "falhou",
    after: true,
    empty: "Enviou uma mensagem",
  },
  "needs-you": {
    icon: IconAlertTriangle,
    tone: "warning",
    words: "precisa de você",
    after: true,
    empty: "Enviou uma mensagem",
  },
}

/* A altura do corpo anima entre a prévia e a mensagem inteira; `mark` mede antes da troca. */
function useHeightTween(open: boolean) {
  const body = React.useRef<HTMLDivElement>(null)
  const from = React.useRef<number | null>(null)
  React.useLayoutEffect(() => {
    const node = body.current
    const start = from.current
    from.current = null
    if (!node || start === null || prefersReducedMotion(node)) return
    const end = node.offsetHeight
    if (start === end) return
    node.animate(
      [
        { height: `${start}px`, overflow: "hidden" },
        { height: `${end}px`, overflow: "hidden" },
      ],
      { duration: 150, easing: "ease-out" },
    )
  }, [open])
  const mark = () => {
    from.current = body.current?.offsetHeight ?? null
  }
  return [body, mark] as const
}

type DisclosureOptions = {
  open?: boolean
  defaultOpen: boolean
  onOpenChange?: (open: boolean) => void
  expandable: boolean
}

/* A prévia some ao abrir: o foco passa ao botão do cabeçalho, que fica. */
function useDisclosure({
  open: openProp,
  defaultOpen,
  onOpenChange,
  expandable,
}: DisclosureOptions) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const chevron = React.useRef<HTMLButtonElement>(null)
  const refocus = React.useRef(false)
  const [body, mark] = useHeightTween(open)
  React.useLayoutEffect(() => {
    const wanted = refocus.current
    refocus.current = false
    if (wanted && open) chevron.current?.focus()
  }, [open])
  const toggle = () => {
    if (!expandable) return
    mark()
    setOpen(!open)
  }
  const openFromPreview = () => {
    refocus.current = true
    toggle()
  }
  return { open, body, chevron, toggle, openFromPreview }
}

type PeerAgent = Pick<MentionPillProps, "label" | "hue" | "href" | "onOpen">

type PeerAgentMessageProps = Omit<
  React.ComponentProps<"div">,
  "children" | "title"
> & {
  kind?: PeerMessageKind
  /** O outro agente, na pílula de menção. */
  agent: PeerAgent
  /** Troca as palavras do cabeçalho, como "Rotina semanal · seg, 09:00". */
  lead?: React.ReactNode
  /** O texto puro numa linha: a prévia recolhida e o `title`. */
  preview?: string
  /** A mensagem inteira (markdown, anexos). Sem ela, aberta mostra a prévia inteira. */
  children?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/* Clique em link, botão ou pílula do cabeçalho não abre a mensagem. */
const INNER_CONTROL = "a, button, [role=button], [role=link]"

function PeerAgentMessage({
  kind = "received",
  agent,
  lead,
  preview,
  children,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className,
  ...props
}: PeerAgentMessageProps) {
  const look = looks[kind]
  const id = React.useId()
  const hasContent = children != null && children !== false
  const expandable = Boolean(preview) || hasContent
  const { open, body, chevron, toggle, openFromPreview } = useDisclosure({
    open: openProp,
    defaultOpen,
    onOpenChange,
    expandable,
  })
  const words = (
    <span className="min-w-0 truncate text-muted-foreground">
      {lead ?? look.words}
    </span>
  )
  const disclosure = { "aria-expanded": open, "aria-controls": id }
  return (
    <div
      data-slot="peer-agent-message"
      data-kind={kind}
      data-open={open || undefined}
      className={cn("group/pm min-w-0", className)}
      {...props}
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions: o clique no cabeçalho é atalho do mouse; o teclado usa o botão e a prévia */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: o botão do cabeçalho e a prévia já atendem Enter e Espaço */}
      <div
        data-slot="peer-agent-message-header"
        className="flex min-h-7 min-w-0 items-center gap-1.5 px-2 text-sm leading-5"
        onClick={(event) => {
          if (!(event.target as Element).closest(INNER_CONTROL)) toggle()
        }}
      >
        <IconBox icon={look.icon} tone={look.tone} />
        {!look.after && words}
        <MentionPill
          kind="agent"
          className="shrink-[4]"
          label={agent.label}
          hue={agent.hue}
          href={agent.href}
          onOpen={agent.onOpen}
        />
        {look.after && words}
        {expandable && (
          <Button
            ref={chevron}
            variant="quiet"
            size="icon-xs"
            aria-label="Mostrar a mensagem inteira"
            {...disclosure}
            className="size-5 rounded-sm opacity-0 aria-expanded:bg-accent aria-expanded:text-foreground transition-opacity group-hover/pm:opacity-100 group-data-open/pm:opacity-100 focus-visible:opacity-100 reduced-motion:transition-none [@media(hover:none)]:opacity-100"
            onClick={toggle}
          >
            <IconChevronRight
              aria-hidden="true"
              stroke={1.75}
              className="size-3 transition-[rotate] duration-150 group-data-open/pm:rotate-90 reduced-motion:transition-none"
            />
          </Button>
        )}
      </div>
      <div
        ref={body}
        id={id}
        className="relative mt-0.5 mb-1 pr-2 pl-7 before:absolute before:top-0 before:bottom-1 before:left-[14.5px] before:w-px before:bg-border"
      >
        <Body
          open={open}
          preview={preview}
          empty={look.empty}
          disclosure={disclosure}
          toggle={openFromPreview}
        >
          {hasContent ? children : undefined}
        </Body>
      </div>
    </div>
  )
}

type BodyProps = {
  open: boolean
  preview?: string
  empty: string
  disclosure: { "aria-expanded": boolean; "aria-controls": string }
  toggle: () => void
  children?: React.ReactNode
}

/* A prévia corta numa linha; as reticências saem na cor do contêiner, apagadas. Sem prévia,
   a mensagem recolhida mostra a frase de vazio, que também abre. */
function Body({
  open,
  preview,
  empty,
  disclosure,
  toggle,
  children,
}: BodyProps) {
  if (!preview && children === undefined)
    return (
      <p className="text-sm leading-[22px] text-muted-foreground">{empty}</p>
    )
  if (open)
    return (
      <ChatProse className="pt-px pb-1">
        {children ?? <p>{preview}</p>}
      </ChatProse>
    )
  return (
    <button
      type="button"
      title={preview}
      {...disclosure}
      className="block w-full truncate rounded-sm text-left text-sm leading-[22px] text-muted-foreground outline-ring focus-visible:outline-2 focus-visible:outline-offset-2"
      onClick={toggle}
    >
      {preview ? <span className="text-foreground">{preview}</span> : empty}
    </button>
  )
}

export type { PeerAgent, PeerAgentMessageProps, PeerMessageKind }
export { PeerAgentMessage }
