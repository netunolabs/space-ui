import { cn } from "cn"
import { type KeyboardEvent, useRef, useState } from "react"

import { AppShell, AppShellMain } from "@/components/ui/app/app-shell"
import { Button } from "@/components/ui/button"
import { ConversationChat } from "./workspace.chat"
import { type Section, WorkspaceRail } from "./workspace.rail"
import { ConversationSearch } from "./workspace.search"
import { ConversationSidebar } from "./workspace.sidebar"
import { useWorkspace } from "./workspace.state"

function OtherPage({ name, onLeave }: { name: string; onLeave: () => void }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <h2 className="flex h-11 shrink-0 items-center border-b px-4 font-medium">
        {name}
      </h2>
      <div className="m-auto flex flex-col items-center gap-3 p-4 text-center text-muted-foreground">
        <p>This demo only has the Conversations page.</p>
        <Button variant="outline" size="sm" onClick={onLeave}>
          Back to Conversations
        </Button>
      </div>
    </div>
  )
}

/* On a narrow frame, the list and the open conversation take turns. */
function ConversationsPage({
  workspace,
}: {
  workspace: ReturnType<typeof useWorkspace>
}) {
  const [reading, setReading] = useState(false)
  const [searching, setSearching] = useState(false)
  const page = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLButtonElement>(null)

  /* The focused control leaves the screen on a narrow frame; on a wide one, the hidden target ignores the focus. */
  function read() {
    setReading(true)
    requestAnimationFrame(() => back.current?.focus())
  }

  function open(id: string) {
    workspace.open(id)
    read()
  }

  function leave() {
    setReading(false)
    requestAnimationFrame(() =>
      page.current?.querySelector<HTMLElement>("[aria-current=page]")?.focus(),
    )
  }

  /* Only with the focus in here: outside, ⌘/Ctrl K belongs to the search of the docs. */
  function onKeyDown(event: KeyboardEvent) {
    const mod = event.metaKey || event.ctrlKey
    if (!mod || event.key.toLowerCase() !== "k") return
    event.preventDefault()
    event.stopPropagation()
    setSearching(true)
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: only catches a shortcut on its way up from the controls inside.
    <div ref={page} onKeyDown={onKeyDown} className="flex min-w-0 flex-1">
      <ConversationSidebar
        conversations={workspace.conversations}
        currentId={workspace.current.id}
        onOpen={open}
        onSearch={() => setSearching(true)}
        onCreate={() => {
          workspace.create()
          read()
        }}
        className={cn(
          "@max-xl/app:w-auto @max-xl/app:flex-1 @max-xl/app:border-e-0",
          reading && "@max-xl/app:hidden",
        )}
      />
      <div className={cn("min-w-0 flex-1", !reading && "@max-xl/app:hidden")}>
        <ConversationChat
          conversation={workspace.current}
          onSend={workspace.send}
          onToggleFavorite={workspace.toggleFavorite}
          onBack={leave}
          backRef={back}
        />
      </div>
      <ConversationSearch
        open={searching}
        onOpenChange={setSearching}
        conversations={workspace.conversations}
        onPick={(id) => {
          setSearching(false)
          open(id)
        }}
      />
    </div>
  )
}

export default function WorkspaceProduct() {
  const [section, setSection] = useState<Section>("Conversations")
  const workspace = useWorkspace()
  const shell = useRef<HTMLDivElement>(null)

  /* The button that had the focus unmounts: the current conversation takes it. */
  function backToConversations() {
    setSection("Conversations")
    requestAnimationFrame(() =>
      shell.current
        ?.querySelector<HTMLElement>(
          "[data-slot=app-shell-main] [aria-current=page]",
        )
        ?.focus(),
    )
  }

  return (
    <AppShell ref={shell}>
      <WorkspaceRail section={section} onSectionChange={setSection} />
      {/* The docs page has its own main; in an app, leave out `render`. */}
      <AppShellMain render={<div />} className="@container/app">
        {section === "Conversations" ? (
          <ConversationsPage workspace={workspace} />
        ) : (
          <OtherPage name={section} onLeave={backToConversations} />
        )}
      </AppShellMain>
    </AppShell>
  )
}
