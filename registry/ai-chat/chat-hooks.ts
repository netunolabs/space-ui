"use client"

import * as React from "react"

type ControllableStateOptions<T> = {
  value?: T
  defaultValue: T
  onChange?: (next: T) => void
}

type StateUpdate<T> = T | ((prev: T) => T)

/* `value` rules when it is passed, even `null`; without it, the state is internal. `onChange` only fires when the value changes. */
function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: ControllableStateOptions<T>): [T, (next: StateUpdate<T>) => void] {
  const [own, setOwn] = React.useState(defaultValue)
  const controlled = value !== undefined
  const current = controlled ? value : own
  const latest = React.useRef({
    current,
    rendered: current,
    controlled,
    onChange,
  })
  React.useLayoutEffect(() => {
    latest.current = { current, rendered: current, controlled, onChange }
  })
  const set = React.useCallback((next: StateUpdate<T>) => {
    const now = latest.current
    const resolved =
      typeof next === "function" ? (next as (prev: T) => T)(now.current) : next
    if (Object.is(resolved, now.current)) return
    now.current = resolved
    /* When controlled, a request lasts until the end of the tick, like React's controlled input: it adds to the next and drops what the app refused. */
    if (now.controlled)
      queueMicrotask(() => {
        now.current = now.rendered
      })
    else setOwn(resolved)
    now.onChange?.(resolved)
  }, [])
  return [current, set]
}

type SyncedStateOptions = {
  /** What says whether the prop changed, compared with `Object.is`; without it, the prop itself. */
  key?: unknown
}

/* The copy returns to the prop in the render where `key` changes, without an effect. `key` goes in an object: useState calls functions. */
function useSyncedState<T>(
  prop: T,
  options: SyncedStateOptions = {},
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const key = "key" in options ? options.key : prop
  const [state, setState] = React.useState(prop)
  const [seen, setSeen] = React.useState({ key })
  const changed = !Object.is(seen.key, key)
  if (changed) {
    setSeen({ key })
    setState(prop)
  }
  return [changed ? prop : state, setState]
}

/* Runs right after the render in which the value changed, with the previous value; mounting doesn't count. */
function useChange<T>(value: T, onChange: (next: T, previous: T) => void) {
  const previous = React.useRef(value)
  React.useLayoutEffect(() => {
    const before = previous.current
    if (Object.is(before, value)) return
    previous.current = value
    onChange(value, before)
  })
}

type RetryFocusOptions<S> = {
  /** The container: focus on it counts as lost, and it is the destination when there is no `target`. */
  container?: React.RefObject<HTMLElement | null>
  /** Where focus goes in the new state; `null` leaves it where it is. */
  target?: (state: S) => HTMLElement | null | undefined
  /** While it returns `false`, it stays armed. Without it, the first change disarms: an item with a loading step loses focus later. */
  settled?: (state: S) => boolean
}

/* Try again disappears when the state changes: after `arm`, focus that fell to the body or the container goes back to the target. */
function useRetryFocus<S>(state: S, options: RetryFocusOptions<S> = {}) {
  const armed = React.useRef(false)
  const latest = React.useRef(options)
  React.useLayoutEffect(() => {
    latest.current = options
  })
  React.useLayoutEffect(() => {
    if (!armed.current) return
    const { container, target, settled } = latest.current
    if (settled?.(state) ?? true) armed.current = false
    const active = document.activeElement
    const lost =
      !active || active === document.body || active === container?.current
    if (!lost) return
    const next = target ? target(state) : container?.current
    next?.focus({ preventScroll: true })
  }, [state])
  return React.useCallback(() => {
    armed.current = true
  }, [])
}

type RefTarget<T> = React.Ref<T> | undefined

function attachRef<T>(ref: RefTarget<T>, node: T | null) {
  if (typeof ref === "function") {
    const cleanup = ref(node)
    return typeof cleanup === "function" ? cleanup : () => ref(null)
  }
  if (ref) ref.current = node
  return () => {
    if (ref) ref.current = null
  }
}

/* In React 19 `ref` is a prop: the caller's would come in the spread and replace the internal one. Both get the same node. */
function useMergedRef<T>(own: RefTarget<T>, outer: RefTarget<T>) {
  return React.useCallback(
    (node: T | null) => {
      const detach = [attachRef(own, node), attachRef(outer, node)]
      return () => {
        for (const run of detach) run()
      }
    },
    [own, outer],
  )
}

/* The ancestor that scrolls vertically; `null` when the page is what scrolls. */
function scrollParent(node: Element | null): HTMLElement | null {
  for (let el = node?.parentElement; el; el = el.parentElement) {
    if (/auto|scroll|overlay/.test(getComputedStyle(el).overflowY)) return el
  }
  return null
}

function useDelayed(active: boolean, delayMs: number): boolean {
  const [elapsed, setElapsed] = React.useState(false)
  const waits = active && delayMs > 0
  React.useEffect(() => {
    if (!waits) return
    const timer = window.setTimeout(() => setElapsed(true), delayMs)
    return () => {
      window.clearTimeout(timer)
      setElapsed(false)
    }
  }, [waits, delayMs])
  return active && (delayMs <= 0 || elapsed)
}

function prefersReducedMotion(node?: Element | null): boolean {
  if (typeof window === "undefined") return false
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    Boolean(node?.closest('[data-motion="reduce"]'))
  )
}

const noSubscription = () => () => {}
const onClient = () => true
const onServer = () => false

/* `false` on the server and during hydration: text that reads the clock waits for it, or it differs from the HTML and React redoes the tree. */
function useHydrated(): boolean {
  return React.useSyncExternalStore(noSubscription, onClient, onServer)
}

/* On the server and during hydration it is `false`; the right answer comes right after mounting. */
function useMediaQuery(query: string): boolean {
  const subscribe = React.useCallback(
    (notify: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener("change", notify)
      return () => list.removeEventListener("change", notify)
    },
    [query],
  )
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  )
}

type OverflowAxis = "x" | "y" | "both"

function overflowsOn(box: HTMLElement, axis: OverflowAxis) {
  const across = box.scrollWidth > box.clientWidth + 1
  const down = box.scrollHeight > box.clientHeight + 1
  if (axis === "x") return across
  if (axis === "y") return down
  return across || down
}

/* A replaced child enters the ResizeObserver again. Text swapped in place changes no size: the MutationObserver measures it. */
function useOverflow(box: HTMLElement | null, axis: OverflowAxis = "x") {
  const [overflows, setOverflows] = React.useState(false)
  React.useLayoutEffect(() => {
    if (!box) return
    const measure = () => setOverflows(overflowsOn(box, axis))
    const sizes = new ResizeObserver(measure)
    const watch = () => {
      sizes.disconnect()
      sizes.observe(box)
      for (const child of Array.from(box.children)) sizes.observe(child)
      measure()
    }
    const swaps = new MutationObserver((records) => {
      const swapped = records.some(
        (record) => record.type === "childList" && record.target === box,
      )
      if (swapped) watch()
      else measure()
    })
    swaps.observe(box, { childList: true, characterData: true, subtree: true })
    watch()
    return () => {
      swaps.disconnect()
      sizes.disconnect()
    }
  }, [box, axis])
  return overflows
}

export type {
  ControllableStateOptions,
  OverflowAxis,
  RetryFocusOptions,
  StateUpdate,
  SyncedStateOptions,
}
export {
  prefersReducedMotion,
  scrollParent,
  useChange,
  useControllableState,
  useDelayed,
  useHydrated,
  useMediaQuery,
  useMergedRef,
  useOverflow,
  useRetryFocus,
  useSyncedState,
}
