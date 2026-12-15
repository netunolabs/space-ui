import {
  type Icon,
  IconBrandGoogle,
  IconBrandInstagram,
  IconBrandMeta,
  IconBrandPinterest,
  IconBrandTiktok,
  IconClock,
  IconLock,
} from "@tabler/icons-react"
import type { ReactNode } from "react"

import { StatusLabel } from "@/components/ui/ai-chat/status-label"

type Account = { name: string; handle: string; icon: Icon; state: ReactNode }

const accounts: Account[] = [
  {
    name: "Instagram",
    handle: "@lumicosmeticos",
    icon: IconBrandInstagram,
    state: (
      <StatusLabel tone="success" mark="dot">
        Conectada
      </StatusLabel>
    ),
  },
  {
    name: "Meta Ads",
    handle: "Lumi Cosméticos · conta 4021",
    icon: IconBrandMeta,
    state: (
      <StatusLabel tone="warning" mark={IconClock}>
        Expira em 3 dias
      </StatusLabel>
    ),
  },
  {
    name: "TikTok",
    handle: "@lumi.oficial",
    icon: IconBrandTiktok,
    state: (
      <StatusLabel tone="danger" mark={IconLock}>
        Sem permissão para publicar
      </StatusLabel>
    ),
  },
  {
    name: "Google Ads",
    handle: "Lumi · Pesquisa",
    icon: IconBrandGoogle,
    state: (
      <StatusLabel tone="info" mark="pulse">
        Importando 90 dias
      </StatusLabel>
    ),
  },
  {
    name: "Pinterest",
    handle: "Nenhuma conta",
    icon: IconBrandPinterest,
    state: <StatusLabel mark={null}>Não conectada</StatusLabel>,
  },
]

export default function StatusPillCustomStates() {
  return (
    <ul className="grid w-full max-w-md divide-y divide-border-subtle rounded-xl bg-background px-3 ring-1 ring-border">
      {accounts.map(({ name, handle, icon: Brand, state }) => (
        <li key={name} className="flex items-center gap-3 py-2.5">
          <Brand
            aria-hidden="true"
            stroke={1.75}
            className="size-5 shrink-0 text-icon"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{name}</p>
            <p className="truncate text-xs text-muted-foreground">{handle}</p>
          </div>
          {state}
        </li>
      ))}
    </ul>
  )
}
