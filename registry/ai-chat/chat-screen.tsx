"use client"

import { cn } from "cn"
import * as React from "react"

import { useMergedRef } from "./chat-hooks"
import { SidePanelLayout, type SidePanelLayoutProps } from "./side-panel"

const MOBILE_MAX = 767
const COMPACT_MAX = 416

/** O layout da tela. Dentro dela, o `AgentHeader` dobra as ações no ⋯ quando `mobile`. */
type ChatScreenLayout = {
  /** Até 767px da largura da própria tela, ou o `mobile` da `ChatScreen`: bordas de 12px e balão na largura toda. */
  mobile: boolean
  /** Até 416px de altura: o composer vira uma linha só. */
  compact: boolean
}

const ChatScreenContext = React.createContext<ChatScreenLayout>({
  mobile: false,
  compact: false,
})

function useChatScreenLayout() {
  return React.useContext(ChatScreenContext)
}

type Jump = () => void

const JumpContext = React.createContext<((jump: Jump) => () => void) | null>(
  null,
)

/* A coluna no corpo da tela registra a volta ao fim que o Alt+End chama; uma coluna no painel fica de fora. */
function useChatScreenJump(jump: Jump) {
  const register = React.useContext(JumpContext)
  React.useEffect(() => register?.(jump), [register, jump])
}

function useMeasuredLayout(ref: React.RefObject<HTMLDivElement | null>) {
  const [layout, setLayout] = React.useState<ChatScreenLayout>({
    mobile: false,
    compact: false,
  })
  React.useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const sync = () => {
      const { width, height } = node.getBoundingClientRect()
      const mobile = width <= MOBILE_MAX
      const compact = height <= COMPACT_MAX
      setLayout((prev) =>
        prev.mobile === mobile && prev.compact === compact
          ? prev
          : { mobile, compact },
      )
    }
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref])
  return layout
}

/* O menu + do composer guarda inputs de arquivo escondidos antes do campo: o foco pula eles. */
const FIELD =
  "textarea, input:not([type=hidden], [type=file]), [contenteditable=true]"
const FOCUSABLE =
  "button:not([disabled]), [href], input:not([type=hidden], [type=file]), textarea, select, [tabindex]:not([tabindex='-1'])"

function focusIn(root: HTMLElement, slot: string, selector: string) {
  const target = root
    .querySelector(`[data-slot="${slot}"]`)
    ?.querySelector<HTMLElement>(selector)
  target?.focus()
  return target != null && document.activeElement === target
}

/* ⌘/Ctrl L foca o composer, Alt End vai à última resposta, Alt A foca o pedido. `code` porque
   no Mac o Alt A digita "å". */
function runShortcut(
  root: HTMLElement,
  event: KeyboardEvent,
  jump: () => boolean,
) {
  const mod = event.metaKey || event.ctrlKey
  if (mod && !event.altKey && event.key.toLowerCase() === "l")
    return focusIn(root, "chat-screen-composer", FIELD)
  if (!event.altKey || mod) return false
  if (event.key === "End") return jump()
  if (event.code === "KeyA")
    return focusIn(root, "chat-screen-banner", FOCUSABLE)
  return false
}

/* Fora da tela, só responde com o foco no body e uma tela só na página. */
function ownsShortcut(root: HTMLElement, event: KeyboardEvent, page: boolean) {
  if (event.defaultPrevented || event.isComposing || event.repeat) return false
  if (event.shiftKey) return false
  const target = event.target as Node
  if (root.contains(target)) return true
  return (
    page &&
    target === document.body &&
    document.querySelectorAll('[data-slot="chat-screen"]').length === 1
  )
}

const BANNER_KEYS = "Alt+A"

/* O Alt+A é da tela, não da faixa: ela anuncia a tecla no controle que o atalho foca, e segue as trocas do pedido. */
function useBannerKeys() {
  return React.useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    let marked: HTMLElement | null = null
    const sync = () => {
      const next = node.querySelector<HTMLElement>(FOCUSABLE)
      if (next === marked) return
      if (marked?.getAttribute("aria-keyshortcuts") === BANNER_KEYS)
        marked.removeAttribute("aria-keyshortcuts")
      marked = next
      if (next && !next.hasAttribute("aria-keyshortcuts"))
        next.setAttribute("aria-keyshortcuts", BANNER_KEYS)
    }
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(node, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [])
}

type ScreenMainProps = {
  header?: React.ReactNode
  children?: React.ReactNode
  banner?: React.ReactNode
  composer?: React.ReactNode
  mobile: boolean
  register: (jump: Jump) => () => void
}

