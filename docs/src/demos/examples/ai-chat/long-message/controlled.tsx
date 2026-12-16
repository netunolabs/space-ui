import { useState } from "react"

import { LongMessage } from "@/components/ui/ai-chat/long-message"
import { Button } from "@/components/ui/button"

const pasted = [
  {
    id: "meeting",
    text: `Notes from the meeting with Marina (Monday, 9:00)
Approved: gift carousel on Wednesday and wrapping Reel on Friday.
Replace photo 3 of the carousel, the background came out too dark.
The free shipping ads stop on the 20th, at midnight.
After the 20th, only pickup at the Rua XV store.
She wants to see the stories copy before scheduling.
Next conversation: Thursday, 14:00, to look at the week's numbers.`,
  },
  {
    id: "supplier",
    text: `Email from the print shop about the boxes
The 800 red boxes leave the print shop on Tuesday.
The gold ribbon is late and only arrives on Thursday.
They suggest sending the boxes without ribbon and the ribbon later, separately.
Shipping for two deliveries costs $180 more.
The other option is to wait and get everything together on Friday.
They need an answer by tomorrow, 12:00.
Contact: Rogerio, on the print shop's WhatsApp.`,
  },
]

export default function LongMessageControlled() {
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const allOpen = pasted.every((item) => open[item.id])

  const setAll = (expanded: boolean) =>
    setOpen(Object.fromEntries(pasted.map((item) => [item.id, expanded])))

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Button
        size="compact"
        variant="outline"
        className="self-start"
        onClick={() => setAll(!allOpen)}
      >
        {allOpen ? "Collapse all" : "Open all"}
      </Button>
      {pasted.map((item) => (
        <LongMessage
          key={item.id}
          side="end"
          lines={4}
          expanded={open[item.id] ?? false}
          onExpandedChange={(expanded) =>
            setOpen((current) => ({ ...current, [item.id]: expanded }))
          }
          bodyClassName="ml-auto max-w-[80%] rounded-xl border bg-surface-recessed px-3.5 py-2.5 text-sm leading-[22px] whitespace-pre-line"
        >
          {item.text}
        </LongMessage>
      ))}
    </div>
  )
}
