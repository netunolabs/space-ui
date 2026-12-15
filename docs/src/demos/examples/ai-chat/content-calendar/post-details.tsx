import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  type CalendarMove,
  type CalendarPost,
  ContentCalendar,
} from "@/components/ui/ai-chat/content-calendar"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { Button } from "@/components/ui/button"

const designer = { name: "Designer", hue: "aurora" as const }

const secondWeek: CalendarPost[] = [
  {
    id: "antes-depois",
    date: "2026-12-08",
    time: "18:00",
    platform: "instagram",
    title: "Carrossel Antes e depois",
    image: {
      src: "/scenery/pink-terraces.jpg",
      alt: "Terraços rosados de pedra descendo até um lago, sob um céu nublado",
    },
    caption:
      "Quatro fotos de clientes depois de 30 dias de sérum, com a legenda “Sua pele em dezembro”.",
    agent: designer,
  },
  {
    id: "pergunta",
    date: "2026-12-09",
    time: "12:00",
    platform: "facebook",
    title: "Pergunta da semana",
    agent: designer,
  },
  {
    id: "making-of",
    date: "2026-12-11",
    time: "17:30",
    platform: "youtube",
    title: "Making of da campanha",
    caption: "Os bastidores da sessão de fotos do Kit Natal, em 3 minutos.",
    agent: designer,
  },
]

export default function ContentCalendarPostDetails() {
  const [posts, setPosts] = useState(secondWeek)
  const [openId, setOpenId] = useState<string | null>(null)
  const [request, setRequest] = useState("")

  const moveTo = (id: string, slot: CalendarMove) =>
    setPosts((week) =>
      week.map((entry) => (entry.id === id ? { ...entry, ...slot } : entry)),
    )

  return (
    <div className="flex w-full max-w-3xl flex-col items-start gap-3">
      <AgentMessage agentName="Designer" className="w-full">
        <p>
          O carrossel de terça depende das fotos das clientes. Vale abrir antes
          de aprovar a semana.
        </p>
      </AgentMessage>
      <Button
        size="compact"
        variant="outline"
        onClick={() => setOpenId("antes-depois")}
      >
        Abrir o carrossel
      </Button>
      <ContentCalendar
        className="w-full"
        posts={posts}
        weekStart="2026-12-07"
        openPostId={openId}
        onOpenPostChange={setOpenId}
        onMove={(post, slot) => moveTo(post.id, slot)}
        onPreview={(post) => setRequest(`Mostre a prévia de ${post.title}`)}
        onReschedule={(post) => setRequest(`Mude o horário de ${post.title}`)}
        onRemove={(post) =>
          setPosts((list) => list.filter((item) => item.id !== post.id))
        }
      />
      {request && <UserMessage text={request} />}
    </div>
  )
}
