import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import { CopyBlock } from "@/components/ui/ai-chat/copy-block"
import { MentionPill } from "@/components/ui/ai-chat/mention-pill"

const replyToComments =
  "Oi! O Kit Natal chega em até 2 dias úteis nas capitais e já vai embrulhado. Qualquer dúvida, chama no direct 💛"

export default function MessageMarkdownWithKitComponents() {
  return (
    <ChatProse className="w-full max-w-xl">
      <h3>Plano para a última semana antes do Natal</h3>
      <p>
        Juntei o que a{" "}
        <MentionPill kind="campaign" label="Natal 2026" status="active" /> ainda
        precisa, em ordem de urgência:
      </p>
      <ol>
        <li>
          <strong>Hoje:</strong> responder os 38 comentários que perguntam o
          prazo.
        </li>
        <li>
          <strong>Quarta:</strong> subir o Reels de embrulho com o áudio em
          alta.
        </li>
        <li>
          <strong>Sexta:</strong> trocar o anúncio de frete grátis pelo de
          retirada na loja.
        </li>
      </ol>
      <hr />
      <h4>Resposta para os comentários de prazo</h4>
      <CopyBlock label="Resposta" text={replyToComments} />
    </ChatProse>
  )
}
