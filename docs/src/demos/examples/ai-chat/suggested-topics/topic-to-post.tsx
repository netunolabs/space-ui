import {
  IconBrandInstagram,
  IconPlane,
  IconTrendingUp,
} from "@tabler/icons-react"
import { useState } from "react"

import {
  type ContentIdea,
  ContentIdeas,
} from "@/components/ui/ai-chat/content-ideas"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const newYearIdeas: ContentIdea[] = [
  {
    id: "minis",
    title: "Nécessaire de viagem para o Réveillon",
    reason:
      "Quem viaja na virada procura tamanhos de viagem, e os minis da Lumi saíram em novembro.",
    evidence: [
      { icon: IconTrendingUp, label: "“kit viagem skincare” +210%" },
      { icon: IconPlane, label: "pico de buscas por passagens" },
    ],
    fit: "high",
  },
  {
    id: "brilho",
    title: "Pele com brilho para a virada",
    reason: "Maquiagem de Réveillon puxa a busca por iluminador e hidratação.",
    evidence: [
      { icon: IconBrandInstagram, label: "3 posts de brilho com 2x a média" },
    ],
    fit: "medium",
  },
]

const drafts: Record<string, { title: string; caption: string }> = {
  minis: {
    title: "Reels Minis na mala",
    caption:
      "Sérum, hidratante e protetor em 30 ml cabem na nécessaire e passam no raio X. Boa viagem e feliz 2027!",
  },
  brilho: {
    title: "Carrossel Brilho de Réveillon",
    caption:
      "Três passos para a pele brilhar na foto da meia-noite, sem parecer oleosa.",
  },
}

const writePost = () =>
  new Promise<void>((resolve) => window.setTimeout(resolve, 1500))

export default function SuggestedTopicsTopicToPost() {
  const [ideas, setIdeas] = useState(newYearIdeas)
  const [preview, setPreview] = useState(drafts.minis)
  const [open, setOpen] = useState(false)

  const createPost = async (idea: ContentIdea) => {
    await writePost()
    const post = {
      title: drafts[idea.id].title,
      scheduledAt: "2026-12-29T12:30:00-03:00",
    }
    setIdeas((list) =>
      list.map((item) => (item.id === idea.id ? { ...item, post } : item)),
    )
  }

  const openPost = (idea: ContentIdea) => {
    setPreview(drafts[idea.id])
    setOpen(true)
  }

  return (
    <>
      <ContentIdeas
        className="w-full max-w-2xl"
        ideas={ideas}
        onCreatePost={(idea) => void createPost(idea)}
        onOpenPost={openPost}
      />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{preview.title}</DialogTitle>
            <DialogDescription>{preview.caption}</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  )
}
