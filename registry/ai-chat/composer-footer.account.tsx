"use client"

import {
  type Icon,
  IconBrandFacebook,
  IconBrandGoogle,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandMeta,
  IconBrandPinterest,
  IconBrandTiktok,
  IconBrandYoutube,
  IconRefresh,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"

import { type DateInput, formatDay } from "./chat-format"
import { IconAction } from "./icon-action"
import { IconBox } from "./icon-box"
import { StatusDot, type StatusTone } from "./status-dot"

type AccountPlatform =
  | "instagram"
  | "meta"
  | "facebook"
  | "tiktok"
  | "youtube"
  | "linkedin"
  | "google"
  | "pinterest"

type AccountStatus = "connected" | "expired" | "broken"

type ConnectedAccount = {
  id: string
  platform: AccountPlatform
  /** "@lumicosmeticos" ou o nome da conta de anúncios. */
  handle?: string
  /** Troca o nome da plataforma: "Meta Ads", "Instagram". */
  label?: string
  status: AccountStatus
  /** Quando o acesso expirou ou quebrou. */
  since?: DateInput
  /** O que para de funcionar sem a conta. Sem ele, sai uma frase padrão. */
  note?: string
}

const platforms: Record<AccountPlatform, { icon: Icon; label: string }> = {
  instagram: { icon: IconBrandInstagram, label: "Instagram" },
  meta: { icon: IconBrandMeta, label: "Meta Ads" },
  facebook: { icon: IconBrandFacebook, label: "Facebook" },
  tiktok: { icon: IconBrandTiktok, label: "TikTok" },
  youtube: { icon: IconBrandYoutube, label: "YouTube" },
  linkedin: { icon: IconBrandLinkedin, label: "LinkedIn" },
  google: { icon: IconBrandGoogle, label: "Google Ads" },
  pinterest: { icon: IconBrandPinterest, label: "Pinterest" },
}

const statuses: Record<
  AccountStatus,
  { tone: StatusTone; word: string; text: string; line: string }
> = {
  connected: {
    tone: "success",
    word: "conectado",
    text: "text-status-success-text",
    line: "Conectado",
  },
  expired: {
    tone: "warning",
    word: "acesso expirado",
    text: "text-status-warning-text",
    line: "Acesso expirado",
  },
  broken: {
    tone: "danger",
    word: "conexão com erro",
    text: "text-status-danger-text",
    line: "A conexão parou de funcionar",
  },
}

function accountName(account: ConnectedAccount) {
  const label = account.label ?? platforms[account.platform].label
  return account.handle ? `${label} ${account.handle}` : label
}

type AccountButtonProps = {
  account: ConnectedAccount
  /** Quem trabalha com a conta, com artigo: "a Mídia paga". */
  agentName?: string
  onReconnect?: (account: ConnectedAccount) => void
}

/* O Reconectar sai quando a conta volta: o foco que caiu com ele passa ao popover, que segue aberto. */
function useFocusOnHeal(healthy: boolean) {
  const popup = React.useRef<HTMLDivElement>(null)
  const was = React.useRef(healthy)
  React.useLayoutEffect(() => {
    const healed = healthy && !was.current
    was.current = healthy
    if (healed && document.activeElement === document.body)
      popup.current?.focus()
  }, [healthy])
  return popup
}

/* O ponto só aparece quando a conta precisa de algo; o nome do botão diz o estado. */
function AccountButton({
  account,
  agentName = "o agente",
  onReconnect,
}: AccountButtonProps) {
  const { icon, label } = platforms[account.platform]
  const status = statuses[account.status]
  const healthy = account.status === "connected"
  const popup = useFocusOnHeal(healthy)
  const line =
    account.since && !healthy
      ? `${status.line} em ${formatDay(account.since)}`
      : status.line
  const note =
    account.note ??
    (healthy
      ? undefined
      : `Sem ele, ${agentName} não lê nem publica no ${account.label ?? label}.`)
  return (
    <Popover>
      <span className="relative inline-flex">
        <PopoverTrigger
          render={
            <IconAction
              size="xs"
              icon={icon}
              label={`${accountName(account)}, ${status.word}`}
              data-status={account.status}
              iconClassName="size-3.5"
              className="aria-expanded:bg-state-active aria-expanded:text-foreground"
            />
          }
        />
        {!healthy && (
          <StatusDot
            tone={status.tone}
            className="pointer-events-none absolute right-[3px] bottom-[3px] size-[5px] ring-[1.5px] ring-background"
          />
        )}
      </span>
      <PopoverContent
        ref={popup}
        side="top"
        align="start"
        className="w-64 items-start gap-1.5 border-0 p-3 text-[0.8125rem] font-medium shadow-popover"
      >
        <PopoverTitle className="flex items-center gap-1.5 leading-5 font-semibold">
          <IconBox icon={icon} tone="foreground" />
          {account.handle && (
            <span className="sr-only">{account.label ?? label} </span>
          )}
          {account.handle ?? account.label ?? label}
        </PopoverTitle>
        <p className={cn("flex items-center gap-1.5 text-xs", status.text)}>
          <StatusDot tone={status.tone} className="size-1.5" />
          {line}
        </p>
        {note && (
          <PopoverDescription className="text-xs leading-4 font-normal">
            {note}
          </PopoverDescription>
        )}
        {!healthy && onReconnect && (
          <Button
            variant="raised"
            size="compact"
            className="mt-1"
            onClick={() => onReconnect(account)}
          >
            <IconRefresh aria-hidden="true" stroke={1.75} />
            Reconectar
          </Button>
        )}
      </PopoverContent>
    </Popover>
  )
}

export type { AccountPlatform, AccountStatus, ConnectedAccount }
export { AccountButton }
