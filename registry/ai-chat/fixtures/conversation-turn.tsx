import { IconBrandInstagram, IconMessageCircle } from "@tabler/icons-react"
import * as React from "react"

import { sampleImages } from "../../.storybook/samples"
import {
  ActionApproval,
  ApprovalPost,
  type ApprovalStatus,
} from "../action-approval"
import { ActionReceipt } from "../action-receipt"
import { AgentMessage } from "../agent-message"
import { ChatTime } from "../chat-time"
import { MetricsBlock } from "../metrics-block"
import { NewMessagesDivider } from "../new-messages-divider"
import { PlatformQuery, PlatformQueryTable } from "../platform-query"
import { ReasoningRow } from "../reasoning-row"
import { ApprovalRecord, type ApprovalRecordStatus } from "../request-record"
import { StepsSummary } from "../steps-summary"
import { UserMessage, UserMessageActions } from "../user-message"
import { WebSearch } from "../web-search"
import { WorkRow } from "../work-row"
import { ScenePost, SceneReply } from "./chat-scene"
import {
  APPROVAL,
  CAROUSEL_STATS,
  EARLIER,
  NOW,
  QUERY_COLUMNS,
  QUERY_PARAMS,
  QUERY_ROWS,
  REASONING,
  REPLY,
  REQUEST,
  WEB_PAGE,
  WEB_QUERIES,
} from "./conversation-data"

type TimelineEntry =
  | { id: string; kind: "message"; text: string }
  | { id: string; kind: "receipt" }

const AGENT = "Community manager"

/* Ontem, o pedido de hoje e o divisor: o agente trabalhou enquanto a pessoa estava fora. */
function CaptionRequest() {
  return (
    <>
      <UserMessage text={EARLIER.question} />
      <AgentMessage agentName={AGENT}>
        <p>{EARLIER.answer}</p>
      </AgentMessage>
      <ChatTime
        date={EARLIER.at}
        format="relative"
        now={NOW}
        className="px-2"
      />
      <UserMessage
        text={REQUEST}
        actions={
          <UserMessageActions
            text={REQUEST}
            time="2026-12-10T14:20:00-03:00"
            now={NOW}
          />
        }
      />
      <NewMessagesDivider />
    </>
  )
}

const queryVerb = {
  running: "Consultando métricas no Instagram",
  done: "Consultou métricas no Instagram",
  failed: "Consultar métricas no Instagram",
}

function CaptionWork() {
  return (
    <>
      <WorkRow
        icon={IconMessageCircle}
        verb="Leu"
        object="48 comentários do post de ontem"
        duration={3}
      />
      <PlatformQuery
        platform="instagram"
        verb={queryVerb}
        object="@lumicosmeticos, últimos 30 dias"
        duration={4}
        params={QUERY_PARAMS}
        resultLabel="Resultado da consulta ao Instagram"
        result={
          <PlatformQueryTable
            label="Tabela: posts com mais alcance"
            columns={QUERY_COLUMNS}
            rows={QUERY_ROWS}
          />
        }
      />
      <StepsSummary
        segments={[
          {
            verb: { running: "Pesquisando", done: "Pesquisou" },
            object: "2 termos",
          },
          { verb: { running: "Abrindo", done: "Abriu" }, object: "1 página" },
        ]}
      >
        {WEB_QUERIES.map((query) => (
          <WebSearch key={query} query={query} duration={2} />
        ))}
        <WebSearch url={WEB_PAGE} duration={1} />
      </StepsSummary>
      <ReasoningRow duration={6}>
        <p>{REASONING}</p>
      </ReasoningRow>
    </>
  )
}

const replyText = [REPLY.intro, REPLY.post, ...REPLY.options, REPLY.close].join(
  "\n\n",
)

function CaptionReply() {
  return (
    <SceneReply agentName={AGENT} text={replyText}>
      <p>{REPLY.intro}</p>
      <MetricsBlock
        title="Carrosséis no Instagram"
        platforms={[]}
        stats={CAROUSEL_STATS}
        defaultPeriod="30d"
        now={NOW}
        updatedAt="2026-12-10T14:30:00-03:00"
        link={{ label: "Abrir no Instagram", href: "https://instagram.com/" }}
      />
      <p>{REPLY.post}</p>
      <ScenePost compact />
      <ol>
        {REPLY.options.map((option) => (
          <li key={option}>{option}</li>
        ))}
      </ol>
      <p>{REPLY.close}</p>
    </SceneReply>
  )
}

const recordStatus: Partial<Record<ApprovalStatus, ApprovalRecordStatus>> = {
  approved: "approved",
  declined: "rejected",
}

/* O pedido fica na conversa como registro; o que a pessoa disse depois entra embaixo, em ordem. */
function CaptionTurn({
  approval,
  timeline,
}: {
  approval: ApprovalStatus
  timeline: TimelineEntry[]
}) {
  return (
    <>
      <CaptionRequest />
      <CaptionWork />
      <CaptionReply />
      <ApprovalRecord
        status={recordStatus[approval] ?? "waiting"}
        action={APPROVAL.action}
      />
      {timeline.map((entry) =>
        entry.kind === "message" ? (
          <UserMessage key={entry.id} text={entry.text} />
        ) : (
          <ActionReceipt
            key={entry.id}
            meta="Aprovado por você"
            link={{ href: "https://instagram.com/", label: "Ver post" }}
            announce
          >
            Publicado no Instagram
          </ActionReceipt>
        ),
      )}
    </>
  )
}

const [, , , peak, , , , arch] = sampleImages

type CaptionApprovalProps = {
  status: ApprovalStatus
  defaultOpen: boolean
  onAnswer: (approved: boolean) => void
}

function CaptionApproval({
  status,
  defaultOpen,
  onAnswer,
}: CaptionApprovalProps) {
  const [choice, setChoice] = React.useState<"approve" | "deny">()
  return (
    <ActionApproval
      summary={APPROVAL.summary}
      title={APPROVAL.title}
      audience={APPROVAL.audience}
      approveLabel="Publicar 1 post"
      denyLabel="Não publicar"
      status={status}
      choice={choice}
      defaultOpen={defaultOpen}
      onApprove={() => {
        setChoice("approve")
        onAnswer(true)
      }}
      onDeny={() => {
        setChoice("deny")
        onAnswer(false)
      }}
    >
      <ApprovalPost
        images={[arch, peak]}
        icon={IconBrandInstagram}
        meta="@lumicosmeticos · Carrossel com 2 fotos"
        caption={APPROVAL.caption}
      />
    </ActionApproval>
  )
}

export type { TimelineEntry }
export { CaptionApproval, CaptionTurn }
