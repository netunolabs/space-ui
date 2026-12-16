import { IconPhoto } from "@tabler/icons-react"

import { ChangeDiff } from "@/components/ui/ai-chat/change-diff"

export default function ChangeDiffDemo() {
  return (
    <ChangeDiff
      className="w-full max-w-xl"
      kind="text"
      verb={{
        running: "Changing the caption of the",
        done: "Changed the caption of the",
        failed: "Change the caption of the",
      }}
      object="Holiday Kit carousel"
      objectIcon={IconPhoto}
      tally={
        <>
          <span className="text-status-success-text">+2</span> hashtags
        </>
      }
      title="Changed the caption of the Holiday Kit carousel, plus 2 hashtags"
      defaultOpen
      text={{
        before: ["A gift ", { removed: "perfect for" }, " the ones you love."],
        after: [
          "A gift ",
          { added: "that cares for" },
          " the ones you love. ",
          { added: "#holidaygift #lumicosmetics" },
        ],
      }}
    />
  )
}
