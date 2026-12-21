import { IconHash } from "@tabler/icons-react"
import { cn } from "cn"

import {
  AgentAvatar,
  type AgentHue,
  agentHueStyle,
} from "@/components/ui/ai-chat/agent-avatar"
import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"
import { type Conversation, type Member, memberOf } from "./workspace.data"

type MemberAvatarProps = { member: Member; size: 16 | 20 | 32 }

/** A person is a circle with initials, and an agent is a planet. */
export function MemberAvatar({ member, size }: MemberAvatarProps) {
  const { name, kind, hue } = member
  if (kind === "agent") return <AgentAvatar hue={hue} size={size} />
  return (
    <PersonAvatar
      name={name}
      hue={hue}
      size={size === 32 ? 28 : size}
      className={size === 32 ? "size-8" : undefined}
    />
  )
}

const tiles = {
  16: { square: "size-4 rounded-[4px]", icon: "size-2.5" },
  20: { square: "size-5 rounded-[5px]", icon: "size-3" },
}

function ChannelTile({ hue, size }: { hue: AgentHue; size: 16 | 20 }) {
  const { square, icon } = tiles[size]
  return (
    <span
      aria-hidden="true"
      style={agentHueStyle(hue)}
      className={cn(
        "grid shrink-0 place-items-center bg-[color-mix(in_oklab,var(--agent)_22%,var(--background))] text-[color-mix(in_oklab,var(--agent)_85%,var(--foreground))]",
        square,
      )}
    >
      <IconHash className={icon} stroke={3} />
    </span>
  )
}

type ConversationMarkProps = { conversation: Conversation; size?: 16 | 20 }

/** The channel's colored tile, or the face of the other member. */
export function ConversationMark({
  conversation: { channel, members },
  size = 16,
}: ConversationMarkProps) {
  return channel ? (
    <ChannelTile hue={channel.hue} size={size} />
  ) : (
    <MemberAvatar member={memberOf(members[0])} size={size} />
  )
}
