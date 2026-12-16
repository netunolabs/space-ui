"use client"

import * as React from "react"

import { Input } from "@/components/ui/input"

function RenameInput({
  title,
  onDone,
}: {
  title: string
  onDone: (value: string | undefined, returnFocus: boolean) => void
}) {
  const done = React.useRef(false)
  const ref = React.useCallback((input: HTMLInputElement | null) => {
    input?.focus()
    input?.select()
  }, [])
  const finish = (value: string | undefined, returnFocus: boolean) => {
    if (done.current) return
    done.current = true
    onDone(value, returnFocus)
  }
  return (
    <Input
      ref={ref}
      defaultValue={title}
      aria-label="Conversation name"
      className="ml-1 h-7 w-65 max-w-full min-w-0 rounded-md px-2 text-sm shadow-none md:text-sm"
      onKeyDown={(event) => {
        if (event.key === "Enter") finish(event.currentTarget.value, true)
        else if (event.key === "Escape") finish(undefined, true)
        else return
        event.preventDefault()
      }}
      onBlur={(event) => finish(event.currentTarget.value, false)}
    />
  )
}

type ConversationTitleProps = {
  title: string
  renamable: boolean
  renaming: boolean
  onRenamingChange: (renaming: boolean) => void
  onTitleChange: (title: string) => void
}

/* `flex-1` has a 0 basis: the title only gets the leftover space, and a long title never cuts the agent's name. */
const titleClass =
  "flex min-w-0 flex-1 items-center gap-1 text-muted-foreground"

/* Double-click, Enter or F2 rename. Enter saves and Esc cancels, with the focus back on the title. */
function ConversationTitle({
  title,
  renamable,
  renaming,
  onRenamingChange,
  onTitleChange,
}: ConversationTitleProps) {
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  const refocus = React.useRef(false)
  const hint = React.useId()
  React.useEffect(() => {
    if (renaming || !refocus.current) return
    refocus.current = false
    buttonRef.current?.focus()
  }, [renaming])
  const onDone = (value: string | undefined, returnFocus: boolean) => {
    const next = value?.trim()
    if (next && next !== title) onTitleChange(next)
    refocus.current = returnFocus
    onRenamingChange(false)
  }
  if (!renamable)
    return (
      <span className={titleClass}>
        <span aria-hidden="true">·</span>
        <span
          data-slot="conversation-title"
          title={title}
          className="min-w-0 truncate"
        >
          {title}
        </span>
      </span>
    )
  return (
    <span className={titleClass}>
      <span aria-hidden="true">·</span>
      {renaming ? (
        <RenameInput title={title} onDone={onDone} />
      ) : (
        <button
          ref={buttonRef}
          type="button"
          data-slot="conversation-title"
          title={title}
          aria-describedby={hint}
          className="min-w-0 truncate rounded-md outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
          onDoubleClick={() => onRenamingChange(true)}
          onKeyDown={(event) => {
            if (event.key !== "Enter" && event.key !== "F2") return
            event.preventDefault()
            onRenamingChange(true)
          }}
        >
          {title}
        </button>
      )}
      <span id={hint} className="sr-only">
        Double-click or press Enter to rename
      </span>
    </span>
  )
}

export type { ConversationTitleProps }
export { ConversationTitle }
