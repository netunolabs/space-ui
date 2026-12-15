import { IconBrandInstagram, IconCalendarTime } from "@tabler/icons-react"

import { StepsSummary } from "@/components/ui/ai-chat/steps-summary"
import { WorkRow, WorkRowLines } from "@/components/ui/ai-chat/work-row"

const scheduled = [
  { post: "carrossel Guia de presentes", when: "seg, 15 dez" },
  { post: "Reels Embrulho em 1 minuto", when: "qua, 17 dez" },
  { post: "post Últimos dias de frete grátis", when: "sex, 19 dez" },
]

export default function StepsSummaryFailed() {
  return (
    <StepsSummary
      className="w-full max-w-xl"
      status="error"
      failed={1}
      segments={[
        { verb: "Agendou", object: "3 posts" },
        { verb: "Publicou", object: "2 Stories" },
      ]}
    >
      {scheduled.map((item) => (
        <WorkRow
          key={item.post}
          icon={IconCalendarTime}
          verb="Agendou o"
          object={`${item.post} para ${item.when}`}
          duration={2}
        />
      ))}
      <WorkRow
        icon={IconBrandInstagram}
        verb="Publicou o"
        object="Story Contagem para o Natal"
        duration={4}
      />
      <WorkRow
        icon={IconBrandInstagram}
        verb="Publicar o"
        object="Story Bastidores da fábrica"
        status="error"
        duration={6}
      >
        <WorkRowLines>
          <p>
            O Instagram recusou o vídeo: ele tem 75 segundos, e o Story aceita
            até 60.
          </p>
        </WorkRowLines>
      </WorkRow>
    </StepsSummary>
  )
}
