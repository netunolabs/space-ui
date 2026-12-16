import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import { CopyBlock } from "@/components/ui/ai-chat/copy-block"
import { MentionPill } from "@/components/ui/ai-chat/mention-pill"

const replyToComments =
  "Hi! The Holiday Kit arrives within 2 business days in the state capitals and already comes gift-wrapped. Any questions, send us a DM 💛"

export default function MessageMarkdownWithKitComponents() {
  return (
    <ChatProse className="w-full max-w-xl">
      <h3>Plan for the last week before the holidays</h3>
      <p>
        I gathered what{" "}
        <MentionPill kind="campaign" label="Holiday 2026" status="active" />{" "}
        still needs, in order of urgency:
      </p>
      <ol>
        <li>
          <strong>Today:</strong> reply to the 38 comments asking about delivery
          time.
        </li>
        <li>
          <strong>Wednesday:</strong> post the gift-wrapping Reels with the
          trending audio.
        </li>
        <li>
          <strong>Friday:</strong> swap the free shipping ad for the in-store
          pickup one.
        </li>
      </ol>
      <hr />
      <h4>Reply to the comments about delivery time</h4>
      <CopyBlock label="Reply" text={replyToComments} />
    </ChatProse>
  )
}
