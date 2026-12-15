import { IconMessageCircle } from "@tabler/icons-react"

import { DetailBox } from "@/components/ui/ai-chat/detail-box"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

const comments = [
  { user: "@ana.souza", text: "Amei o kit! Chega antes do dia 24?" },
  { user: "@carol.mendes", text: "Comprei pra minha mãe, ela vai amar" },
  { user: "@julia_f", text: "Tem versão sem perfume?" },
  { user: "@bruna.lima", text: "O sérum é o mesmo do kit de novembro?" },
  { user: "@patricia.r", text: "Achei caro pelo tamanho" },
  { user: "@mari.costa", text: "Que embalagem linda!" },
  { user: "@lu.andrade", text: "Frete grátis pra Recife?" },
  { user: "@fernanda.s", text: "Já pedi o meu, chegou em 2 dias" },
  { user: "@rafa.oliveira", text: "Dá pra trocar o hidratante pelo protetor?" },
  { user: "@thais.m", text: "Melhor presente de amigo secreto" },
  { user: "@gabi.nunes", text: "Vocês entregam em Portugal?" },
  { user: "@leticia.p", text: "O cupom NATAL10 vale no kit?" },
  { user: "@camila.t", text: "Usei a semana toda, pele outra" },
  { user: "@isa.rocha", text: "Tem no site ou só no app?" },
]

const total = 148

export default function DetailBoxDemo() {
  return (
    <WorkRow
      className="w-full max-w-xl"
      icon={IconMessageCircle}
      verb="Leu"
      object={`${total} comentários do post de Natal`}
      duration={9}
      nested={false}
      defaultOpen
    >
      <DetailBox size="summary" nested label="Comentários lidos">
        <ul className="grid text-[13px] leading-5 text-muted-foreground">
          {comments.map((comment) => (
            <li key={comment.user} className="flex min-w-0 gap-2 py-0.5">
              <span className="shrink-0 font-medium text-foreground">
                {comment.user}
              </span>
              <span className="min-w-0">{comment.text}</span>
            </li>
          ))}
          <li className="py-0.5 text-xs leading-5 text-faint-foreground">
            e mais {total - comments.length} comentários
          </li>
        </ul>
      </DetailBox>
    </WorkRow>
  )
}
