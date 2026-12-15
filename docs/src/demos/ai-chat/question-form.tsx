import { useEffect, useRef, useState } from "react"

import {
  formatCurrency,
  formatDay,
  parseAmount,
} from "@/components/ui/ai-chat/chat-format"
import {
  type ChoiceAnswers,
  ChoiceQuestion,
  type ChoiceQuestionItem,
} from "@/components/ui/ai-chat/choice-question"
import { RequestResolution } from "@/components/ui/ai-chat/request-frame"
import {
  type QuestionAnswer,
  QuestionRecord,
} from "@/components/ui/ai-chat/request-record"

const goals = [
  {
    value: "vendas",
    label: "Vendas no site",
    description: "Otimiza para compras na loja on-line da Lumi",
  },
  {
    value: "whatsapp",
    label: "Mensagens no WhatsApp",
    description: "Leva as pessoas a conversar com a loja antes de comprar",
  },
  {
    value: "alcance",
    label: "Alcance",
    description: "Mostra o Kit Natal para o máximo de pessoas da região",
  },
]

const questions: ChoiceQuestionItem[] = [
  {
    id: "objetivo",
    title: "Objetivo",
    prompt: "Qual o objetivo da campanha de Natal?",
    options: goals,
    other: { inputLabel: "Outro objetivo" },
  },
  {
    id: "orcamento",
    title: "Orçamento",
    prompt: "Qual o orçamento diário?",
    kind: "fields",
    fields: [
      {
        id: "diario",
        label: "Orçamento diário",
        type: "money",
        description: "A Mídia paga divide entre os 3 conjuntos de anúncios.",
        validate: (value) =>
          parseAmount(value) < 6
            ? "O Meta Ads pede pelo menos R$ 6,00 por dia"
            : undefined,
      },
    ],
  },
  {
    id: "prazo",
    title: "Prazo",
    prompt: "Até quando a campanha fica no ar?",
    kind: "fields",
    fields: [
      {
        id: "fim",
        label: "Data final",
        type: "date",
        description: "A sugestão é a véspera de Natal.",
        min: "2026-12-11",
      },
    ],
  },
]

function summarize(answers: ChoiceAnswers): QuestionAnswer[] {
  const goal = answers.objetivo
  const budget = answers.orcamento?.fields?.diario
  const end = answers.prazo?.fields?.fim
  return [
    {
      question: questions[0].prompt,
      answer:
        goals.find((item) => item.value === goal?.choices?.[0])?.label ??
        goal?.other,
    },
    {
      question: questions[1].prompt,
      answer: budget && formatCurrency(parseAmount(budget)),
    },
    { question: questions[2].prompt, answer: end && formatDay(end) },
  ]
}

export default function QuestionFormDemo() {
  const [sending, setSending] = useState(false)
  const [answers, setAnswers] = useState<QuestionAnswer[]>()
  const root = useRef<HTMLDivElement>(null)
  const handoff = useRef(false)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const finish = (value: ChoiceAnswers) => {
    window.clearTimeout(timer.current)
    // A pergunta sai do DOM: o registro só pega o foco se ele estava nela.
    handoff.current = root.current?.contains(document.activeElement) ?? false
    setAnswers(summarize(value))
  }

  const submit = (value: ChoiceAnswers) => {
    setSending(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => finish(value), 700)
  }

  return (
    <div ref={root} className="w-full max-w-xl">
      {answers ? (
        <RequestResolution focusFrom={handoff}>
          <QuestionRecord
            status="answered"
            summary="3 perguntas do briefing"
            answers={answers}
            defaultOpen
          />
        </RequestResolution>
      ) : (
        <ChoiceQuestion
          questions={questions}
          summary="Briefing da campanha de Natal"
          defaultValue={{ prazo: { fields: { fim: "2026-12-24" } } }}
          status={sending ? "sending" : "open"}
          onSubmit={submit}
          onCancel={() => finish({})}
        />
      )}
    </div>
  )
}
