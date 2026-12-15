"use client"

import { cn } from "cn"
import * as React from "react"

import {
  prefersReducedMotion,
  useChange,
  useControllableState,
} from "./chat-hooks"
import { useOverlayFocusReturn } from "./composer.hooks"

type CompactComposerProps = Omit<
  React.ComponentProps<"div">,
  "children" | "defaultValue"
> & {
  /** O nome do campo para o leitor de tela: "Mensagem para Mídia paga". */
  label: string
  placeholder?: string
  value?: string
  onValueChange?: (value: string) => void
  /** Focar o campo, apertar nele ou digitar abre o composer inteiro. */
  onExpand?: () => void
  /** À esquerda: o contador de anexos. */
  start?: React.ReactNode
  /** À direita: o microfone e o enviar (ou parar). */
  end?: React.ReactNode
  /** Cobre a linha inteira, como a barra de gravação. */
  overlay?: React.ReactNode
  /** Celular: 56px, botões de 40px e texto de 16px. */
  touch?: boolean
}

const KEYBOARD_SHRINK = 80
const KEYBOARD_WAIT_MS = 350

/* No celular, abrir antes do teclado faz a tela pular: espera a área visível encolher. */
function afterKeyboard(run: () => void) {
  const viewport = window.visualViewport
  const before = viewport?.height ?? window.innerHeight
  const cancel = () => {
    viewport?.removeEventListener("resize", check)
    window.clearTimeout(timer)
  }
  const finish = () => {
    cancel()
    run()
  }
  const check = () => {
    if (before - (viewport?.height ?? before) >= KEYBOARD_SHRINK) finish()
  }
  viewport?.addEventListener("resize", check)
  const timer = window.setTimeout(finish, KEYBOARD_WAIT_MS)
  return cancel
}

/* Uma espera por vez: as teclas dela não abrem de novo, e sair do campo ou desmontar desiste de abrir. */
function useKeyboardWait() {
  const pending = React.useRef<(() => void) | null>(null)
  const stop = React.useCallback(() => {
    pending.current?.()
    pending.current = null
  }, [])
  React.useEffect(() => stop, [stop])
  const wait = (run: () => void) => {
    if (pending.current) return
    pending.current = afterKeyboard(() => {
      pending.current = null
      run()
    })
  }
  return { wait, stop }
}

const quietKeys = new Set(["Tab", "Shift", "Escape", "Meta", "Control", "Alt"])

let quiet = false

/* Foca o campo compacto sem abrir o composer: depois do "Recolher" e quando a gravação acaba. */
function focusQuietly(node: HTMLElement | null | undefined) {
  quiet = true
  node?.focus()
  quiet = false
}

/* Uma linha de 48px: anexos, o rascunho numa linha só, microfone e enviar. */
function CompactComposer({
  label,
  placeholder,
  value,
  onValueChange,
  onExpand,
  start,
  end,
  overlay,
  touch,
  className,
  onPointerDown,
  ...props
}: CompactComposerProps) {
  const field = React.useRef<HTMLInputElement>(null)
  const covered = Boolean(overlay)
  useOverlayFocusReturn(covered, () => focusQuietly(field.current))
  const keyboard = useKeyboardWait()
  const expand = () => {
    if (!onExpand || quiet) return
    if (touch) keyboard.wait(onExpand)
    else onExpand()
  }
  return (
    <div
      data-slot="compact-composer"
      data-touch={touch || undefined}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        if (event.target !== event.currentTarget) return
        event.preventDefault()
        field.current?.focus()
      }}
      className={cn(
        "relative flex items-center gap-1 rounded-xl bg-background pr-2 pl-3 shadow-composer",
        touch ? "h-14" : "h-12",
        className,
      )}
      {...props}
    >
      {start && (
        <div inert={covered} className="flex flex-none items-center">
          {start}
        </div>
      )}
      <input
        ref={field}
        aria-label={label}
        value={value}
        placeholder={placeholder}
        inert={covered}
        onChange={(event) => onValueChange?.(event.target.value)}
        onFocus={expand}
        onBlur={keyboard.stop}
        onPointerDown={() => {
          if (document.activeElement === field.current) expand()
        }}
        onKeyDown={(event) => {
          if (!quietKeys.has(event.key)) expand()
        }}
        className={cn(
          "h-full min-w-0 flex-1 truncate bg-transparent px-1 text-foreground outline-none placeholder:text-faint-foreground",
          touch ? "text-base" : "text-sm",
        )}
      />
      <div inert={covered} className="flex flex-none items-center gap-1">
        {end}
      </div>
      {overlay && (
        <div className="absolute inset-0 overflow-hidden rounded-xl">
          {overlay}
        </div>
      )}
    </div>
  )
}

