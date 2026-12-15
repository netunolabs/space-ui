import { IconArrowUp } from "@tabler/icons-react"
import { type KeyboardEvent, useState } from "react"

import { IconAction } from "@/components/ui/ai-chat/icon-action"
import { Textarea } from "@/components/ui/textarea"

export default function IconActionShortcut() {
  const [draft, setDraft] = useState("")
  const [notes, setNotes] = useState([
    { id: 1, text: "Usar a foto da vitrine no carrossel." },
  ])

  const save = () => {
    const text = draft.trim()
    if (!text) return
    setNotes((current) => [...current, { id: current.length + 1, text }])
    setDraft("")
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return
    event.preventDefault()
    save()
  }

  return (
    <div className="grid w-full max-w-md gap-3 text-sm">
      <ul aria-label="Notas para o agente" className="grid gap-1.5">
        {notes.map((note) => (
          <li key={note.id} className="rounded-lg bg-state-active px-3 py-1.5">
            {note.text}
          </li>
        ))}
      </ul>
      <div className="flex items-end gap-1.5 rounded-xl border border-input p-1.5 focus-within:ring-[3px] focus-within:ring-ring">
        <Textarea
          aria-label="Nova nota"
          placeholder="Uma nota para o agente"
          value={draft}
          onValueChange={setDraft}
          onKeyDown={onKeyDown}
          className="min-h-9 resize-none border-0 shadow-none focus-visible:ring-0 dark:bg-transparent"
        />
        <IconAction
          label="Salvar nota"
          icon={IconArrowUp}
          shortcut="mod+enter"
          align="end"
          onClick={save}
        />
      </div>
    </div>
  )
}
