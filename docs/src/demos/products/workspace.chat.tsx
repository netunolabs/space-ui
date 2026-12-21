import {
  IconArrowLeft,
  IconAt,
  IconStar,
  IconStarFilled,
} from "@tabler/icons-react"
import { cn } from "cn"
import { Fragment, type RefObject, useRef, useState } from "react"

import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import { ChatScreen } from "@/components/ui/ai-chat/chat-screen"
import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import {
  type ComposerAttachment,
  ComposerAttachments,
} from "@/components/ui/ai-chat/composer-attachments"
import { ComposerMenu } from "@/components/ui/ai-chat/composer-menu"
import {
  ConversationColumn,
  type ConversationColumnApi,
} from "@/components/ui/ai-chat/conversation-column"
import { IconAction } from "@/components/ui/ai-chat/icon-action"
import { MentionPill } from "@/components/ui/ai-chat/mention-pill"
import {
  type FileAttachment,
  MessageAttachments,
} from "@/components/ui/ai-chat/message-attachments"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { StatusLabel } from "@/components/ui/ai-chat/status-label"
import { WorkingIndicator } from "@/components/ui/ai-chat/working-indicator"
import { ConversationMark, MemberAvatar } from "./workspace.avatars"
import {
  aboutOf,
  type Conversation,
  everyone,
  type Message,
  memberOf,
  nameOf,
} from "./workspace.data"

const mentions = new RegExp(`@(${everyone.map(({ name }) => name).join("|")})`)

/* Splitting by a pattern with a group leaves the mentioned names at the odd positions. */
function MessageText({ text }: { text: string }) {
  return text.split(mentions).map((part, index) => {
    const who = index % 2 && everyone.find(({ name }) => name === part)
    if (!who) return part
    return (
      <MentionPill key={index} kind={who.kind} label={part} hue={who.hue} />
    )
  })
}

function MessageLine({ message }: { message: Message }) {
  const author = memberOf(message.from)
  return (
    <article className="flex min-w-0 gap-3 rounded-lg px-2 py-1.5 hover:bg-surface-raised">
      <MemberAvatar member={author} size={32} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-[13px] leading-5">
          <h4 className="truncate font-medium">{author.name}</h4>
          {author.kind === "agent" && (
            <StatusLabel className="h-4 px-1 leading-4">Agent</StatusLabel>
          )}
          <time className="shrink-0 text-xs text-faint-foreground tabular-nums">
            {message.time}
          </time>
        </div>
        {message.text && (
          <ChatProse>
            <p className="whitespace-pre-wrap">
              <MessageText text={message.text} />
            </p>
          </ChatProse>
        )}
        <MessageAttachments from="agent" files={message.files} />
      </div>
    </article>
  )
}

function DayLine({ day }: { day: string }) {
  return (
    <h3 className="flex items-center gap-3 px-2 py-2 text-xs text-faint-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
      {day}
    </h3>
  )
}

function Members({
  conversation: { members },
}: {
  conversation: Conversation
}) {
  return (
    <p className="flex items-center gap-1 text-xs text-muted-foreground tabular-nums @max-md/app:hidden">
      <span aria-hidden="true" className="flex gap-0.5">
        {members.slice(0, 4).map((id) => (
          <MemberAvatar key={id} member={memberOf(id)} size={20} />
        ))}
      </span>
      {members.length + 1}
      <span className="sr-only"> members</span>
    </p>
  )
}

type HeaderProps = Pick<
  ConversationChatProps,
  "conversation" | "onToggleFavorite" | "onBack" | "backRef"
>

