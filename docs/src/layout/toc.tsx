import { cn } from "cn"
import {
  type MouseEvent,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react"
import { useLocation } from "react-router"

import { hashId } from "./hash"

type Heading = { id: string; title: string }
type Pin = { id?: string; top?: number }

const OFFSET = 120
const MOVED = 2

function atBottom(): boolean {
  const { scrollY, innerHeight } = window
  return (
    scrollY > 0 &&
    innerHeight + scrollY >= document.documentElement.scrollHeight - 2
  )
}

// By scroll, the active one is the last heading above the line, or the very last at the end of the page.
function scrolledHeading(elements: HTMLElement[]): string | undefined {
  if (atBottom()) return elements.at(-1)?.id
  const passed = elements.filter(
    (el) => el.getBoundingClientRect().top <= OFFSET,
  )
  return (passed.at(-1) ?? elements[0])?.id
}

function inView(element: HTMLElement): boolean {
  const { top } = element.getBoundingClientRect()
  return top >= 0 && top < window.innerHeight
}

// The chosen heading stays pinned until it moves on screen: near the end scrolling can't reach it, and a scroll moves and releases it.
function pinHeading(pin: RefObject<Pin>, id: string | undefined) {
  const next: Pin = { id }
  pin.current = next
  if (!id) return
  // Measures after the fonts: the font swap changes the text height, and the browser corrects the scroll without the person scrolling.
  void document.fonts.ready.then(() =>
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        next.top = document.getElementById(id)?.getBoundingClientRect().top
      }),
    ),
  )
}

function held(element: HTMLElement | undefined, top: number | undefined) {
  if (!element || !inView(element)) return false
  return (
    top === undefined ||
    Math.abs(element.getBoundingClientRect().top - top) <= MOVED
  )
}

const plainClick = (event: MouseEvent) =>
  event.button === 0 &&
  !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)

function useActiveHeading(pathname: string) {
  const [headings, setHeadings] = useState<Heading[]>([])
  const [active, setActive] = useState<string>()
  const pin = useRef<Pin>({})

  useEffect(() => {
    const elements = Array.from(
      // Only section headings: an h2 with an id inside a demo (the Calendar month, an open dialog) stays out.
      document.querySelectorAll<HTMLHeadingElement>(
        "[data-doc-article] h2[id][data-title]",
      ),
    )
    setHeadings(
      elements.map((el) => ({ id: el.id, title: el.dataset.title ?? el.id })),
    )
    pinHeading(pin, hashId(window.location.hash))
    const current = () => {
      const { id, top } = pin.current
      const element = elements.find((el) => el.id === id)
      if (element && held(element, top)) return element.id
      pin.current = {}
      return scrolledHeading(elements)
    }
    let frame = 0
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setActive(current()))
    }
    const onHash = () => {
      pinHeading(pin, hashId(window.location.hash))
      update()
    }
    // Resizing the window moves the heading without the person scrolling: the pinned position is measured again.
    const onResize = () => {
      if (pin.current.id) pinHeading(pin, pin.current.id)
      update()
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", onResize)
    window.addEventListener("hashchange", onHash)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", onResize)
      window.removeEventListener("hashchange", onHash)
    }
  }, [pathname])

  const choose = (event: MouseEvent, id: string) => {
    if (!plainClick(event)) return
    pinHeading(pin, id)
    setActive(id)
  }
  return { headings, active, choose }
}

export function Toc() {
  const { pathname } = useLocation()
  const { headings, active, choose } = useActiveHeading(pathname)

  if (headings.length < 2) return null

  return (
    <nav aria-label="On this page" className="text-sm">
      <p className="eyebrow mb-3 text-muted-foreground">On this page</p>
      <ul className="space-y-0.5 border-l border-rule">
        {headings.map((heading) => (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              onClick={(event) => choose(event, heading.id)}
              aria-current={active === heading.id ? "location" : undefined}
              className={cn(
                "-ml-px block border-l py-1 pl-3.5 transition-colors",
                active === heading.id
                  ? "border-emphasis text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {heading.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
