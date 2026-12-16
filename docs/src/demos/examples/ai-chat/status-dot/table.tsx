import { StatusDot, type StatusTone } from "@/components/ui/ai-chat/status-dot"

const campaigns: { name: string; tone: StatusTone; status: string }[] = [
  { name: "Holiday Kit, broad reach", tone: "success", status: "Active" },
  { name: "Holiday Kit, remarketing", tone: "info", status: "In review" },
  { name: "Black Friday", tone: "neutral", status: "Ended" },
  { name: "New serum, A/B test", tone: "danger", status: "Rejected" },
]

export default function StatusDotTable() {
  return (
    <table className="w-full max-w-md text-left text-sm">
      <thead className="text-xs text-muted-foreground">
        <tr>
          <th className="py-1.5 font-normal">Campaign</th>
          <th className="py-1.5 font-normal">Status</th>
        </tr>
      </thead>
      <tbody>
        {campaigns.map((campaign) => (
          <tr key={campaign.name} className="border-t border-border-subtle">
            <td className="py-2 pr-4">{campaign.name}</td>
            <td className="py-2">
              <span className="inline-flex items-center gap-1.5">
                <StatusDot tone={campaign.tone} />
                {campaign.status}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
