import { IconBrandInstagram } from "@tabler/icons-react"
import { useRef, useState } from "react"

import {
  createNotices,
  NoticeCenter,
  type NoticeItem,
  QuickNotices,
} from "@/components/ui/ai-chat/quick-notices"
import { Button } from "@/components/ui/button"

const stories = createNotices()

const refused = {
  type: "warning",
  title: "2 de 5 stories não foram publicados",
  description:
    "O Instagram recusou os stories 3 e 5 do Kit Natal porque os vídeos passam de 60 segundos. Os outros três estão no ar em @lumicosmeticos desde as 9h. Peça ao Community manager para cortar os vídeos, ou troque os dois por imagens, e publique de novo.",
} as const

export default function ToastSeeMore() {
  const [history, setHistory] = useState<NoticeItem[]>([])
  const [centerOpen, setCenterOpen] = useState(false)
  const count = useRef(0)

  const publish = () => {
    stories.warning(refused.title, { description: refused.description })
    count.current += 1
    const id = `stories-${count.current}`
    setHistory((all) => [{ ...refused, id, createdAt: Date.now() }, ...all])
  }

  return (
    <div className="flex w-full max-w-xl items-center gap-2 rounded-xl bg-background py-2 pr-2.5 pl-4 ring-1 ring-border">
      <p className="flex-1 truncate text-sm font-medium">
        Stories do Kit Natal
      </p>
      <Button variant="raised" size="compact" onClick={publish}>
        <IconBrandInstagram aria-hidden="true" />
        Publicar 5 stories
      </Button>
      <NoticeCenter
        notices={history}
        open={centerOpen}
        onOpenChange={setCenterOpen}
        onDismiss={(id) =>
          setHistory((all) => all.filter((notice) => notice.id !== id))
        }
      />
      <QuickNotices toaster={stories} onSeeMore={() => setCenterOpen(true)} />
    </div>
  )
}
