import { IconChartBar } from "@tabler/icons-react"
import { useId, useState } from "react"

import {
  ChatCard,
  ChatCardActions,
  ChatCardBody,
  ChatCardFooter,
  ChatCardHeader,
  ChatCardMeta,
  ChatCardTitle,
} from "@/components/ui/ai-chat/chat-card"
import {
  formatCompact,
  formatCurrency,
  formatDateRange,
  formatPercent,
} from "@/components/ui/ai-chat/chat-format"
import { ChatTime } from "@/components/ui/ai-chat/chat-time"
import { CopyAction } from "@/components/ui/ai-chat/icon-action"
import { Button } from "@/components/ui/button"

const updatedAt = new Date("2026-12-10T14:32:00-03:00")
const week = formatDateRange("2026-12-03", "2026-12-09", { now: updatedAt })

const totals = [
  { label: "Alcance", value: formatCompact(48_200) },
  { label: "Gasto", value: formatCurrency(1234.56) },
  { label: "CTR", value: formatPercent(2.4) },
]

const ads = [
  { name: "Carrossel Kit Natal", reach: 26_100, ctr: 3.1 },
  { name: "Reels de bastidores", reach: 14_800, ctr: 2.2 },
  { name: "Story com cupom", reach: 7_300, ctr: 1.4 },
]

const summary = `Kit Natal, Meta Ads, ${week}: ${totals
  .map((total) => `${total.label} ${total.value}`)
  .join(" · ")}`

const cell = "py-1.5 text-right tabular-nums"

export default function ChatCardDemo() {
  const [byAd, setByAd] = useState(false)
  const tableId = useId()

  return (
    <ChatCard className="w-full max-w-xl">
      <ChatCardHeader icon={IconChartBar}>
        <ChatCardTitle>Desempenho</ChatCardTitle>
        <ChatCardMeta>Meta Ads · {week}</ChatCardMeta>
        <ChatCardActions>
          <CopyAction
            size="xs"
            text={summary}
            label="Copiar números"
            announcement="Números copiados"
          />
        </ChatCardActions>
      </ChatCardHeader>
      <ChatCardBody>
        <dl className="grid grid-cols-3 gap-3">
          {totals.map((total) => (
            <div key={total.label}>
              <dt className="text-xs text-muted-foreground">{total.label}</dt>
              <dd className="text-base font-medium tabular-nums">
                {total.value}
              </dd>
            </div>
          ))}
        </dl>
        <table id={tableId} hidden={!byAd} className="mt-3 w-full text-[13px]">
          <thead className="text-xs text-muted-foreground">
            <tr>
              <th className="py-1 text-left font-normal">Anúncio</th>
              <th className="py-1 text-right font-normal">Alcance</th>
              <th className="py-1 text-right font-normal">CTR</th>
            </tr>
          </thead>
          <tbody>
            {ads.map((ad) => (
              <tr key={ad.name} className="border-t border-border-subtle">
                <td className="py-1.5">{ad.name}</td>
                <td className={cell}>{formatCompact(ad.reach)}</td>
                <td className={cell}>{formatPercent(ad.ctr)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ChatCardBody>
      <ChatCardFooter>
        <span>
          Atualizado às <ChatTime date={updatedAt} className="text-inherit" />
        </span>
        <ChatCardActions>
          <Button
            size="xs"
            variant="ghost"
            aria-expanded={byAd}
            aria-controls={tableId}
            onClick={() => setByAd((open) => !open)}
          >
            {byAd ? "Ocultar anúncios" : "Ver por anúncio"}
          </Button>
        </ChatCardActions>
      </ChatCardFooter>
    </ChatCard>
  )
}
