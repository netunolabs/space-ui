import { IconCalendarCheck, IconCalendarPlus } from "@tabler/icons-react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import {
  type CalendarMove,
  type CalendarPost,
  ContentCalendar,
} from "@/components/ui/ai-chat/content-calendar"
import {
  PlanReview,
  type PlanStatus,
} from "@/components/ui/ai-chat/plan-review"
import { PostPreview } from "@/components/ui/ai-chat/post-preview"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"
import { StepsSummary } from "@/components/ui/ai-chat/steps-summary"
import { TurnSummary } from "@/components/ui/ai-chat/turn-summary"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

export const AGENT = "Social media"

const NOW = "2026-12-22T09:40:00-03:00"

const planner = { name: AGENT, hue: "saturno" as const }

const deckPhotos = [
  {
    src: "/scenery/calm-sea.jpg",
    alt: "Mar parado no fim da tarde, com um veleiro perto do horizonte",
  },
  {
    src: "/scenery/natural-arch.jpg",
    alt: "Arco de pedra sobre a água azul, visto da trilha da pousada",
  },
]

export const firstWeek: CalendarPost[] = [
  {
    id: "ceia",
    date: "2026-12-28",
    time: "19:00",
    platform: "instagram",
    title: "Stories da ceia sendo montada",
    agent: planner,
  },
  {
    id: "deque",
    date: "2026-12-29",
    time: "18:30",
    platform: "instagram",
    title: "Carrossel Réveillon no deque",
    image: deckPhotos[0],
    caption: "Duas fotos do deque ao pôr do sol e o link de reserva na bio.",
    agent: planner,
  },
  {
    id: "bonete",
    date: "2026-12-30",
    time: "08:00",
    platform: "tiktok",
    title: "Trilha até a praia do Bonete",
    agent: planner,
  },
  {
    id: "quartos",
    date: "2026-12-30",
    time: "20:00",
    platform: "instagram",
    title: "Últimos 3 quartos livres",
    agent: planner,
  },
  {
    id: "virada",
    date: "2026-12-31",
    time: "12:00",
    platform: "instagram",
    title: "Contagem para a virada",
    agent: planner,
  },
  {
    id: "fogos",
    date: "2027-01-01",
    time: "11:00",
    platform: "tiktok",
    title: "Os fogos vistos do deque",
    agent: planner,
  },
  {
    id: "cafe",
    date: "2027-01-02",
    time: "09:00",
    platform: "facebook",
    title: "Café da manhã de Ano Novo",
    status: "existing",
  },
]

const deckCaption =
  "A virada mais bonita de Ilhabela é vista do nosso deque: ceia à beira-mar, música ao vivo e o mar inteiro para os fogos. Restam 3 quartos, reserve pelo link da bio. #Ilhabela #Reveillon2027"

type PlanTurnProps = {
  posts: CalendarPost[]
  status: PlanStatus
  planOpen: boolean
  onPlanOpenChange: (open: boolean) => void
  onMove: (post: CalendarPost, to: CalendarMove) => void
  onRemove: (post: CalendarPost) => void
  onApprove: () => void
  onAdjust: () => void
}

const announcements: Partial<Record<PlanStatus, string>> = {
  approved: "Plano aprovado. Os posts da semana foram agendados.",
  adjusting: "Escreva no campo de mensagem o que mudar no plano.",
}

export function PlanTurn(props: PlanTurnProps) {
  const { posts, status } = props
  const planned = posts.filter((post) => post.status !== "existing").length
  const deck = posts.find((post) => post.id === "deque")
  const approved = status === "approved"
  return (
    <>
      <UserMessage
        headingLevel={2}
        text="Monta os posts da semana do Réveillon? Ainda temos 3 quartos livres e quero mostrar a festa no deque."
      />
      <TurnSummary duration={52}>
        <StepsSummary
          segments={[
            { verb: "Leu", object: "o alcance dos posts de dezembro" },
            { verb: "Conferiu", object: "as reservas da virada" },
          ]}
        />
        <WorkRow
          icon={IconCalendarPlus}
          verb="Montou"
          object="o calendário de 28 dez a 3 jan"
          duration={19}
        />
      </TurnSummary>
      <AgentMessage agentName={AGENT} hue="saturno" headingLevel={2}>
        <p>
          Montei seis posts para a semana da virada, nos horários em que seus
          seguidores mais abrem o app. Arraste um post para outro dia, ou use as
          setas, se quiser mudar.
        </p>
        <ContentCalendar
          posts={posts}
          weekStart="2026-12-28"
          defaultView="week"
          headingLevel={3}
          onMove={props.onMove}
          onRemove={approved ? undefined : props.onRemove}
        />
        <p>
          O carrossel de terça é o que mais deve puxar reserva. A legenda já
          está pronta, e dá para editar aqui mesmo:
        </p>
        <PostPreview
          handle="pousadamarealta"
          media={deckPhotos}
          formats={["carousel", "stories"]}
          defaultCaption={deckCaption}
          status={approved ? "scheduled" : "draft"}
          scheduledAt={deck && `${deck.date}T${deck.time}:00-03:00`}
          bestTime="ter, 18h30"
          now={NOW}
          className="max-w-72"
        />
        <PlanReview
          status={status}
          open={props.planOpen}
          onOpenChange={props.onPlanOpenChange}
          summary={`Semana do Réveillon, ${planned} posts`}
          title="Posso agendar a semana assim?"
          planLabel="Plano da semana"
          impact={`Vai agendar ${planned} posts no Instagram e no TikTok. Nenhum é impulsionado.`}
          announcement={announcements[status]}
          onApprove={props.onApprove}
          onAdjust={props.onAdjust}
          resolution={
            <>
              <ApprovalRecord
                status="approved"
                action="agendar os posts da semana"
              />
              <WorkRow
                icon={IconCalendarCheck}
                verb="Agendou"
                object={`${planned} posts de 28 dez a 3 jan`}
              />
            </>
          }
        >
          <ChatProse>
            <ol>
              <li>Seg e qua: bastidores, para quem ainda está decidindo</li>
              <li>Ter: o carrossel do deque, com o link de reserva</li>
              <li>
                Qui e sex: a contagem e os fogos, no Instagram e no TikTok
              </li>
            </ol>
          </ChatProse>
        </PlanReview>
      </AgentMessage>
    </>
  )
}
