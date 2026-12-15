import { IconChevronUp, IconPin } from "@tabler/icons-react"
import { useId, useState } from "react"

import { IconAction } from "@/components/ui/ai-chat/icon-action"

export default function IconActionShortTooltip() {
  const [pinned, setPinned] = useState(false)
  const [open, setOpen] = useState(true)
  const bodyId = useId()

  return (
    <section
      aria-label="Post agendado"
      className="w-full max-w-md rounded-xl border border-border text-sm"
    >
      <header className="flex items-center gap-1 py-1.5 pr-1.5 pl-3">
        <h4 className="min-w-0 flex-1 truncate font-medium">
          Carrossel do Kit Natal
        </h4>
        <IconAction
          label="Fixar o post no topo da conversa"
          tooltip="Fixar"
          icon={IconPin}
          pressed={pinned}
          onPressedChange={setPinned}
          pressedStyle="icon"
          iconClassName={pinned ? "fill-current" : undefined}
        />
        <IconAction
          label="Detalhes do post"
          tooltip="Detalhes"
          icon={IconChevronUp}
          align="end"
          aria-expanded={open}
          aria-controls={bodyId}
          iconClassName={open ? undefined : "rotate-180"}
          onClick={() => setOpen((current) => !current)}
        />
      </header>
      <div
        id={bodyId}
        hidden={!open}
        className="border-t border-border-subtle px-3 py-2.5 text-muted-foreground"
      >
        Sai na sexta às 18h no Instagram da @lumicosmeticos, com 5 imagens e a
        legenda aprovada pela Ana.
      </div>
    </section>
  )
}
