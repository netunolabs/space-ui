"use client"

import * as React from "react"

function useWidth(ref: React.RefObject<HTMLElement | null>) {
  const [width, setWidth] = React.useState(0)
  React.useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry?.contentRect.width ?? 0),
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return width
}

function useInMotion(open: boolean, durationMs: number) {
  const [previous, setPrevious] = React.useState(open)
  const [moving, setMoving] = React.useState(false)
  if (previous !== open) {
    setPrevious(open)
    setMoving(true)
  }
  React.useEffect(() => {
    if (!moving) return
    const timer = setTimeout(() => setMoving(false), durationMs)
    return () => clearTimeout(timer)
  }, [moving, open, durationMs])
  return moving
}

export { useInMotion, useWidth }
