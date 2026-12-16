import { StatusDot } from "@/components/ui/ai-chat/status-dot"

export default function StatusDotDemo() {
  return (
    <ul className="grid w-full max-w-sm gap-2.5 text-sm">
      <li className="flex items-center gap-2">
        <StatusDot tone="warning" halo />
        <span className="font-medium">Waiting for your approval</span>
        <span className="truncate text-muted-foreground">
          Holiday Kit budget
        </span>
      </li>
      <li className="flex items-center gap-2">
        <StatusDot tone="info" pulse />
        Paid media is reading the campaigns
      </li>
      <li className="flex items-center gap-2">
        <StatusDot tone="success" />
        Instagram of @lumicosmetics connected
      </li>
      <li className="flex items-center gap-2">
        <StatusDot tone="danger" />
        The Holiday Kit Reel wasn't published
      </li>
    </ul>
  )
}
