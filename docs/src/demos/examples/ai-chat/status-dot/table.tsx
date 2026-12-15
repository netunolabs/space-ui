import { StatusDot, type StatusTone } from "@/components/ui/ai-chat/status-dot"

const campaigns: { name: string; tone: StatusTone; status: string }[] = [
  { name: "Kit Natal, alcance amplo", tone: "success", status: "Ativa" },
  { name: "Kit Natal, remarketing", tone: "info", status: "Em análise" },
  { name: "Black Friday", tone: "neutral", status: "Encerrada" },
  { name: "Sérum novo, teste A/B", tone: "danger", status: "Reprovada" },
]

export default function StatusDotTable() {
  return (
    <table className="w-full max-w-md text-left text-sm">
      <thead className="text-xs text-muted-foreground">
        <tr>
          <th className="py-1.5 font-normal">Campanha</th>
          <th className="py-1.5 font-normal">Situação</th>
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
