import { useState } from "react"

import { WebSearch } from "@/components/ui/ai-chat/web-search"
import { Button } from "@/components/ui/button"

type Step = { startedAt: number; duration?: number }

const start = (): Step => ({ startedAt: Date.now() })

const finish = (step: Step): Step => ({
  ...step,
  duration: Math.round((Date.now() - step.startedAt) / 1000),
})

const statusOf = (step: Step) =>
  step.duration === undefined ? "running" : "done"

export default function WebSearchLive() {
  const [search, setSearch] = useState(start)
  const [page, setPage] = useState<Step>()
  const finished = page?.duration !== undefined

  const advance = () => {
    if (!page) {
      setSearch(finish)
      setPage(start())
    } else if (!finished) {
      setPage(finish(page))
    } else {
      setSearch(start())
      setPage(undefined)
    }
  }

  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-3">
      <div className="flex w-full flex-col">
        <WebSearch
          query="quanto o brasileiro gasta com presente de natal"
          status={statusOf(search)}
          startedAt={search.startedAt}
          duration={search.duration}
        />
        {page && (
          <WebSearch
            url="https://negocios.example.com/economia/gasto-medio-presentes-natal"
            status={statusOf(page)}
            startedAt={page.startedAt}
            duration={page.duration}
          />
        )}
      </div>
      <Button size="compact" variant="outline" onClick={advance}>
        {finished ? "Pesquisar de novo" : "Próxima etapa"}
      </Button>
    </div>
  )
}