type CollapsibleComposerProps = Omit<
  React.ComponentProps<"div">,
  "children"
> & {
  /** Recolhido pela pessoa; volta a abrir a cada conversa nova. */
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  /** O id da conversa aberta: trocar de conversa desfaz o recolhido. */
  conversation?: string
  /** Compacta sozinho com até 480px de largura, tela de até 416px de altura e no celular sem foco. */
  auto?: boolean
  touch?: boolean
  /** Os dois modos se trocam por inteiro: o estado do que vai dentro (rascunho, modelo) mora no app. */
  expanded: (controls: { collapse: () => void }) => React.ReactNode
  compact: (controls: { expand: () => void }) => React.ReactNode
}

const NARROW = 480
const SHORT = 416

function useRoom(node: HTMLElement | null) {
  const [room, setRoom] = React.useState({ narrow: false, short: false })
  React.useEffect(() => {
    if (!node) return
    const measure = () =>
      setRoom({
        narrow: node.getBoundingClientRect().width <= NARROW,
        short: window.innerHeight <= SHORT,
      })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    window.addEventListener("resize", measure)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", measure)
    }
  }, [node])
  return room
}

const MORPH: KeyframeAnimationOptions = {
  duration: 240,
  easing: "cubic-bezier(0.22, 1, 0.36, 1)",
}

/* A caixa nova cresce ou encolhe a partir da altura da antiga; o observer guarda essa altura. */
function useHeightMorph(node: HTMLElement | null, mode: string) {
  const height = React.useRef(0)
  React.useEffect(() => {
    if (!node) return
    const observer = new ResizeObserver(() => {
      height.current = node.offsetHeight
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [node])
  React.useLayoutEffect(() => {
    const box = node?.firstElementChild?.firstElementChild
    const from = height.current
    if (!(box instanceof HTMLElement) || !from || prefersReducedMotion(box))
      return
    const to = box.offsetHeight
    if (from === to) return
    box.style.overflow = "hidden"
    const morph = box.animate(
      [{ height: `${from}px` }, { height: `${to}px` }],
      MORPH,
    )
    const release = () => box.style.removeProperty("overflow")
    morph.onfinish = release
    morph.oncancel = release
  }, [node, mode])
}

/* Troca o composer inteiro pelo compacto. Focar dentro abre; apertar um controle nunca recolhe;
   o foco saindo devolve ao compacto quando falta espaço. */
function CollapsibleComposer({
  collapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  conversation,
  auto = true,
  touch,
  expanded,
  compact,
  className,
  ...props
}: CollapsibleComposerProps) {
  const [node, setNode] = React.useState<HTMLDivElement | null>(null)
  const room = useRoom(node)
  const [manual, setManual] = useControllableState({
    value: collapsed,
    defaultValue: defaultCollapsed,
    onChange: onCollapsedChange,
  })
  const [opened, setOpened] = React.useState(false)
  useChange(conversation, () => {
    if (manual) setManual(false)
    setOpened(false)
  })
  const focusNext = React.useRef<"editor" | "compact" | null>(null)
  const cramped = auto && (room.narrow || room.short || Boolean(touch))
  const isCompact = manual || (cramped && !opened)
  useHeightMorph(node, isCompact ? "compact" : "expanded")
  React.useLayoutEffect(() => {
    const target = focusNext.current
    focusNext.current = null
    if (target === "compact" && isCompact)
      focusQuietly(node?.querySelector("[data-slot=compact-composer] input"))
    if (target !== "editor" || isCompact) return
    const editor = node?.querySelector("textarea")
    editor?.focus()
    editor?.setSelectionRange(editor.value.length, editor.value.length)
  }, [isCompact, node])
  /* A troca de compacto para inteiro tira o campo focado do DOM; só o quadro seguinte diz se o foco saiu. */
  React.useEffect(() => {
    if (!node) return
    let frame = 0
    const leave = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (!node.contains(document.activeElement)) setOpened(false)
      })
    }
    node.addEventListener("focusout", leave)
    return () => {
      cancelAnimationFrame(frame)
      node.removeEventListener("focusout", leave)
    }
  }, [node])
  const collapse = () => {
    focusNext.current = "compact"
    setManual(true)
    setOpened(false)
  }
  const expand = () => {
    focusNext.current = "editor"
    setManual(false)
    setOpened(true)
  }
  return (
    <div
      ref={setNode}
      data-slot="collapsible-composer"
      data-compact={isCompact || undefined}
      className={className}
      {...props}
    >
      <div key={isCompact ? "compact" : "expanded"}>
        {isCompact ? compact({ expand }) : expanded({ collapse })}
      </div>
    </div>
  )
}

export type { CollapsibleComposerProps, CompactComposerProps }
export { CollapsibleComposer, CompactComposer }
