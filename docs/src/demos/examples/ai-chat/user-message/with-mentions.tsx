import { MentionPill } from "@/components/ui/ai-chat/mention-pill"
import {
  UserMessage,
  UserMessageActions,
} from "@/components/ui/ai-chat/user-message"

const sent =
  "Review the caption of @post:Holiday Kit carousel against @file:brand-guide-2026.pdf before you send it to @person:Marina Costa."

export default function UserMessageWithMentions() {
  return (
    <UserMessage
      className="w-full max-w-xl"
      text={sent}
      actions={<UserMessageActions reveal="always" text={sent} />}
    >
      Review the caption of{" "}
      <MentionPill
        kind="post"
        platform="instagram"
        label="Holiday Kit carousel"
        href="#post-holiday-kit-carousel"
      />{" "}
      against{" "}
      <MentionPill
        kind="file"
        label="brand-guide-2026.pdf"
        href="#brand-guide"
      />{" "}
      before you send it to <MentionPill kind="person" label="Marina Costa" />.
    </UserMessage>
  )
}
