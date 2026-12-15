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
  { to: "@bia.rezende", text: "Chega sim, enviamos em até 2 dias úteis!" },
  { to: "@lari.moura", text: "Tem a versão sem fragrância no site." },
  { to: "@dani_paiva", text: "Obrigada! O sérum vai junto no kit." },
]

export default function WorkRowPillAndTally() {
  return (
    <div className="grid w-full max-w-xl">
      <WorkRow
        icon={IconMessageReply}
        verb="Respondeu os comentários do"
        object={
          <WorkRowPill>
            <IconBrandInstagram aria-hidden="true" />
            Reels Rotina da noite
          </WorkRowPill>
        }
        tally="12 de 15"
        title="Respondeu os comentários do Reels Rotina da noite, 12 de 15"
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
        verb="Aguardando aprovação para publicar o"
        object={
          <WorkRowPill>
            <IconBrandInstagram aria-hidden="true" />
            Story Contagem para o Natal
          </WorkRowPill>
        }
        tally="3 telas"
        title="Aguardando aprovação para publicar o Story Contagem para o Natal, 3 telas"
        status="waiting"
      />
    </div>
  )
}
