import {
  formatCompact,
  formatCurrency,
  formatDateRange,
} from "@/components/ui/ai-chat/chat-format"
import { ChatTime } from "@/components/ui/ai-chat/chat-time"
import {
  PlatformQuery,
  PlatformQueryTable,
} from "@/components/ui/ai-chat/platform-query"

const updatedAt = "2026-12-10T14:32:00-03:00"

const adSets = [
  { name: "Mulheres 25 a 44, SP", reach: 48_200, cpa: 12.4, spend: 1234.56 },
  { name: "Interesse em skincare", reach: 31_700, cpa: 14.85, spend: 987.3 },
  { name: "Lookalike de clientes", reach: 22_100, cpa: 16.2, spend: 845 },
  { name: "Remarketing 30 dias", reach: 9_800, cpa: 7.35, spend: 412.9 },
]

const response = JSON.stringify(
  {
    campanha: "Natal 2026",
    periodo: { inicio: "2026-12-03", fim: "2026-12-09" },
    campos: ["reach", "cost_per_action", "spend"],
    linhas: adSets.length,
  },
  null,
  2,
)

export default function PlatformQueryDemo() {
  return (
    <PlatformQuery
      className="w-full max-w-xl"
      platform="meta"
      verb={{
        running: "Consultando métricas no Meta Ads",
        done: "Consultou métricas no Meta Ads",
        failed: "Consultar métricas no Meta Ads",
      }}
      object="Campanha Natal 2026"
      duration={3}
      defaultOpen
      params={[
        { label: "Conta", value: "Lumi Cosméticos" },
        {
          label: "Período",
          value: formatDateRange("2026-12-03", "2026-12-09", {
            now: updatedAt,
          }),
        },
        { label: "Campos", value: "alcance, CPA e gasto" },
      ]}
      result={
        <PlatformQueryTable
          label="Tabela: conjuntos da Campanha Natal 2026"
          columns={[
            { key: "name", label: "Conjunto" },
            { key: "reach", label: "Alcance", align: "end" },
            { key: "cpa", label: "CPA", align: "end" },
            { key: "spend", label: "Gasto", align: "end" },
          ]}
          rows={adSets.map((set) => ({
            id: set.name,
            name: set.name,
            reach: formatCompact(set.reach),
            cpa: formatCurrency(set.cpa),
            spend: formatCurrency(set.spend),
          }))}
        />
      }
      raw={response}
      note={
        <>
          Atualizado às <ChatTime date={updatedAt} className="text-inherit" />
        </>
      }
      resultLabel="Resultado da consulta ao Meta Ads"
    />
  )
}
