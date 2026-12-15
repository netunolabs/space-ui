import { MentionPill } from "@/components/ui/ai-chat/mention-pill"
import {
  UserMessage,
  UserMessageActions,
} from "@/components/ui/ai-chat/user-message"

const sent =
  "Revisa a legenda do @post:Carrossel Kit Natal com o @arquivo:guia-da-marca-2026.pdf antes de mandar para a @pessoa:Marina Costa."

export default function UserMessageWithMentions() {
  return (
    <UserMessage
      className="w-full max-w-xl"
      text={sent}
      actions={<UserMessageActions reveal="always" text={sent} />}
    >
      Revisa a legenda do{" "}
      <MentionPill
        kind="post"
        platform="instagram"
        label="Carrossel Kit Natal"
        href="#post-carrossel-kit-natal"
      />{" "}
      com o{" "}
      <MentionPill
        kind="file"
        label="guia-da-marca-2026.pdf"
        href="#guia-da-marca"
      />{" "}
      antes de mandar para a <MentionPill kind="person" label="Marina Costa" />.
    </UserMessage>
  )
}