function Header({
  conversation,
  onToggleFavorite,
  onBack,
  backRef,
}: HeaderProps) {
  const { channel, favorite = false } = conversation
  return (
    <header className="flex h-11 min-w-0 shrink-0 items-center gap-2 border-b pr-[11.5px] pl-4 @max-xl/app:gap-1.5 @max-xl/app:pl-2.5">
      <IconAction
        ref={backRef}
        label="Back to conversations"
        icon={IconArrowLeft}
        side="bottom"
        onClick={onBack}
        className="@xl/app:hidden"
      />
      <ConversationMark conversation={conversation} size={20} />
      <h2 className="min-w-0 truncate font-medium">{nameOf(conversation)}</h2>
      <p
        className={cn(
          "min-w-0 flex-1 truncate text-muted-foreground @max-sm/app:invisible",
          channel && "@max-2xl/app:invisible",
        )}
      >
        {aboutOf(conversation)}
      </p>
      {channel && <Members conversation={conversation} />}
      <IconAction
        label="Favorite"
        icon={favorite ? IconStarFilled : IconStar}
        side="bottom"
        pressed={favorite}
        onPressedChange={onToggleFavorite}
        pressedStyle="icon"
      />
    </header>
  )
}

type MessageComposerProps = {
  label: string
  onSend: (text: string, files?: FileAttachment[]) => void
}

function MessageComposer({ label, onSend }: MessageComposerProps) {
  const composer = useRef<ComposerApi>(null)
  const [draft, setDraft] = useState("")
  const [files, setFiles] = useState<ComposerAttachment[]>([])
  const ready = draft.trim() !== "" || files.length > 0

  function send() {
    onSend(draft.trim(), files)
    setDraft("")
    setFiles([])
  }

  const attach = (added: File[]) =>
    setFiles((all) => [
      ...all,
      ...added.map(({ name }) => ({
        id: crypto.randomUUID(),
        name,
        kind: "file" as const,
      })),
    ])

  return (
    <Composer
      apiRef={composer}
      label={label}
      placeholder={`${label}…`}
      shortcut={null}
      value={draft}
      onValueChange={setDraft}
      canSubmit={ready}
      onSubmit={send}
      onFiles={attach}
      tray={
        files.length > 0 && (
          <ComposerAttachments
            items={files}
            onRemove={(id) =>
              setFiles((all) => all.filter((file) => file.id !== id))
            }
          />
        )
      }
      start={
        <>
          <ComposerMenu actions={["file", "media"]} />
          <IconAction
            label="Mention"
            icon={IconAt}
            onClick={() => composer.current?.insert("@")}
          />
        </>
      }
      end={<SendButton hasDraft={ready} onSend={send} />}
    />
  )
}

type ConversationChatProps = {
  conversation: Conversation
  onSend: (text: string, files?: FileAttachment[]) => void
  onToggleFavorite: () => void
  onBack: () => void
  /** The back button only shows at narrow widths. */
  backRef: RefObject<HTMLButtonElement | null>
}

export function ConversationChat({
  conversation,
  onSend,
  ...header
}: ConversationChatProps) {
  const column = useRef<ConversationColumnApi>(null)
  const { id, channel, messages, working = false } = conversation
  const name = nameOf(conversation)
  return (
    <ChatScreen
      // The docs page has other chats: off screen, ⌘/Ctrl L stays with the browser.
      pageShortcuts={false}
      header={<Header conversation={conversation} {...header} />}
      composer={
        <MessageComposer
          key={id}
          label={`Message ${name}`}
          onSend={(text, files) => {
            onSend(text, files)
            column.current?.scrollToBottom({ focus: false })
          }}
        />
      }
    >
      <ConversationColumn
        key={id}
        apiRef={column}
        label={channel ? `Messages in ${name}` : `Conversation with ${name}`}
        working={working}
        listClassName="gap-0.5"
      >
        {messages.length === 0 && (
          <p className="px-2 py-6 text-center text-muted-foreground">
            Write the first message.
          </p>
        )}
        {messages.map((message, index) => (
          <Fragment key={index}>
            {message.day !== messages[index - 1]?.day && (
              <DayLine day={message.day} />
            )}
            <MessageLine message={message} />
          </Fragment>
        ))}
        <WorkingIndicator
          visible={working}
          announcement={`${name} is working`}
        />
      </ConversationColumn>
    </ChatScreen>
  )
}
