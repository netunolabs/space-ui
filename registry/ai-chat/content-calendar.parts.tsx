"use client"

import {
  type Icon,
  IconAlertTriangle,
  IconArrowsLeftRight,
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandTiktok,
  IconBrandX,
  IconBrandYoutube,
} from "@tabler/icons-react"
import { cn } from "cn"
import type * as React from "react"

import { Button } from "@/components/ui/button"

import { AgentAvatar, type AgentHue, agentHueStyle } from "./agent-avatar"
import { formatWeekdayDay } from "./chat-format"

type CalendarPlatform =
  | "instagram"
  | "tiktok"
  | "linkedin"
  | "facebook"
  | "youtube"
  | "x"

type CalendarPostStatus = "proposed" | "approved" | "existing"

type CalendarConflict = {
  message: React.ReactNode
  resolveLabel?: string
  onResolve?: () => void
  onKeep?: () => void
}

type CalendarPost = {
  id: string
  /** O dia, sem hora, no formato AAAA-MM-DD. */
  date: string
  /** HH:MM, como "09:30"; a hora de um dígito ("9:30") vira "09:30" na tela, na ordem do dia e no `onMove`. */
  time: string
  platform: CalendarPlatform
  title: string
  /** `existing` é o que já estava agendado: aparece de contexto, sem ações. */
  status?: CalendarPostStatus
  conflict?: boolean
  image?: { src: string; alt: string }
  caption?: React.ReactNode
  agent?: { name: string; hue?: AgentHue }
}

const platforms: Record<CalendarPlatform, { label: string; icon: Icon }> = {
  instagram: { label: "Instagram", icon: IconBrandInstagram },
  tiktok: { label: "TikTok", icon: IconBrandTiktok },
  linkedin: { label: "LinkedIn", icon: IconBrandLinkedin },
  facebook: { label: "Facebook", icon: IconBrandFacebook },
  youtube: { label: "YouTube", icon: IconBrandYoutube },
  x: { label: "X", icon: IconBrandX },
}

const statusWords: Record<CalendarPostStatus, string> = {
  proposed: "proposto",
  approved: "aprovado",
  existing: "já agendado",
}

const DAY_MS = 86_400_000

const addDays = (date: string, days: number) =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS)
    .toISOString()
    .slice(0, 10)

/* A ordem do dia compara o texto: "9:00" viria depois de "10:00". O que não é hora fica como veio. */
const padTime = (time: string) =>
  /^\d:[0-5]\d$/.test(time) ? `0${time}` : time

