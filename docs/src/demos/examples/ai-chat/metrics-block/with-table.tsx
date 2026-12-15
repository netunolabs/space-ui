import {
  type MetricStat,
  MetricsBlock,
  type MetricsTableProps,
} from "@/components/ui/ai-chat/metrics-block"

const totals: MetricStat[] = [
  {
    label: "Gasto",
    value: 4615,
    previous: 4280,
    kind: "currency",
    definition: "Gasto: quanto as campanhas usaram da verba.",
  },
  {
    label: "Conversões",
    value: 187,
    previous: 151,
    better: "up",
    exact: "187 compras no site",
  },
  {
    label: "CPA",
    value: 24.68,
    previous: 28.34,
    kind: "currency-cents",
    better: "down",
    definition: "CPA: custo por aquisição.",
  },
]

const campaigns: MetricsTableProps = {
  caption: "Campanhas do Google Ads, últimos 7 dias",
  columns: [
    { id: "name", label: "Campanha" },
    { id: "spend", label: "Gasto", kind: "currency" },
    { id: "clicks", label: "Cliques", kind: "integer" },
    { id: "cpa", label: "CPA", kind: "currency-cents" },
  ],
  rows: [
    {
      id: "brand",
      cells: { name: "Pesquisa · marca", spend: 820, clicks: 3104, cpa: 9.11 },
    },
    {
      id: "gifts",
      cells: {
        name: "Pesquisa · presentes",
        spend: 1790,
        clicks: 5212,
        cpa: 27.54,
      },
    },
    {
      id: "shopping",
      cells: { name: "Shopping · kits", spend: 1655, clicks: 4387, cpa: 31.83 },
    },
    {
      id: "video",
      cells: { name: "YouTube · unboxing", spend: 350, clicks: 912 },
    },
  ],
  defaultSort: { column: "spend", direction: "descending" },
}

export default function MetricsBlockWithTable() {
  return (
    <MetricsBlock
      className="w-full max-w-2xl"
      title="Google Ads · Lumi"
      platforms={["google"]}
      stats={totals}
      table={campaigns}
      updatedAt="2026-12-14T08:30:00-03:00"
      now="2026-12-14T09:10:00-03:00"
      link={{ label: "Abrir no Google Ads", href: "https://ads.google.com/" }}
    />
  )
}
