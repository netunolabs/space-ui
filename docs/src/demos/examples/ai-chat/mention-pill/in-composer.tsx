import { type KeyboardEvent, useEffect, useRef, useState } from "react"

import {
  type MentionKind,
  MentionPill,
} from "@/components/ui/ai-chat/mention-pill"

type Mention = { id: string; kind: MentionKind; label: string }

const attached: Mention[] = [
  { id: "black-friday", kind: "campaign", label: "Black Friday 2026" },
  { id: "tabela", kind: "file", label: "tabela-de-precos.pdf" },
  { id: "analista", kind: "agent", label: "Analista de dados" },
]

export default function MentionPillInComposer() {
  const [mentions, setMentions] = useState(attached)
  const [selected, setSelected] = useState<string | null>(null)
  const [draft, setDraft] = useState("")
  const box = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (selected)
      box.current?.querySelector<HTMLElement>("[data-selected]")?.focus()
  }, [selected])

  const remove = (id: string) => {
    setMentions((current) => current.filter((mention) => mention.id !== id))
    setSelected(null)
    field.current?.focus()
  }

  const selectLast = (event: KeyboardEvent<HTMLInputElement>) => {
    const last = mentions.at(-1)
    if (event.key !== "Backspace" || draft !== "" || !last) return
    event.preventDefault()
    setSelected(last.id)
  }

  return (
    <div
      ref={box}
      className="flex w-full max-w-lg flex-wrap items-center gap-1.5 rounded-xl border border-input bg-background px-3 py-2.5 focus-within:border-ring"
    >
      {mentions.map((mention) => (
        <MentionPill
          key={mention.id}
          kind={mention.kind}
          label={mention.label}
          selected={selected === mention.id}
          onClick={() => setSelected(mention.id)}
          onBlur={() => setSelected(null)}
          onRemove={() => remove(mention.id)}
        />
      ))}
      <input
        ref={field}
        aria-label="Mensagem para o Analista de dados"
        placeholder="Escreva o pedido…"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={selectLast}
        className="min-w-40 flex-1 bg-transparent text-sm outline-none placeholder:text-faint-foreground"
      />
    </div>
  )
}
