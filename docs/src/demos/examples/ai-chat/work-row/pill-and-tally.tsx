import {
  IconBrandInstagram,
  IconLock,
  IconMessageReply,
} from "@tabler/icons-react"

import {
  WorkRow,
  WorkRowLines,
  WorkRowPill,
} from "@/components/ui/ai-chat/work-row"

const replies = [
  { to: "@bia.rezende", text: "It will! We ship within 2 business days." },
  {
    to: "@lari.moura",
    text: "There's a fragrance-free version on the website.",
  },
  { to: "@dani_paiva", text: "Thank you! The serum comes with the kit." },
]

export default function WorkRowPillAndTally() {
  return (
    <div className="grid w-full max-w-xl">
      <WorkRow
        icon={IconMessageReply}
        verb="Replied to the comments on the"
        object={
          <WorkRowPill>
            <IconBrandInstagram aria-hidden="true" />
            Night routine Reel
          </WorkRowPill>
        }
        tally="12 of 15"
        title="Replied to the comments on the Night routine Reel, 12 of 15"
        duration={41}
      >
        <WorkRowLines>
          {replies.map((reply) => (
            <p key={reply.to}>
              <b>{reply.to}</b>: {reply.text}
            </p>
          ))}
        </WorkRowLines>
      </WorkRow>
      <WorkRow
        icon={IconLock}
        verb="Waiting for approval to publish the"
        object={
          <WorkRowPill>
            <IconBrandInstagram aria-hidden="true" />
            Holiday countdown Story
          </WorkRowPill>
        }
        tally="3 screens"
        title="Waiting for approval to publish the Holiday countdown Story, 3 screens"
        status="waiting"
      />
    </div>
  )
}
