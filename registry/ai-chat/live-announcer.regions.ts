"use client"

import * as React from "react"

import type { Announce, AnnouncePriority } from "./announcer"
import { asSentence } from "./live-announcer.text"

type Announcement = {
  id: number
  text: string
  priority: AnnouncePriority
  /** Quando foi dito, em ms (`Date.now()`). */
  at: number
}

type Line = { said: string }

type Lane = { queued: Line[]; shown: Line[]; timer?: number }

const CLEAR_MS = 5000

/* Sai o que ainda espera ou o que está sozinho na região: trocar só parte do texto faria o leitor ler o resto de novo. */
function retract(region: HTMLElement, lane: Lane, line: Line) {
  if (lane.queued.includes(line)) {
    lane.queued = lane.queued.filter((item) => item !== line)
    return
  }
  if (lane.shown.length !== 1 || lane.shown[0] !== line) return
  window.clearTimeout(lane.timer)
  lane.shown = []
  region.textContent = ""
}

const emptyLanes = (): Record<AnnouncePriority, Lane> => ({
  polite: { queued: [], shown: [] },
  assertive: { queued: [], shown: [] },
})

/* Esvazia e escreve 100 ms depois, para repetir a mesma frase; o que chega no meio vai junto.
   Some em 5 s, para o cursor virtual não achar um aviso velho. */
function useLiveRegions(onAnnounce?: (announcement: Announcement) => void) {
  const polite = React.useRef<HTMLDivElement>(null)
  const assertive = React.useRef<HTMLDivElement>(null)
  const lanes = React.useRef(emptyLanes())
  const count = React.useRef(0)
  const report = React.useRef(onAnnounce)
  React.useEffect(() => {
    report.current = onAnnounce
  }, [onAnnounce])
  React.useEffect(() => {
    const all = lanes.current
    return () => {
      window.clearTimeout(all.polite.timer)
      window.clearTimeout(all.assertive.timer)
    }
  }, [])
  const announce = React.useCallback<Announce>((text, priority = "polite") => {
    const region = (priority === "assertive" ? assertive : polite).current
    if (!region || !text.trim()) return
    const lane = lanes.current[priority]
    const line = { said: asSentence(text) }
    lane.queued.push(line)
    lane.shown = []
    region.textContent = ""
    window.clearTimeout(lane.timer)
    lane.timer = window.setTimeout(() => {
      if (lane.queued.length === 0) return
      lane.shown = lane.queued
      lane.queued = []
      region.textContent = lane.shown.map((item) => item.said).join(" ")
      lane.timer = window.setTimeout(() => {
        lane.shown = []
        region.textContent = ""
      }, CLEAR_MS)
    }, 100)
    count.current += 1
    report.current?.({
      id: count.current,
      text: line.said,
      priority,
      at: Date.now(),
    })
    return () => retract(region, lane, line)
  }, [])
  return { polite, assertive, announce }
}

export type { Announcement }
export { useLiveRegions }
