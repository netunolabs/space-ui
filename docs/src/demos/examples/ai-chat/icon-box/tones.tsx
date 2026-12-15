import {
  type Icon,
  IconAlertTriangle,
  IconCircleCheck,
  IconFileAnalytics,
  IconHandStop,
  IconMessageCircle,
  IconPlayerSkipForward,
} from "@tabler/icons-react"

import { IconBox, type IconBoxTone } from "@/components/ui/ai-chat/icon-box"

const log: { icon: Icon; tone: IconBoxTone; text: string }[] = [
  {
    icon: IconFileAnalytics,
    tone: "foreground",
    text: "Relatório de novembro da @lumicosmeticos",
  },
  {
    icon: IconMessageCircle,
    tone: "default",
    text: "Leu 24 comentários novos",
  },
  {
    icon: IconPlayerSkipForward,
    tone: "faint",
    text: "Pulou o Story de bastidores, que já saiu ontem",
  },
  {
    icon: IconCircleCheck,
    tone: "success",
    text: "Publicou o carrossel do Kit Natal",
  },
  {
    icon: IconHandStop,
    tone: "warning",
    text: "Precisa da sua aprovação para gastar R$ 800",
  },
  {
    icon: IconAlertTriangle,
    tone: "danger",
    text: "Não publicou o Reels: o vídeo passa de 90 s",
  },
]

export default function IconBoxTones() {
  return (
    <ul className="grid w-full max-w-md gap-2 text-sm text-muted-foreground">
      {log.map((entry) => (
        <li key={entry.text} className="flex items-center gap-2">
          <IconBox icon={entry.icon} tone={entry.tone} />
          {entry.text}
        </li>
      ))}
    </ul>
  )
}
