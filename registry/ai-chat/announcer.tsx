"use client"

import * as React from "react"

type AnnouncePriority = "polite" | "assertive"

/* A região do app pode devolver como desfazer o anúncio, que o texto vazio do useAnnouncer chama; outro retorno fica de fora. */
type Announce = (text: string, priority?: AnnouncePriority) => unknown

/* O app que tem uma região central a entrega aqui; sem ela, cada useAnnouncer monta a sua. */
const AnnouncerContext = React.createContext<Announce | null>(null)

const CLEAR_MS = 2000

type Spoken = { text: string; serial: number }

const SILENT: Spoken = { text: "", serial: 0 }

/* A `key` troca o nó a cada anúncio, e o mesmo texto volta a ser lido; o texto sai em 2 s para não ficar como conteúdo. */
function useAnnouncer(slot = "announcer"): {
  announce: (text: string) => void
  region: React.ReactNode
} {
  const shared = React.useContext(AnnouncerContext)
  const [spoken, setSpoken] = React.useState(SILENT)
  const retract = React.useRef<(() => void) | undefined>(undefined)
  React.useEffect(() => {
    if (!spoken.text) return
    const silence = window.setTimeout(() => setSpoken(SILENT), CLEAR_MS)
    return () => window.clearTimeout(silence)
  }, [spoken])
  /* Texto vazio esvazia a região local na hora, como o WorkingIndicator faz ao esconder; na do app, desfaz o último anúncio. */
  const announce = React.useCallback(
    (text: string) => {
      if (!shared) {
        setSpoken((last) => ({ text, serial: last.serial + 1 }))
        return
      }
      if (!text) {
        retract.current?.()
        retract.current = undefined
        return
      }
      const undo = shared(text)
      retract.current =
        typeof undo === "function" ? (undo as () => void) : undefined
    },
    [shared],
  )
  const region = shared ? null : (
    <span role="status" aria-live="polite" className="sr-only" data-slot={slot}>
      {spoken.text ? <span key={spoken.serial}>{spoken.text}</span> : null}
    </span>
  )
  return { announce, region }
}

export type { Announce, AnnouncePriority }
export { AnnouncerContext, useAnnouncer }
