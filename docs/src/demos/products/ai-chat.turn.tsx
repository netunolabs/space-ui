import { IconBrandInstagram, IconTargetArrow } from "@tabler/icons-react"

import {
  ActionApproval,
  type ApprovalChoice,
  ApprovalPost,
  type ApprovalStatus,
} from "@/components/ui/ai-chat/action-approval"
import { ActionReceipt } from "@/components/ui/ai-chat/action-receipt"
import {
  AgentMessage,
  AgentMessageActions,
} from "@/components/ui/ai-chat/agent-message"
import {
  type MetricStat,
  MetricsBlock,
} from "@/components/ui/ai-chat/metrics-block"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"
import { StepsSummary } from "@/components/ui/ai-chat/steps-summary"
import { TurnSummary } from "@/components/ui/ai-chat/turn-summary"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

export const NOW = "2026-12-10T16:05:00-03:00"

const week: MetricStat[] = [
  {
    label: "Investido",
    value: 3150,
    previous: 2980,
    kind: "currency",
    exact: "R$ 3.150,00 de 3 a 9 dez",
  },
  {
    label: "Compras",
    value: 214,
    previous: 167,
    kind: "number",
    better: "up",
  },
  {
    label: "Custo por compra",
    value: 14.72,
    previous: 17.84,
    kind: "currency-cents",
    better: "down",
    definition: "Custo por compra: o investido dividido pelas compras.",
  },
  {
    label: "Retorno",
    value: 4.2,
    previous: 3.6,
    kind: "number",
    better: "up",
    change: "absolute",
    exact: "R$ 4,20 de receita para cada R$ 1",
  },
]

const intro =
  "A semana fechou melhor que a anterior: mais compras e um custo por compra 17% menor. O remarketing de carrinho puxou o resultado."

const ad = {
  src: "/scenery/calm-sea.jpg",
  alt: "Mar calmo ao entardecer com um veleiro ao longe",
}

type OpeningTurnProps = {
  approval: ApprovalStatus
  choice?: ApprovalChoice
  activatedAt?: string
  onApprove: () => void
  onDeny: () => void
}

export function OpeningTurn({
  approval,
  choice,
  activatedAt,
  onApprove,
  onDeny,
}: OpeningTurnProps) {
  return (
    <>
      <UserMessage
        headingLevel={2}
        text="Como foram os anúncios do Natal nesta semana? Se der para vender mais, me propõe o próximo passo."
      />
      <TurnSummary duration={41}>
        <StepsSummary
          segments={[
            { verb: "Consultou", object: "3 campanhas no Meta Ads" },
            { verb: "Comparou", object: "com a semana passada" },
          ]}
        />
        <WorkRow
          icon={IconTargetArrow}
          verb="Montou"
          object="um anúncio de frete grátis"
          duration={12}
        />
      </TurnSummary>
      <AgentMessage
        agentName="Mídia paga"
        hue="mare"
        headingLevel={2}
        actions={
          <AgentMessageActions
            reveal="always"
            text={intro}
            time={NOW}
            now={NOW}
          />
        }
      >
        <p>{intro}</p>
        <MetricsBlock
          title="Natal 2026 · 3 a 9 dez"
          platforms={["meta"]}
          stats={week}
          updatedAt="2026-12-10T15:40:00-03:00"
          now={NOW}
        />
        <p>
          Para aproveitar, montei um anúncio de frete grátis para quem deixou o
          carrinho. Ele só entra no ar com a sua aprovação:
        </p>
        <ActionApproval
          status={approval}
          choice={choice}
          summary="Ativar o anúncio de frete grátis"
          title="Ativar o anúncio no Meta Ads com R$ 150 por dia"
          audience="Para 38 mil pessoas que deixaram o carrinho"
          approveLabel="Ativar anúncio"
          denyLabel="Agora não"
          onApprove={onApprove}
          onDeny={onDeny}
          announcement={
            approval === "approved" ? "Anúncio ativado." : undefined
          }
          resolution={
            approval === "approved" ? (
              <>
                <ApprovalRecord status="approved" action="ativar o anúncio" />
                <ActionReceipt>
                  Anúncio no ar no Meta Ads às {activatedAt}
                </ActionReceipt>
              </>
            ) : (
              <ApprovalRecord status="rejected" action="ativar o anúncio" />
            )
          }
        >
          <ApprovalPost
            images={[ad]}
            icon={IconBrandInstagram}
            meta="@lumicosmeticos · Anúncio no feed e nos Stories"
            caption="Frete grátis no Kit Natal até domingo. O presente chega em 2 dias, já embrulhado."
          />
        </ActionApproval>
      </AgentMessage>
    </>
  )
}
