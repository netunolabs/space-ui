"use client"

import {
  type Icon,
  IconAlertCircle,
  IconAlertTriangle,
  IconCalendarTime,
  IconCheck,
  IconClock,
  IconDots,
  IconDownload,
  IconExternalLink,
  IconInfoCircle,
  IconLayoutSidebarRight,
  IconMessageCircle,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIcon,
  MenuTrigger,
} from "@/components/ui/menu"

import {
  type DateInput,
  formatCompact,
  formatCount,
  formatNumber,
  isExternalHref,
  safeHref,
} from "./chat-format"
import { textLink } from "./chat-prose"
import { ChatTime } from "./chat-time"
import { CopyAction } from "./icon-action"
import { countHashtags, PostCaption } from "./post-preview.parts"
import { StatusLabel } from "./status-label"

type PostStatus =
  | "draft"
  | "pending"
  | "approved"
  | "scheduled"
  | "published"
  | "failed"
type PostMetric = { label: string; value: number }

/* Os que viram botão de estado: o Promise devolvido deixa o botão pendente até acabar. */
type PostHandlers = {
  onApprove?: () => unknown
  onSchedule?: () => unknown
  onPublishNow?: () => unknown
  onRequestChanges?: () => unknown
  onRetry?: () => unknown
  onShowDetails?: () => unknown
  onDownloadMedia?: () => void
  onOpenPanel?: () => void
}

type PlanInput = PostHandlers & { retryLabel?: string }

type ActionSpec = {
  label: string
  look: "primary" | "raised" | "ghost"
  icon?: Icon
  run?: () => unknown
}

const plans: Record<PostStatus, (input: PlanInput) => ActionSpec[]> = {
  draft: (h) => [
    { label: "Aprovar", look: "primary", run: h.onApprove },
    {
      label: "Agendar",
      look: "raised",
      icon: IconCalendarTime,
      run: h.onSchedule,
    },
  ],
  pending: (h) => [
    { label: "Aprovar e publicar", look: "primary", run: h.onApprove },
    { label: "Pedir ajuste", look: "ghost", run: h.onRequestChanges },
  ],
  approved: (h) => [
    {
      label: "Agendar",
      look: "raised",
      icon: IconCalendarTime,
      run: h.onSchedule,
    },
    { label: "Publicar agora", look: "ghost", run: h.onPublishNow },
  ],
  scheduled: (h) => [
    {
      label: "Mudar horário",
      look: "raised",
      icon: IconCalendarTime,
      run: h.onSchedule,
    },
  ],
  published: () => [],
  failed: (h) => [
    { label: h.retryLabel ?? "Tentar de novo", look: "raised", run: h.onRetry },
    { label: "Ver detalhes", look: "ghost", run: h.onShowDetails },
  ],
}

const variants = {
  primary: "default",
  raised: "raised",
  ghost: "quiet",
} as const

const EDITABLE = new Set<PostStatus>(["draft", "scheduled"])
const COPYABLE = new Set<PostStatus>([
  "draft",
  "approved",
  "scheduled",
  "published",
])

type PostMenuProps = PostHandlers & { buttons: string[] }

