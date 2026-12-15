import { StatusDot } from "@/components/ui/ai-chat/status-dot"

export default function StatusDotDemo() {
  return (
    <ul className="grid w-full max-w-sm gap-2.5 text-sm">
      <li className="flex items-center gap-2">
        <StatusDot tone="warning" halo />
        <span className="font-medium">Aguardando sua aprovação</span>
        <span className="truncate text-muted-foreground">
          Orçamento do Kit Natal
        </span>
      </li>
      <li className="flex items-center gap-2">
        <StatusDot tone="info" pulse />
        Mídia paga está lendo as campanhas
      </li>
      <li className="flex items-center gap-2">
        <StatusDot tone="success" />
        Instagram da @lumicosmeticos conectado
      </li>
      <li className="flex items-center gap-2">
        <StatusDot tone="danger" />O Reels do Kit Natal não foi publicado
      </li>
    </ul>
  )
}
