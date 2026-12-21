import { IconSearch } from "@tabler/icons-react"
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@ui-sdk/react/command"

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { ConversationMark } from "./workspace.avatars"
import { aboutOf, type Conversation, nameOf } from "./workspace.data"

type ConversationSearchProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  conversations: Conversation[]
  onPick: (id: string) => void
}

export function ConversationSearch({
  open,
  onOpenChange,
  conversations,
  onPick,
}: ConversationSearchProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => onOpenChange(next)}>
      <DialogContent
        showCloseButton={false}
        className="mt-[12vh] mb-auto flex max-h-[min(26rem,76dvh)] w-[min(32rem,calc(100%-2rem))] flex-col gap-0 overflow-hidden border-0 p-0 shadow-popover"
      >
        <DialogTitle className="sr-only">Search conversations</DialogTitle>
        <Command
          filter="contains"
          autoHighlight
          onAction={onPick}
          className="flex min-h-0 flex-1 flex-col text-[13px] font-medium"
        >
          <div className="flex h-12 shrink-0 items-center gap-2.5 border-b px-4.5">
            <IconSearch aria-hidden="true" className="size-4.5 text-icon" />
            <CommandInput
              aria-label="Search conversations"
              placeholder="Search conversations"
              className="h-full min-w-0 flex-1 bg-transparent text-sm font-normal outline-none placeholder:text-faint-foreground"
            />
          </div>
          <CommandEmpty className="px-4.5 py-4 font-normal text-muted-foreground empty:hidden">
            No conversation with that name
          </CommandEmpty>
          <CommandList className="min-h-0 flex-1 overflow-y-auto p-2 empty:hidden">
            {conversations.map((conversation) => (
              <CommandItem
                key={conversation.id}
                value={conversation.id}
                label={nameOf(conversation)}
                className="flex h-9 cursor-pointer items-center gap-2 rounded-[9px] px-2.5 outline-none select-none data-highlighted:bg-foreground/6"
              >
                <ConversationMark conversation={conversation} size={20} />
                <span className="shrink-0">{nameOf(conversation)}</span>
                <span className="ml-auto min-w-0 truncate pl-4 text-xs font-normal text-muted-foreground">
                  {aboutOf(conversation)}
                </span>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
