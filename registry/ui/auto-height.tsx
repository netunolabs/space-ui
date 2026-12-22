"use client"

import { cn } from "cn"
import * as React from "react"

const reducedMotion = (node: Element) =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
  node.closest("[data-motion=reduce]") !== null

/* The height stays `auto` at rest and only the animation sets it, so nothing is cut off once it ends. */
function useHeightAnimation(duration: number) {
  const outer = React.useRef<HTMLDivElement>(null)
  const inner = React.useRef<HTMLDivElement>(null)
  const latest = React.useRef(duration)
  React.useLayoutEffect(() => {
    latest.current = duration
  })

  React.useLayoutEffect(() => {
    const box = outer.current
    const content = inner.current
    if (!box || !content) return
    let running: Animation | undefined
    let width = content.offsetWidth
    let height = content.offsetHeight

    const stop = () => {
      running?.cancel()
      running = undefined
      delete box.dataset.resizing
    }
    const observer = new ResizeObserver(() => {
      const from = running ? box.offsetHeight : height
      const sameWidth = content.offsetWidth === width
      width = content.offsetWidth
      if (content.offsetHeight === height) return
      height = content.offsetHeight
      stop()
      /* A new width rewraps the text: following it with an animation would lag behind the window. */
      if (!sameWidth || from === 0 || height === 0 || reducedMotion(box)) return
      box.dataset.resizing = ""
      running = box.animate(
        [{ height: `${from}px` }, { height: `${height}px` }],
        {
          duration: latest.current,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        },
      )
      running.onfinish = stop
    })
    observer.observe(content)
    return () => {
      observer.disconnect()
      stop()
    }
  }, [])

  return { outer, inner }
}

type AutoHeightProps = Omit<React.ComponentProps<"div">, "ref"> & {
  /** How long the height takes to follow the content, in ms. */
  duration?: number
}

function AutoHeight({
  className,
  children,
  duration = 260,
  ...props
}: AutoHeightProps) {
  const { outer, inner } = useHeightAnimation(duration)
  return (
    <div
      ref={outer}
      data-slot="auto-height"
      className={cn(
        "w-full min-w-0 [overflow-clip-margin:4px] data-resizing:overflow-clip",
        className,
      )}
      {...props}
    >
      {/* `flow-root` keeps the margins of the content inside the measured height. */}
      <div ref={inner} className="flow-root">
        {children}
      </div>
    </div>
  )
}

export type { AutoHeightProps }
export { AutoHeight }
