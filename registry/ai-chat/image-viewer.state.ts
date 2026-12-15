"use client"

import * as React from "react"

import { useChange } from "./chat-hooks"

/* Sem itens, o visualizador desmonta aberto e fecha: o foco que caiu no body vai ao `fallback`, e de novo quando a mídia volta, se a pessoa não saiu. */
function useViewerState(count?: number, fallback?: () => HTMLElement | null) {
  const [state, setState] = React.useState({
    index: 0,
    open: false,
    held: false,
  })
  if (state.open && count === 0) setState({ ...state, open: false, held: true })
  useChange(count === 0, (empty) => {
    if (!state.held) return
    const active = document.activeElement
    if (!active || active === document.body)
      fallback?.()?.focus({ preventScroll: true })
    if (!empty) setState((now) => ({ ...now, held: false }))
  })
  React.useEffect(() => {
    if (!state.held) return undefined
    /* No microtask, o quadro trocado pela mídia já saiu da página; o nó que perdeu o foco e segue nela diz que a pessoa saiu. */
    const left = ({ target }: FocusEvent) =>
      queueMicrotask(() => {
        if (target instanceof Node && target.isConnected)
          setState((now) => ({ ...now, held: false }))
      })
    document.addEventListener("focusout", left)
    return () => document.removeEventListener("focusout", left)
  }, [state.held])
  const openAt = (index: number) => setState({ index, open: true, held: false })
  const viewer = {
    index: state.index,
    open: state.open,
    onIndexChange: openAt,
    onOpenChange: (open: boolean) => setState((now) => ({ ...now, open })),
  }
  return [viewer, openAt] as const
}

type MountFocus = {
  inline: boolean
  autoFocus?: boolean
  open?: boolean
  defaultOpen?: boolean
}

/* O inline montado aberto com `autoFocus={false}` fica sem modal até fechar; fechar pelo app (`open` falso) também conta. */
function useMountFocus({ inline, autoFocus, open, defaultOpen }: MountFocus) {
  const [quiet, setQuiet] = React.useState(
    () => inline && autoFocus === false && !!(open ?? defaultOpen),
  )
  if (quiet && open === false) setQuiet(false)
  const modal: boolean | "trap-focus" = inline ? "trap-focus" : true
  return { quiet, modal: quiet ? false : modal, wake: () => setQuiet(false) }
}

type LoadState = "loading" | "ready" | "failed"

/* A imagem em cache que termina antes da hidratação não dispara onLoad: o ref confere `complete`. */
function useImageLoad(src?: string) {
  const [load, setLoad] = React.useState({ src, state: "loading" as LoadState })
  const mark = React.useCallback(
    (state: LoadState) =>
      setLoad((now) =>
        now.src === src && now.state === state ? now : { src, state },
      ),
    [src],
  )
  const ref = React.useCallback(
    (node: HTMLImageElement | null) => {
      if (node?.complete) mark(node.naturalWidth > 0 ? "ready" : "failed")
    },
    [mark],
  )
  return {
    state: load.src === src ? load.state : "loading",
    ref,
    onLoad: () => mark("ready"),
    onError: () => mark("failed"),
  }
}

export type { LoadState }
export { useImageLoad, useMountFocus, useViewerState }
