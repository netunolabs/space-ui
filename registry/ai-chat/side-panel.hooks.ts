"use client"

import type { ResizableSize } from "@ui-sdk/react/resizable"
import * as React from "react"

import { useMediaQuery } from "./chat-hooks"

function percentOf(size: ResizableSize, width: number) {
  if (typeof size === "number" || size.endsWith("%"))
    return Number.parseFloat(`${size}`)
  const pixels = Number.parseFloat(size) * (size.endsWith("rem") ? 16 : 1)
  return width > 0 ? (pixels / width) * 100 : 0
}

function useDrawerMode(presentation: "auto" | "inline" | "drawer") {
  const compact = useMediaQuery("(max-width: 767px)")
  return presentation === "drawer" || (presentation === "auto" && compact)
}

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

function focusedOutside(panelId: string) {
  const active = document.activeElement
  if (!(active instanceof HTMLElement) || active === document.body) return null
  return document.getElementById(panelId)?.contains(active) ? null : active
}

const usable = (element: HTMLElement | null) =>
  element?.isConnected &&
  element.getClientRects().length > 0 &&
  !element.matches(":disabled")
    ? element
    : null

function useFocusReturn(
  open: boolean,
  panelId: string,
  toggleRef: React.RefObject<HTMLElement | null>,
) {
  const opener = React.useRef<HTMLElement | null>(null)
  const wasOpen = React.useRef(open)
  /* A layout effect runs before the drawer mounts and takes the focus: what has the focus here is still what opened the panel. */
  React.useLayoutEffect(() => {
    if (open && !wasOpen.current) opener.current = focusedOutside(panelId)
    wasOpen.current = open
  }, [open, panelId])
  const remember = React.useCallback(() => {
    opener.current = focusedOutside(panelId) ?? opener.current
  }, [panelId])
  const returnTarget = React.useCallback(
    () => usable(opener.current) ?? toggleRef.current,
    [toggleRef],
  )
  const returnFocus = React.useCallback(() => {
    const target = returnTarget()
    target?.focus()
    if (document.activeElement !== target) toggleRef.current?.focus()
  }, [returnTarget, toggleRef])
  return { remember, returnTarget, returnFocus }
}

export { percentOf, useDrawerMode, useFocusReturn, useInMotion, useWidth }
