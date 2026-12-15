import { useEffect, useRef, useState } from "react"

import {
  formatCompact,
  formatCurrency,
  formatDay,
  formatPercent,
} from "@/components/ui/ai-chat/chat-format"
import {
  type PublishStatus,
  StatusLabel,
} from "@/components/ui/ai-chat/status-label"
import { Button } from "@/components/ui/button"

type Post = {
  id: string
  title: string
  meta: string
  image: string
  status: PublishStatus
  scheduledAt?: string
}

const initialPosts: Post[] = [
  {
    id: "carousel",
    title: "Carrossel do Kit Natal",
    meta: `Instagram · 5 imagens · ${formatDay("2026-12-10")}`,
    image: "kanab-canyon",
    status: "needs-you",
    scheduledAt: "2026-12-10T19:00:00-03:00",
  },
  {
    id: "reels",
    title: "Reels Kit Natal, 15 s",
    meta: "Instagram · vídeo vertical",
    image: "calm-sea",
    status: "scheduled",
    scheduledAt: "2026-12-11T18:00:00-03:00",
  },
  {
    id: "warm-audience",
    title: "Anúncio Kit Natal, público quente",
    meta: `Meta Ads · ${formatCurrency(800)}/dia · CTR ${formatPercent(2.4)}`,
    image: "white-terraces",
    status: "live",
  },
  {
    id: "packaging",
    title: "Bastidores da embalagem",
    meta: `Instagram · ${formatDay("2026-12-09")} · ${formatCompact(48_200)} de alcance`,
    image: "twilight",
    status: "published",
  },
  {
    id: "countdown",
    title: "Story contagem regressiva",
    meta: `Instagram · ${formatDay("2026-12-12")}`,
    image: "sierra-nevada",
    status: "draft",
  },
  {
    id: "black-friday",
    title: "Anúncio Black Friday",
    meta: `Meta Ads · ${formatCurrency(1234.56)} gastos`,
    image: "pink-terraces",
    status: "paused",
  },
  {
    id: "testimonial",
    title: "Story com depoimento",
    meta: "Instagram · imagem acima de 30 MB",
    image: "zoroaster-peak",
    status: "failed",
  },
  {
    id: "replies",
    title: "Respostas para 32 comentários",
    meta: "Instagram · esperando a conexão voltar",
    image: "natural-arch",
    status: "queued",
  },
]

const nextStep: Partial<
  Record<PublishStatus, { label: string; status: PublishStatus }>
> = {
  "needs-you": { label: "Aprovar", status: "scheduled" },
  live: { label: "Pausar", status: "paused" },
  paused: { label: "Retomar", status: "live" },
  failed: { label: "Tentar de novo", status: "queued" },
}

export default function StatusPillDemo() {
  const [posts, setPosts] = useState(initialPosts)
  const rowToFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    rowToFocus.current?.focus()
    rowToFocus.current = null
  }, [posts])

  // Sem próximo passo, o botão sai do DOM: o foco vai para a linha, que já mostra o estado novo.
  const move = (row: HTMLElement | null, id: string, status: PublishStatus) => {
    if (!nextStep[status]) rowToFocus.current = row
    setPosts((all) =>
      all.map((post) => (post.id === id ? { ...post, status } : post)),
    )
  }

  return (
    <ul className="grid w-full max-w-xl grid-cols-1 rounded-xl bg-background p-2 ring-1 ring-border">
      {posts.map((post) => {
        const step = nextStep[post.status]
        return (
          <li
            key={post.id}
            tabIndex={-1}
            className="flex min-h-14 items-center gap-3 rounded-lg p-2 outline-none not-first:shadow-[0_-1px_0_var(--border-subtle)]"
          >
            <img
              src={`/scenery/${post.image}.jpg`}
              alt=""
              className="size-10 shrink-0 rounded-lg object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{post.title}</p>
              <p className="truncate text-xs text-muted-foreground">
                {post.meta}
              </p>
            </div>
            {step && (
              <Button
                variant="quiet"
                size="xs"
                aria-label={`${step.label}: ${post.title}`}
                onClick={(event) =>
                  move(event.currentTarget.closest("li"), post.id, step.status)
                }
              >
                {step.label}
              </Button>
            )}
            <StatusLabel
              status={post.status}
              at={post.status === "scheduled" ? post.scheduledAt : undefined}
            />
          </li>
        )
      })}
    </ul>
  )
}
