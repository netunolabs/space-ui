import { cn } from "cn"

import { StatusDot, type StatusTone } from "@/components/ui/ai-chat/status-dot"

type Tone = Exclude<StatusTone, "neutral">

const badge: Record<Tone, string> = {
  info: "bg-status-info/12 text-status-info-text",
  success: "bg-status-success/12 text-status-success-text",
  warning: "bg-status-warning/12 text-status-warning-text",
  danger: "bg-status-danger/12 text-status-danger-text",
}

const campaigns: { name: string; tone: Tone; status: string }[] = [
  { name: "Holiday 2026", tone: "success", status: "No ar" },
  {
    name: "Cart remarketing",
    tone: "warning",
    status: "Budget running out",
  },
  { name: "Gift Kit", tone: "info", status: "In review at Meta" },
  { name: "Summer sale", tone: "danger", status: "Card declined" },
]

export default function ChatTokensStatusTones() {
  return (
    <ul className="grid w-full max-w-md divide-y divide-border-subtle text-sm">
      {campaigns.map((campaign) => (
        <li
          key={campaign.name}
          className="flex items-center justify-between gap-3 py-2"
        >
          <span className="truncate font-medium">{campaign.name}</span>
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-md px-1.5 py-0.5 text-xs font-medium",
              badge[campaign.tone],
            )}
          >
            <StatusDot tone={campaign.tone} />
            {campaign.status}
          </span>
        </li>
      ))}
    </ul>
  )
}
