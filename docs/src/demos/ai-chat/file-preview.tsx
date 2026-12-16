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
  { name: "Holiday 2026 · Remarketing", spend: 2310, conversions: 142 },
  { name: "Holiday 2026 · Lookalike", spend: 3480, conversions: 131 },
  { name: "Holiday 2026 · Interests", spend: 2630.37, conversions: 87 },
  { name: "Black Friday · Remarketing", spend: 4120.5, conversions: 268 },
  { name: "Black Friday · Lookalike", spend: 5890, conversions: 301 },
  { name: "Black Friday · Video", spend: 1980.4, conversions: 64 },
  { name: "Always on · Brand", spend: 1240, conversions: 22 },
  { name: "Always on · Catalog", spend: 3365.8, conversions: 198 },
  { name: "Serum launch", spend: 2750, conversions: 117 },
  { name: "Customer Day", spend: 890.1, conversions: 41 },
]

const columns = [
  { label: "Campaign" },
  { label: "Spend", numeric: true },
  { label: "Conversions", numeric: true },
]

const rows = campaigns.map((row) => [
  row.name,
  formatCurrency(row.spend),
  formatNumber(row.conversions),
])

const csv = [
  "Campaign,Spend,Conversions",
  ...campaigns.map((row) => `${row.name},${row.spend},${row.conversions}`),
].join("\n")

export default function FilePreviewDemo() {
  return (
    <div className="h-[340px] w-full max-w-md overflow-hidden rounded-xl border">
      <FilePreview
        name="november-report.xlsx"
        copyText={csv}
        note={
          <>
            Showing {campaigns.length} of {formatNumber(1482)} rows · generated
            by
            <AgentAvatar hue="mars" size={14} />
            Data export
          </>
        }
      >
        <FilePreviewTable columns={columns} rows={rows} />
      </FilePreview>
    </div>
  )
}
