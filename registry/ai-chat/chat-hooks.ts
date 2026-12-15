"use client"

import * as React from "react"

type ControllableStateOptions<T> = {
  value?: T
  defaultValue: T
  onChange?: (next: T) => void
}

type StateUpdate<T> = T | ((prev: T) => T)

/* `value` manda quando vem, até `null`; sem ele, o estado é interno. `onChange` só avisa quando o valor muda. */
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
    /* Controlado, o pedido vale até o fim do tique, como no input controlado do React: soma com o seguinte e não prende o que o app recusou. */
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
  /** O que diz se a prop mudou, comparado com `Object.is`; sem ele, a própria prop. */
  key?: unknown
}

/* A cópia volta à prop no render em que a `key` muda, sem efeito. A `key` vai num objeto: função no useState vira inicializador. */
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

/* Roda logo depois do render em que o valor mudou, com o valor de antes; a montagem não conta. */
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
  /** O container: o foco nele conta como perdido, e ele é o destino quando não há `target`. */
  container?: React.RefObject<HTMLElement | null>
  /** Para onde o foco volta no estado novo; `null` deixa onde está. */
  target?: (state: S) => HTMLElement | null | undefined
  /** Enquanto der `false`, segue armada. Sem ele, a primeira troca desarma: um item com carregando no meio perde o foco depois. */
  settled?: (state: S) => boolean
}

/* Tentar de novo some quando o estado troca: depois do `arm`, o foco que caiu no body ou no container volta ao destino. */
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

/* No React 19 o `ref` é prop: o de quem usa viria no spread e trocaria o interno. Os dois recebem o mesmo nó. */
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

/* O ancestral que rola na vertical; `null` quando quem rola é a página. */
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

/* `false` no servidor e na hidratação: o texto que lê o relógio espera por ele, senão diverge do HTML e o React refaz a árvore. */
function useHydrated(): boolean {
  return React.useSyncExternalStore(noSubscription, onClient, onServer)
}

/* No servidor e na hidratação vale `false`; a resposta certa chega logo depois de montar. */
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

/* Um filho trocado entra no ResizeObserver de novo. Um texto trocado no lugar não muda tamanho nenhum: o MutationObserver mede. */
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