function ScreenMain({
  header,
  children,
  banner,
  composer,
  mobile,
  register,
}: ScreenMainProps) {
  const bannerKeys = useBannerKeys()
  return (
    <div
      data-slot="chat-screen-main"
      className="relative flex min-h-0 min-w-0 flex-1 flex-col"
    >
      {header}
      <div
        data-slot="chat-screen-body"
        className="relative flex min-h-0 flex-1 flex-col"
      >
        <JumpContext.Provider value={register}>{children}</JumpContext.Provider>
      </div>
      {(banner || composer) && (
        <div
          data-slot="chat-screen-footer"
          className={cn(
            "relative z-20 shrink-0 bg-background px-4 pb-3",
            mobile && "px-3 pb-2.5",
          )}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-6 h-6 bg-linear-to-b from-transparent to-background"
          />
          <div className="mx-auto w-full max-w-182">
            {banner && (
              <div
                ref={bannerKeys}
                data-slot="chat-screen-banner"
                className="mb-2"
              >
                {banner}
              </div>
            )}
            <div data-slot="chat-screen-composer">{composer}</div>
          </div>
        </div>
      )}
    </div>
  )
}

type ChatScreenProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** O topo de 48px: o `AgentHeader`. */
  header?: React.ReactNode
  /** A conversa (`ConversationColumn`) ou a conversa vazia. */
  children?: React.ReactNode
  /** O pedido que espera a pessoa, logo acima do composer. */
  banner?: React.ReactNode
  /** Como função, recebe o layout medido e troca para o composer compacto na área baixa. */
  composer?: React.ReactNode | ((layout: ChatScreenLayout) => React.ReactNode)
  /** O painel lateral (`SidePanel`): a tela monta o `SidePanelLayout`, e o botão do `AgentHeader` passa a abri-lo. */
  panel?: React.ReactNode
  /** O estado do painel: aberto, largura e gaveta (`open`, `defaultOpen`, `size`, `presentation`…). */
  panelLayout?: Omit<SidePanelLayoutProps, "children" | "panel">
  /** Foca o composer ao montar, como quando a conversa abre pela sidebar. */
  autoFocusComposer?: boolean
  /** Força o layout de celular (ou o de desktop); sem ele, decide a largura da tela. Passe-o quando a sidebar virar Drawer. */
  mobile?: boolean
  /** Com `false`, os atalhos só valem com o foco dentro da tela; o ⌘/Ctrl L do navegador fica livre com o foco no body. */
  pageShortcuts?: boolean
}

function ChatScreen({
  header,
  children,
  banner,
  composer,
  panel,
  panelLayout,
  autoFocusComposer = false,
  mobile,
  pageShortcuts = true,
  className,
  ref,
  ...props
}: ChatScreenProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const mergedRef = useMergedRef(rootRef, ref)
  const measured = useMeasuredLayout(rootRef)
  const layout = React.useMemo(
    () => ({ mobile: mobile ?? measured.mobile, compact: measured.compact }),
    [mobile, measured],
  )
  const jumpRef = React.useRef<Jump | null>(null)
  const register = React.useCallback((jump: Jump) => {
    jumpRef.current = jump
    return () => {
      if (jumpRef.current === jump) jumpRef.current = null
    }
  }, [])

  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const jump = () => {
      jumpRef.current?.()
      return jumpRef.current !== null
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (!ownsShortcut(root, event, pageShortcuts)) return
      if (runShortcut(root, event, jump)) event.preventDefault()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [pageShortcuts])

  React.useEffect(() => {
    const root = rootRef.current
    if (autoFocusComposer && root) focusIn(root, "chat-screen-composer", FIELD)
  }, [autoFocusComposer])

  const content = typeof composer === "function" ? composer(layout) : composer
  const main = (
    <ScreenMain
      header={header}
      banner={banner}
      composer={content}
      mobile={layout.mobile}
      register={register}
    >
      {children}
    </ScreenMain>
  )
  return (
    <ChatScreenContext.Provider value={layout}>
      <div
        ref={mergedRef}
        data-slot="chat-screen"
        data-mobile={layout.mobile || undefined}
        data-compact={layout.compact || undefined}
        className={cn(
          "relative isolate flex h-full min-h-0 w-full min-w-0 overflow-hidden bg-background text-sm text-foreground",
          className,
        )}
        {...props}
      >
        {panel ? (
          <SidePanelLayout panel={panel} {...panelLayout}>
            {main}
          </SidePanelLayout>
        ) : (
          main
        )}
      </div>
    </ChatScreenContext.Provider>
  )
}

export type { ChatScreenLayout, ChatScreenProps }
export { ChatScreen, useChatScreenJump, useChatScreenLayout }
