import { ChatTime } from "@/components/ui/ai-chat/chat-time"

const now = "2026-12-10T15:00:00-03:00"

const history = [
  { title: "Legendas do Kit Natal", at: "2026-12-10T14:59:30-03:00" },
  { title: "Respostas aos comentários", at: "2026-12-10T14:48:00-03:00" },
  { title: "Orçamento de dezembro", at: "2026-12-10T11:20:00-03:00" },
  { title: "Relatório de novembro", at: "2026-12-09T18:40:00-03:00" },
  { title: "Pauta de dezembro", at: "2026-12-07T10:00:00-03:00" },
  { title: "Campanha de Black Friday", at: "2025-11-28T09:00:00-03:00" },
]

export default function ChatTimeRelative() {
  return (
    <ul
      aria-label="Conversas recentes"
      className="grid w-full max-w-sm text-sm"
    >
      {history.map((item) => (
        <li
          key={item.title}
          className="flex h-8 items-center justify-between gap-3 border-b border-border-subtle last:border-0"
        >
          <span className="truncate">{item.title}</span>
          <ChatTime date={item.at} format="relative" now={now} />
        </li>
      ))}
    </ul>
  )
}