/* Anda de 30 em 30 minutos sem sair do dia: devolve "" quando passaria da meia-noite ou a hora não é HH:MM. */
function shiftTime(time: string, minutes: number) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time)
  if (!match) return ""
  const total = Number(match[1]) * 60 + Number(match[2]) + minutes
  if (total < 0 || total >= 24 * 60) return ""
  const pad = (value: number) => String(value).padStart(2, "0")
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`
}

const statusOf = (post: CalendarPost) => post.status ?? "proposed"

function slotLabel(post: CalendarPost, date = post.date) {
  const conflict = post.conflict ? ", conflito de horário" : ""
  return `${platforms[post.platform].label}, ${formatWeekdayDay(date, "long")}, ${post.time}, ${post.title}, ${statusWords[statusOf(post)]}${conflict}`
}

const slotClass =
  "grid w-full min-w-0 gap-px rounded-md bg-surface-recessed pt-1 pr-1.5 pb-[5px] pl-2 text-left text-xs leading-4 shadow-[inset_2px_0_0_var(--agent)]"

function SlotContent({ post }: { post: CalendarPost }) {
  const Glyph = platforms[post.platform].icon
  return (
    <>
      <span className="flex items-center gap-1 text-[11px] leading-[14px] text-muted-foreground in-data-[status=existing]:text-inherit">
        <Glyph
          aria-hidden="true"
          stroke={1.75}
          className="size-3 shrink-0 text-icon in-data-[status=existing]:text-faint-foreground"
        />
        <span className="tabular-nums">{post.time}</span>
        {post.conflict && (
          <IconAlertTriangle
            aria-hidden="true"
            stroke={1.75}
            className="size-3 shrink-0 text-status-warning-text"
          />
        )}
      </span>{" "}
      <span className="truncate">{post.title}</span>
    </>
  )
}

type CalendarSlotProps = Omit<
  React.ComponentProps<"button">,
  "children" | "onDragStart"
> & {
  post: CalendarPost
  open?: boolean
  dragging?: boolean
  detailId?: string
  onDragStart?: (event: React.DragEvent<HTMLButtonElement>) => void
}

function CalendarSlot({
  post,
  open,
  dragging,
  detailId,
  className,
  ...props
}: CalendarSlotProps) {
  const status = statusOf(post)
  const hue = agentHueStyle(post.agent?.hue ?? "netuno")
  if (status === "existing")
    return (
      <div
        data-status={status}
        title={post.title}
        style={hue}
        className={cn(
          slotClass,
          "bg-surface-recessed/60 text-faint-foreground shadow-none",
        )}
      >
        <span className="sr-only">{slotLabel(post)}</span>
        <span aria-hidden="true" className="contents">
          <SlotContent post={post} />
        </span>
      </div>
    )
  return (
    <button
      type="button"
      data-status={status}
      title={post.title}
      aria-label={slotLabel(post)}
      aria-expanded={open}
      aria-controls={open ? detailId : undefined}
      aria-disabled={dragging || undefined}
      draggable={status === "proposed"}
      style={hue}
      className={cn(
        slotClass,
        "outline-none transition-[background-color,opacity] hover:bg-state-active focus-visible:ring-2 focus-visible:ring-ring reduced-motion:transition-none",
        status === "approved" && "shadow-[inset_2px_0_0_var(--status-success)]",
        open &&
          "bg-state-active shadow-[inset_2px_0_0_var(--agent),inset_0_0_0_1px_var(--input)]",
        dragging && "opacity-35",
        className,
      )}
      {...props}
    >
      <SlotContent post={post} />
    </button>
  )
}

/* Onde o post vai cair: a cópia levantada e o espaço tracejado, só para quem vê. */
function DropPreview({ post }: { post: CalendarPost }) {
  return (
    <div aria-hidden="true" className="flex flex-col gap-1">
      <div
        style={agentHueStyle(post.agent?.hue ?? "netuno")}
        className={cn(
          slotClass,
          "relative z-10 translate-x-1 -translate-y-[3px] bg-popover shadow-[inset_2px_0_0_var(--agent),var(--popover-shadow)]",
        )}
      >
        <SlotContent post={post} />
      </div>
      <div className="h-10 rounded-md border border-dashed border-input" />
    </div>
  )
}

function DragNote({ post, date }: { post: CalendarPost; date: string }) {
  return (
    <div className="flex items-center gap-2 border-t px-3 py-2 text-[13px] leading-[18px] text-muted-foreground">
      <IconArrowsLeftRight
        aria-hidden="true"
        stroke={1.75}
        className="size-4 shrink-0"
      />
      Solte para mover {post.title} para {formatWeekdayDay(date)}, {post.time}
    </div>
  )
}

function ConflictNote({
  message,
  resolveLabel = "Resolver",
  onResolve,
  onKeep,
}: CalendarConflict) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-t px-3 py-2 text-[13px] leading-[18px] text-status-warning-text">
      <IconAlertTriangle
        aria-hidden="true"
        stroke={1.75}
        className="size-4 shrink-0"
      />
      <span className="min-w-0">{message}</span>
      <div className="ml-auto flex items-center gap-1">
        {onResolve && (
          <Button
            variant="raised"
            size="xs"
            className="px-2 font-normal text-inherit hover:text-inherit"
            onClick={onResolve}
          >
            {resolveLabel}
          </Button>
        )}
        {onKeep && (
          <Button
            variant="quiet"
            size="xs"
            className="font-normal"
            onClick={onKeep}
          >
            Manter
          </Button>
        )}
      </div>
    </div>
  )
}

type CalendarDetailProps = Omit<React.ComponentProps<"section">, "children"> & {
  post: CalendarPost
  onPreview?: (post: CalendarPost) => void
  onReschedule?: (post: CalendarPost) => void
  onRemove?: (post: CalendarPost) => void
}

function CalendarDetail({
  post,
  onPreview,
  onReschedule,
  onRemove,
  className,
  ...props
}: CalendarDetailProps) {
  return (
    <section
      aria-label={post.title}
      className={cn("flex gap-3 border-t p-3", className)}
      {...props}
    >
      {post.image && (
        <img
          src={post.image.src}
          alt={post.image.alt}
          className="aspect-[4/5] w-16 shrink-0 self-start rounded-[10px] object-cover"
        />
      )}
      <div className="grid min-w-0 content-start gap-0.5">
        <p className="font-medium">{post.title}</p>
        <p className="flex flex-wrap items-center gap-x-1.5 text-xs leading-4 text-muted-foreground">
          <span>
            {platforms[post.platform].label} · {formatWeekdayDay(post.date)},{" "}
            {post.time}
          </span>
          {post.agent && (
            <>
              {" "}
              <span>· {statusWords[statusOf(post)]} pelo</span>{" "}
              <span className="inline-flex items-center gap-1">
                <AgentAvatar hue={post.agent.hue} />
                {post.agent.name}
              </span>
            </>
          )}
        </p>
        {post.caption && (
          <p className="mt-0.5 text-[13px] leading-[18px] text-muted-foreground">
            {post.caption}
          </p>
        )}
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          {onPreview && (
            <Button
              variant="raised"
              size="xs"
              className="px-2 font-normal"
              onClick={() => onPreview(post)}
            >
              Abrir prévia
            </Button>
          )}
          {onReschedule && (
            <Button
              variant="quiet"
              size="xs"
              className="font-normal"
              onClick={() => onReschedule(post)}
            >
              Mudar horário
            </Button>
          )}
          {onRemove && (
            <Button
              variant="quiet"
              size="xs"
              className="font-normal"
              onClick={() => onRemove(post)}
            >
              Tirar do plano
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}

export type {
  CalendarConflict,
  CalendarDetailProps,
  CalendarPlatform,
  CalendarPost,
  CalendarPostStatus,
  CalendarSlotProps,
}
export {
  addDays,
  CalendarDetail,
  CalendarSlot,
  ConflictNote,
  DragNote,
  DropPreview,
  padTime,
  platforms,
  SlotContent,
  shiftTime,
  slotLabel,
  statusOf,
}