/* O menu só tem o que tem handler e ainda não virou botão no estado atual. */
function PostMenu({
  onDownloadMedia,
  onRequestChanges,
  onOpenPanel,
  buttons,
}: PostMenuProps) {
  const items: [string, Icon, (() => void) | undefined][] = [
    ["Baixar mídia", IconDownload, onDownloadMedia],
    ["Pedir ajuste", IconMessageCircle, onRequestChanges],
    ["Abrir no painel", IconLayoutSidebarRight, onOpenPanel],
  ]
  const shown = items.filter(
    ([label, , run]) => run && !buttons.includes(label),
  )
  if (!shown.length) return null
  return (
    <Menu>
      <MenuTrigger
        aria-label="Mais ações do post"
        render={
          <Button variant="quiet" size="icon-sm" className="ml-auto size-7" />
        }
      >
        <IconDots aria-hidden="true" />
      </MenuTrigger>
      <MenuContent align="end">
        {shown.map(([label, Glyph, run]) => (
          <MenuItem key={label} onSelect={run}>
            <MenuItemIcon>
              <Glyph aria-hidden="true" />
            </MenuItemIcon>
            {label}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  )
}

/* Como o ChatProseLink: a aba nova vem do host do link, e não do estado do post. */
function PostLink({ href, network }: { href: string; network: string }) {
  const external = isExternalHref(href)
  const tab = external ? { target: "_blank", rel: "noopener noreferrer" } : {}
  return (
    <Button size="compact" variant="raised" render={<a href={href} {...tab} />}>
      {external && <IconExternalLink aria-hidden="true" stroke={1.75} />}
      Ver no {network}
      {external && <span className="sr-only">(abre numa aba nova)</span>}
    </Button>
  )
}

function PostActions(props: PostDetailsProps & { reasonId?: string }) {
  const { status, caption, network, postUrl, onEdit, editRef, reasonId } = props
  const { onAction } = props
  const buttons = plans[status](props).filter((action) => action.run)
  const postHref = safeHref(postUrl)
  return (
    <div className="flex flex-wrap items-center gap-2 px-3 pt-1 pb-3">
      {buttons.map(({ label, look, icon: Glyph, run }) => (
        <Button
          key={label}
          size="compact"
          variant={variants[look]}
          disabled={look === "primary" && !!reasonId}
          focusableWhenDisabled
          aria-describedby={look === "primary" ? reasonId : undefined}
          pendingAnnouncement="Processando"
          onClick={() => {
            onAction()
            return run?.()
          }}
        >
          {Glyph && <Glyph aria-hidden="true" stroke={1.75} />}
          {label}
        </Button>
      ))}
      {status === "published" && postHref && (
        <PostLink href={postHref} network={network} />
      )}
      {EDITABLE.has(status) && (
        <Button ref={editRef} size="compact" variant="quiet" onClick={onEdit}>
          Editar legenda
        </Button>
      )}
      {COPYABLE.has(status) && (
        <CopyAction
          text={caption}
          label="Copiar legenda"
          copiedLabel="Legenda copiada"
          size="sm"
        />
      )}
      <PostMenu {...props} buttons={buttons.map((action) => action.label)} />
    </div>
  )
}

function PostMeta({
  caption,
  limit,
  missingAlt,
  bestTime,
  onWriteAlt,
}: PostDetailsProps) {
  const over = caption.length > limit
  const details = [
    formatCount(countHashtags(caption), "hashtag", "hashtags"),
    "texto alternativo ok",
    bestTime && `melhor horário ${bestTime}`,
  ].filter(Boolean)
  const count = (
    <span className={cn(over && "text-status-danger-text")}>
      {formatNumber(caption.length)}/{formatNumber(limit)} caracteres
    </span>
  )
  if (!missingAlt)
    return (
      <span>
        {count} · {details.join(" · ")}
      </span>
    )
  return (
    <>
      {count}
      <StatusLabel tone="warning" mark={IconAlertTriangle}>
        Sem texto alternativo
      </StatusLabel>
      {onWriteAlt && (
        <button
          type="button"
          aria-label="Escrever texto alternativo"
          onClick={onWriteAlt}
          className={textLink}
        >
          Escrever
        </button>
      )}
    </>
  )
}

const noteIcons: Record<PostStatus, Icon> = {
  draft: IconInfoCircle,
  pending: IconInfoCircle,
  approved: IconCheck,
  scheduled: IconClock,
  published: IconInfoCircle,
  failed: IconAlertCircle,
}

function PostNote({
  icon: Glyph,
  danger,
  id,
  children,
}: {
  icon: Icon
  danger?: boolean
  id?: string
  children: React.ReactNode
}) {
  return (
    <p
      id={id}
      className={cn(
        "flex gap-1.5 px-3 pb-2 text-[13px] leading-[18px]",
        danger ? "text-status-danger-text" : "text-muted-foreground",
      )}
    >
      <Glyph
        aria-hidden="true"
        stroke={1.75}
        className="mt-0.5 size-3.5 shrink-0"
      />
      <span>{children}</span>
    </p>
  )
}

type PublishedMetaProps = {
  publishedAt?: DateInput
  updatedAt?: DateInput
  /** Para "há 20 min"; sem ele, a hora do navegador. */
  now?: DateInput
}

function PublishedMeta({ publishedAt, updatedAt, now }: PublishedMetaProps) {
  const time = "text-xs text-inherit"
  return (
    <span>
      {publishedAt !== undefined && (
        <>
          Publicado{" "}
          <ChatTime
            date={publishedAt}
            format="relative"
            now={now}
            className={time}
          />
        </>
      )}
      {updatedAt !== undefined && (
        <span className="text-faint-foreground">
          {" "}
          · atualizado{" "}
          <ChatTime
            date={updatedAt}
            format="relative"
            now={now}
            className={time}
          />
        </span>
      )}
    </span>
  )
}

type PostDetailsProps = PostHandlers &
  PublishedMetaProps & {
    handle: string
    network: string
    status: PostStatus
    caption: string
    limit: number
    missingAlt: boolean
    mediaPending: boolean
    retryLabel?: string
    bestTime?: string
    note?: React.ReactNode
    metrics?: PostMetric[]
    postUrl?: string
    onWriteAlt?: () => void
    onEdit: () => void
    onAction: () => void
    editRef: React.RefObject<HTMLButtonElement | null>
  }

/* Tudo o que a edição esconde: a legenda, a linha de dados, os avisos, as métricas e as ações. */
function PostDetails(props: PostDetailsProps) {
  const { handle, network, status, caption, limit, note, metrics } = props
  const over = caption.length > limit
  const id = React.useId()
  const reasonId = over || props.mediaPending ? id : undefined
  return (
    <>
      <PostCaption key={caption} handle={handle} text={caption} />
      <div className="flex flex-wrap items-center gap-1 border-t border-border-subtle px-3 py-2 text-xs leading-4 text-muted-foreground tabular-nums">
        {status === "published" ? (
          <PublishedMeta {...props} />
        ) : (
          <PostMeta {...props} />
        )}
      </div>
      {over && (
        <PostNote id={id} icon={IconAlertCircle} danger>
          Passou{" "}
          {formatCount(caption.length - limit, "caractere", "caracteres")} do
          limite do {network}. Corte para poder aprovar.
        </PostNote>
      )}
      {note && (
        <PostNote icon={noteIcons[status]} danger={status === "failed"}>
          {note}
        </PostNote>
      )}
      {metrics && metrics.length > 0 && (
        <div className="flex flex-wrap gap-x-3 gap-y-1 px-3 pb-2 text-xs leading-4 text-muted-foreground tabular-nums">
          {metrics.map((metric) => (
            <span key={metric.label}>
              <b className="font-medium text-foreground">
                {formatCompact(metric.value)}
              </b>{" "}
              {metric.label}
            </span>
          ))}
        </div>
      )}
      {props.mediaPending && !over && (
        <span id={id} className="sr-only">
          Dá para aprovar quando a mídia terminar de carregar.
        </span>
      )}
      <PostActions {...props} reasonId={reasonId} />
    </>
  )
}

export type { PostDetailsProps, PostHandlers, PostMetric, PostStatus }
export { PostDetails }
