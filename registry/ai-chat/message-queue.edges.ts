"use client"

import * as React from "react"

type ScrollEdges = { top: boolean; bottom: boolean }

const STILL: ScrollEdges = { top: false, bottom: false }

/* The scrolling box has a single child: its size is what changes when a row comes in or leaves. */
function useScrollEdges(box: HTMLElement | null) {
  const [edges, setEdges] = React.useState(STILL)
  React.useEffect(() => {
    if (!box) return
    const read = () => {
      const below = box.scrollHeight - box.clientHeight - box.scrollTop
      const top = box.scrollTop > 1
      const bottom = below > 1
      setEdges((prev) =>
        prev.top === top && prev.bottom === bottom ? prev : { top, bottom },
      )
    }
    const sizes = new ResizeObserver(read)
    sizes.observe(box)
    const content = box.firstElementChild
    if (content) sizes.observe(content)
    box.addEventListener("scroll", read, { passive: true })
    read()
    return () => {
      sizes.disconnect()
      box.removeEventListener("scroll", read)
    }
  }, [box])
  return edges
}

export type { ScrollEdges }
export { useScrollEdges }
