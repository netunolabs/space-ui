import { IconBookmark, IconCalendarTime } from "@tabler/icons-react"
import { useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  SendButton,
  type SendOption,
} from "@/components/ui/ai-chat/send-button"

type Kept = { id: number; text: string; scheduled: boolean }

export default function SendButtonSendLater() {
  const [draft, setDraft] = useState(
    "Lembra o time de revisar as artes do Ano Novo",
  )
  const [kept, setKept] = useState<Kept[]>([])

  const keep = (option: SendOption) => {
    if (option === "now") return
    const scheduled = option === "later"
    setKept((list) => [
      ...list,
      { id: list.length, text: draft.trim(), scheduled },
    ])
    setDraft("")
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Composer
        label="Mensagem para Planejamento"
        shortcut={null}
        placeholder="Peça algo ao Planejamento"
        value={draft}
        onValueChange={setDraft}
        onSubmit={() => setDraft("")}
        end={
          <SendButton
            hasDraft={draft.trim() !== ""}
            onSend={() => setDraft("")}
            onOption={keep}
          />
        }
      />
      <ul className="flex flex-col gap-1.5 text-[13px] text-muted-foreground">
        {kept.map((item) => (
          <li key={item.id} className="flex items-center gap-1.5">
            {item.scheduled ? (
              <IconCalendarTime aria-hidden="true" className="size-3.5" />
            ) : (
              <IconBookmark aria-hidden="true" className="size-3.5" />
            )}
            {item.scheduled ? "Amanhã às 9h" : "Rascunho"}: {item.text}
          </li>
        ))}
      </ul>
    </div>
  )
}
