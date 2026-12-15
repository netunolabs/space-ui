import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import {
  formatCurrency,
  formatNumber,
} from "@/components/ui/ai-chat/chat-format"
import {
  FilePreview,
  FilePreviewTable,
} from "@/components/ui/ai-chat/file-preview"

const campaigns: { name: string; spend: number; conversions: number }[] = [
  { name: "Natal 2026 · Remarketing", spend: 2310, conversions: 142 },
  { name: "Natal 2026 · Lookalike", spend: 3480, conversions: 131 },
  { name: "Natal 2026 · Interesses", spend: 2630.37, conversions: 87 },
  { name: "Black Friday · Remarketing", spend: 4120.5, conversions: 268 },
  { name: "Black Friday · Lookalike", spend: 5890, conversions: 301 },
  { name: "Black Friday · Vídeo", spend: 1980.4, conversions: 64 },
  { name: "Sempre ativa · Marca", spend: 1240, conversions: 22 },
  { name: "Sempre ativa · Catálogo", spend: 3365.8, conversions: 198 },
  { name: "Lançamento sérum", spend: 2750, conversions: 117 },
  { name: "Dia do Cliente", spend: 890.1, conversions: 41 },
]

const columns = [
  { label: "Campanha" },
  { label: "Gasto", numeric: true },
  { label: "Conversões", numeric: true },
]

const rows = campaigns.map((row) => [
  row.name,
  formatCurrency(row.spend),
  formatNumber(row.conversions),
])

const csv = [
  "Campanha;Gasto;Conversões",
  ...campaigns.map(
    (row) =>
      `${row.name};${String(row.spend).replace(".", ",")};${row.conversions}`,
  ),
].join("\n")

export default function FilePreviewDemo() {
  return (
    <div className="h-[340px] w-full max-w-md overflow-hidden rounded-xl border">
      <FilePreview
        name="relatorio-novembro.xlsx"
        copyText={csv}
        note={
          <>
            Mostrando {campaigns.length} de {formatNumber(1482)} linhas · gerado
            pela
            <AgentAvatar hue="marte" size={14} />
            Exportação de dados
          </>
        }
      >
        <FilePreviewTable columns={columns} rows={rows} />
      </FilePreview>
    </div>
  )
}
