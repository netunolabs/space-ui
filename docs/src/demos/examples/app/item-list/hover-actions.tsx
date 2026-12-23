import { IconCheck } from "@tabler/icons-react"
import { useState } from "react"

import { IconAction } from "@/components/ui/ai-chat/icon-action"
import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"
import { ItemList, ItemRow } from "@/components/ui/app/item-list"
import { EmptyState } from "@/components/ui/empty-state"

const messages = [
  { name: "Ana Ribeiro", text: "Can we move the launch to Thursday?" },
  { name: "Leo Martins", text: "The photos are in the folder." },
]

export default function ItemListHoverActions() {
  const [unread, setUnread] = useState(messages)

  if (unread.length === 0) return <EmptyState title="You are all caught up" />

  return (
    <ItemList title="Unread" className="w-full max-w-md">
      {unread.map(({ name, text }) => (
        <ItemRow
          key={name}
          media={<PersonAvatar name={name} size={32} />}
          title={name}
          detail={text}
          onOpen={() => undefined}
          hoverAction={
            <IconAction
              label={`Mark ${name} as read`}
              icon={IconCheck}
              onClick={() =>
                setUnread((now) => now.filter((item) => item.name !== name))
              }
            />
          }
        />
      ))}
    </ItemList>
  )
}
