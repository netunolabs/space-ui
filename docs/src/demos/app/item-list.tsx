import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"
import { ItemList, ItemRow } from "@/components/ui/app/item-list"
import { Button } from "@/components/ui/button"

const open = () => undefined

export default function ItemListDemo() {
  return (
    <ItemList title="Waiting for you" className="w-full max-w-lg">
      <ItemRow
        media={<AgentAvatar hue="tide" size={32} />}
        title="Paid media"
        note="14:32"
        detail="Wants to move $400 from the search campaign to the carousel until Sunday."
        onOpen={open}
        action={<Button size="compact">Approve</Button>}
      />
      <ItemRow
        media={<PersonAvatar name="Ana Ribeiro" size={32} />}
        title="Ana Ribeiro"
        note="yesterday"
        detail="Can we move the launch to Thursday?"
        onOpen={open}
      />
    </ItemList>
  )
}
