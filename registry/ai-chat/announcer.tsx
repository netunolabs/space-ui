"use client"

import * as React from "react"

type AnnouncePriority = "polite" | "assertive"

/* The app's region can return a way to undo the announcement, which useAnnouncer's empty text calls; any other return is ignored. */
type Announce = (text: string, priority?: AnnouncePriority) => unknown

/* An app with a central region provides it here; without one, each useAnnouncer mounts its own. */
const AnnouncerContext = React.createContext<Announce | null>(null)

const CLEAR_MS = 2000

type Spoken = { text: string; serial: number }

const SILENT: Spoken = { text: "", serial: 0 }

/* The `key` swaps the node on each announcement, so the same text is read again; the text leaves after 2 s so it doesn't stay as content. */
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
  /* Empty text clears the local region right away, as WorkingIndicator does when hiding; in the app's, it undoes the last announcement. */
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
