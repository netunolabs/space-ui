import { useState } from "react"

import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"
import { ItemList, ItemRow } from "@/components/ui/app/item-list"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

export default function ItemListReplyBelow() {
  const [replying, setReplying] = useState(false)

  return (
    <ItemList aria-label="Messages" className="w-full max-w-md">
      <ItemRow
        media={<PersonAvatar name="Ana Ribeiro" size={32} />}
        title="Ana Ribeiro"
        note="14:32"
        detail="Can we move the launch to Thursday?"
        action={
          <Button
            size="compact"
            variant="outline"
            aria-expanded={replying}
            onClick={() => setReplying((now) => !now)}
          >
            {replying ? "Cancel" : "Reply"}
          </Button>
        }
      >
        {replying && (
          <div className="pr-3 pb-2 pl-14">
            <Textarea aria-label="Reply to Ana Ribeiro" rows={2} />
          </div>
        )}
      </ItemRow>
    </ItemList>
  )
}
