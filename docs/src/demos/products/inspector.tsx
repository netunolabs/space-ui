import { IconMenu2 } from "@tabler/icons-react"
import {
  type ReactNode,
  type RefObject,
  useLayoutEffect,
  useRef,
  useState,
} from "react"

import { IconAction } from "@/components/ui/ai-chat/icon-action"
import type { SidePanelLayoutProps } from "@/components/ui/ai-chat/side-panel"
import { AppShell, AppShellMain } from "@/components/ui/app/app-shell"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerContent } from "@/components/ui/drawer"
import { InspectorChat } from "./inspector.chat"
import { InspectorPanel } from "./inspector.panel"
import { InspectorSidebar } from "./inspector.sidebar"
import { useInspector } from "./inspector.state"

type Frame = "narrow" | "compact" | "medium" | "wide"

function frameOf(width: number): Frame {
  if (width < 520) return "narrow"
  if (width < 620) return "compact"
  return width < 960 ? "medium" : "wide"
}

/* The frame decides, not the window: on a wide page the demo is still a small one. */
function useFrame(ref: RefObject<HTMLElement | null>) {
  const [frame, setFrame] = useState<Frame>("medium")
  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const measure = () => setFrame(frameOf(node.offsetWidth))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref])
  return frame
}

type PanelLayout = Omit<SidePanelLayoutProps, "children" | "panel">

/* Docked, the panel starts open; over the chat, it waits to be asked for. */
function usePanel(frame: Frame) {
  const [docked, setDocked] = useState(true)
  const [drawn, setDrawn] = useState(false)
  const drawer = frame === "narrow"
  const onOpenChange = drawer ? setDrawn : setDocked
  const layout: PanelLayout = {
    open: drawer ? drawn : docked,
    onOpenChange,
    presentation: drawer ? "drawer" : "inline",
    defaultSize: frame === "wide" ? 38 : 52,
    minSize: "210px",
  }
  return { drawer, layout, show: () => onOpenChange(true) }
}

type NoResponseProps = {
  /** The button that opens the menu, when it isn't beside the page. */
  leading?: ReactNode
  name?: string
  checking: boolean
  onCheck: () => void
}

function NoResponse({ leading, name, checking, onCheck }: NoResponseProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      {leading && (
        <div className="flex h-12 shrink-0 items-center border-b px-2.5">
          {leading}
        </div>
      )}
      <div className="m-auto flex max-w-64 flex-col items-center gap-3 p-4 text-center">
        <div role="status">
          <h2 className="font-medium">
            {checking ? `Checking ${name}` : `${name} isn't responding`}
          </h2>
          <p className="mt-1 text-[13px] text-pretty text-muted-foreground">
            Its agents show up in the menu when it responds.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={checking}
          focusableWhenDisabled
          onClick={onCheck}
        >
          Try again
        </Button>
      </div>
    </div>
  )
}

export default function InspectorProduct() {
  const inspector = useInspector()
  const root = useRef<HTMLDivElement>(null)
  const frame = useFrame(root)
  const panel = usePanel(frame)
  const menuDrawer = frame === "narrow" || frame === "compact"
  const [menuOpen, setMenuOpen] = useState(false)
  const { agent, open, online, environments, environmentId } = inspector

  const sidebar = (className: string) => (
    <InspectorSidebar
      inspector={inspector}
      onNavigate={() => setMenuOpen(false)}
      className={className}
    />
  )
  const menuButton = menuDrawer ? (
    <IconAction
      label="Open the menu"
      icon={IconMenu2}
      side="bottom"
      onClick={() => setMenuOpen(true)}
    />
  ) : undefined

  return (
    <AppShell ref={root}>
      {menuDrawer ? (
        <Drawer side="left" open={menuOpen} onOpenChange={setMenuOpen}>
          <DrawerContent
            aria-label="Menu"
            className="p-0 data-[side=left]:w-65"
          >
            {sidebar("w-full border-e-0")}
          </DrawerContent>
        </Drawer>
      ) : (
        sidebar(frame === "medium" ? "w-44" : "")
      )}
      {/* The docs page has its own main; in an app, leave out `render`. */}
      <AppShellMain render={<div />}>
        {online ? (
          <InspectorChat
            conversation={open}
            agent={agent}
            inspected={inspector.inspected}
            onInspect={(id) => {
              inspector.inspect(id)
              panel.show()
            }}
            draft={inspector.draft}
            onDraftChange={inspector.setDraft}
            onSend={inspector.send}
            onStop={inspector.stop}
            leading={menuButton}
            panel={
              <InspectorPanel
                turn={inspector.inspected}
                agentName={agent.name}
                drawer={panel.drawer}
              />
            }
            panelLayout={panel.layout}
          />
        ) : (
          <NoResponse
            leading={menuButton}
            name={environments.find(({ id }) => id === environmentId)?.label}
            checking={inspector.checking}
            onCheck={inspector.checkAgain}
          />
        )}
      </AppShellMain>
    </AppShell>
  )
}
