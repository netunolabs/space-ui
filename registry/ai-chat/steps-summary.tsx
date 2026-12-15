"use client"

import type { Icon } from "@tabler/icons-react"
import * as React from "react"

import type { DateInput } from "./chat-format"
import { DetailBox } from "./detail-box"
import {
  verbFor,
  WorkRowDuration,
  WorkRowHeader,
  WorkRowIcon,
  WorkRowNested,
  WorkRowObject,
  WorkRowPanel,
  WorkRowRoot,
  type WorkRowStatus,
  WorkRowStatusText,
  WorkRowTitle,
  WorkRowVerb,
  type WorkVerb,
} from "./work-row"
import {
  hasContent,
  useWorkOpen,
  type WorkOpenProps,
  type WorkRootAttrs,
  workTitle,
} from "./work-row.helpers"

type StepSegment = { verb: WorkVerb; object?: React.ReactNode }

type StepsSummaryStatus = "running" | "done" | "error" | "waiting"

type CurrentStep = {
  icon?: Icon
  verb: string
  object?: string
  startedAt?: DateInput
}

type StepsSummaryProps = WorkRootAttrs &
  WorkOpenProps & {
    /** Os passos contados: { verb: { running: "Lendo", done: "Leu" }, object: "48 comentários" }. */
    segments: StepSegment[]
    status?: StepsSummaryStatus
    /** Quantos passos falharam: "(1 falhou)". O resumo com falha não apaga. */
    failed?: number
    /** Ao vivo, o passo atual no lugar da contagem: "Gerando imagem 2 de 4". */
    current?: CurrentStep
    now?: DateInput
    /** A caixa de 240px que acompanha o fim; sai sozinha quando algum passo tem detalhe próprio. */
    scroll?: boolean
    /** O texto inteiro do `title`; por padrão, os segmentos quando são texto. */
    title?: string
    /** As linhas de cada passo, sem recuo. */
    children?: React.ReactNode
  }

const upperFirst = (text: string) =>
  text.charAt(0).toLocaleUpperCase("pt-BR") + text.slice(1)

const lowerFirst = (text: string) =>
  text.charAt(0).toLocaleLowerCase("pt-BR") + text.slice(1)

function phrase(segments: StepSegment[], status: WorkRowStatus) {
  return segments.map(({ verb, object }, index) => {
    const word = verbFor(verb, status)
    return {
      verb: index === 0 ? upperFirst(word) : lowerFirst(word),
      object,
    }
  })
}

const failedText = (count: number) =>
  `${count} ${count === 1 ? "falhou" : "falharam"}`

function plainTitle(parts: ReturnType<typeof phrase>, failed: number) {
  const text = parts.map(({ verb, object }) => workTitle([verb, object]))
  return workTitle(text, failed > 0 ? failedText(failed) : undefined, ", ")
}

function Segments({ parts }: { parts: ReturnType<typeof phrase> }) {
  return parts.map(({ verb, object }, index) => (
    <React.Fragment key={`${index}:${verb}`}>
      {index > 0 && (
        <>
          <WorkRowVerb active={false}>,</WorkRowVerb>{" "}
        </>
      )}
      <WorkRowVerb>{verb}</WorkRowVerb>
      {object && (
        <>
          {" "}
          <WorkRowObject>{object}</WorkRowObject>
        </>
      )}
    </React.Fragment>
  ))
}

function CurrentHeader({ step, now }: { step: CurrentStep; now?: DateInput }) {
  return (
    <>
      {step.icon && <WorkRowIcon icon={step.icon} />}
      <WorkRowTitle title={workTitle([step.verb, step.object])}>
        <WorkRowVerb>{step.verb}</WorkRowVerb>
        {step.object && (
          <>
            {" "}
            <WorkRowObject>{step.object}</WorkRowObject>
          </>
        )}
      </WorkRowTitle>
      <WorkRowDuration startedAt={step.startedAt} now={now} />
    </>
  )
}

/* Junta passos parecidos numa linha contada, sem ícone. Ao vivo fica no presente e abre sozinho. */
function StepsSummary({
  segments,
  status = "done",
  failed = 0,
  current,
  now,
  scroll = true,
  title,
  open,
  defaultOpen,
  onOpenChange,
  children,
  ...props
}: StepsSummaryProps) {
  const running = status === "running"
  const detail = hasContent(children)
  const [isOpen, setOpen] = useWorkOpen(running, {
    open,
    defaultOpen,
    onOpenChange,
  })
  const parts = phrase(segments, status === "error" ? "done" : status)
  const body = <WorkRowNested variant="flush">{children}</WorkRowNested>
  return (
    <WorkRowRoot
      status={status}
      tone={failed > 0 && !running ? "live" : undefined}
      collapsible={detail}
      open={detail ? isOpen : undefined}
      onOpenChange={setOpen}
      {...props}
    >
      <WorkRowHeader>
        {current && running ? (
          <CurrentHeader step={current} now={now} />
        ) : (
          <WorkRowTitle title={title ?? plainTitle(parts, failed)}>
            <Segments parts={parts} />
          </WorkRowTitle>
        )}
        {failed > 0 && (
          <WorkRowStatusText tone="danger">
            ({failedText(failed)})
          </WorkRowStatusText>
        )}
      </WorkRowHeader>
      {detail && (
        <WorkRowPanel>
          {scroll ? (
            <DetailBox label="Etapas" size="summary" follow={running} flatOnly>
              {body}
            </DetailBox>
          ) : (
            body
          )}
        </WorkRowPanel>
      )}
    </WorkRowRoot>
  )
}

export type { CurrentStep, StepSegment, StepsSummaryProps, StepsSummaryStatus }
export { StepsSummary }
