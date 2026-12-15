"use client"

import { Collapsible } from "@ui-sdk/react/collapsible"
import { cn } from "cn"
import * as React from "react"

import {
  type ActiveAgent,
  AgentList,
  type AgentQuestion,
  Header,
  QuestionView,
  regionLabel,
} from "./active-agents.parts"
import { useAnnouncer } from "./announcer"
import { ChatCard } from "./chat-card"
import { useControllableState } from "./chat-hooks"
import { WorkRowPanel } from "./work-row"

type ActiveAgentsProps = Omit<
  React.ComponentProps<"section">,
  "ref" | "children"
> & {
  agents: ActiveAgent[]
  /** As perguntas que esperam resposta, em ordem. A respondida sai da lista. */
  questions?: AgentQuestion[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** A pergunta aberta no cartão; `null` mostra a lista dos agentes. */
  question?: string | null
  defaultQuestion?: string | null
  onQuestionChange?: (id: string | null) => void
  /** As opções e o botão de responder da pergunta, em densidade compacta. */
  renderQuestion?: (question: AgentQuestion) => React.ReactNode
}

type Focus = "back" | "form" | "trigger" | { row: string }

const NONE: AgentQuestion[] = []
const FOCUSABLE = "button:not([disabled]), input:not([disabled]), textarea"

type StateOptions = Pick<
  ActiveAgentsProps,
  | "agents"
  | "questions"
  | "open"
  | "defaultOpen"
  | "onOpenChange"
  | "question"
  | "defaultQuestion"
  | "onQuestionChange"
>

function useActiveAgents(options: StateOptions) {
  const { agents, questions = NONE } = options
  const [open, setOpen] = useControllableState({
    value: options.open,
    defaultValue: options.defaultOpen ?? questions.length > 0,
    onChange: options.onOpenChange,
  })
  const [current, setCurrent] = useControllableState({
    value: options.question,
    defaultValue: options.defaultQuestion ?? null,
    onChange: options.onQuestionChange,
  })
  const { announce, region } = useAnnouncer("request-announcer")
  const refs = {
    trigger: React.useRef<HTMLButtonElement>(null),
    back: React.useRef<HTMLButtonElement>(null),
    form: React.useRef<HTMLDivElement>(null),
    rows: React.useRef(new Map<string, HTMLButtonElement>()),
  }
  const focus = React.useRef<Focus | null>(null)
  const previous = React.useRef(questions)
  const found = questions.findIndex((item) => item.id === current)
  const gone = previous.current.findIndex((item) => item.id === current)
  const index =
    found >= 0 || current === null || gone < 0
      ? found
      : Math.min(gone, questions.length - 1)
  const shown = index >= 0 ? questions[index] : undefined
  const nameOf = (id: string) =>
    agents.find((agent) => agent.id === id)?.name ?? "o agente"

  React.useEffect(() => {
    const target = focus.current
    if (!target) return
    focus.current = null
    if (target === "form")
      refs.form.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus()
    else if (target === "back") refs.back.current?.focus()
    else if (target === "trigger") refs.trigger.current?.focus()
    else (refs.rows.current.get(target.row) ?? refs.trigger.current)?.focus()
  })

  React.useEffect(() => {
    const before = previous.current
    if (before === questions) return
    previous.current = questions
    const has = (list: AgentQuestion[], id: string) =>
      list.some((item) => item.id === id)
    const fresh = questions.find((item) => !has(before, item.id))
    const answered = before.find(
      (item) => item.id === current && !has(questions, item.id),
    )
    if (fresh) {
      if (!open) setOpen(true)
      announce(`${nameOf(fresh.agentId)} precisa de você.`)
    }
    if (!answered) return
    announce(`Resposta enviada para ${nameOf(answered.agentId)}.`)
    setCurrent(shown?.id ?? null)
    focus.current = shown ? "form" : "trigger"
  })

  const show = (id: string | null, next: Focus) => {
    setCurrent(id)
    focus.current = next
  }
  return {
    open,
    setOpen,
    questions,
    shown,
    index,
    region,
    refs,
    openQuestion: (id: string) => show(id, "back"),
    back: () => show(null, { row: shown?.agentId ?? "" }),
    step: (dir: 1 | -1) => {
      const target = questions[index + dir]
      if (target) setCurrent(target.id)
    },
  }
}

/* Os agentes que este chamou e as perguntas deles; uma pergunta nova abre o cartão. */
function ActiveAgents({
  agents,
  questions,
  open,
  defaultOpen,
  onOpenChange,
  question,
  defaultQuestion,
  onQuestionChange,
  renderQuestion,
  className,
  ...props
}: ActiveAgentsProps) {
  const state = useActiveAgents({
    agents,
    questions,
    open,
    defaultOpen,
    onOpenChange,
    question,
    defaultQuestion,
    onQuestionChange,
  })
  const { shown, refs } = state
  return (
    <section
      aria-label={regionLabel(agents.length, state.questions.length)}
      data-slot="active-agents"
      className={cn("min-w-0", className)}
      {...props}
    >
      <Collapsible
        open={state.open}
        onOpenChange={(next) => state.setOpen(next)}
        render={(part) => <ChatCard {...part} variant="raised" />}
      >
        <Header
          agents={agents}
          first={shown ?? state.questions[0]}
          triggerRef={refs.trigger}
        />
        <WorkRowPanel data-slot="active-agents-panel" className="p-0">
          {shown ? (
            <QuestionView
              question={shown}
              agent={agents.find((agent) => agent.id === shown.agentId)}
              index={state.index}
              total={state.questions.length}
              backRef={refs.back}
              formRef={refs.form}
              onBack={state.back}
              onStep={state.step}
            >
              {renderQuestion?.(shown)}
            </QuestionView>
          ) : (
            <AgentList
              agents={agents}
              questions={state.questions}
              rows={refs.rows}
              onOpenQuestion={state.openQuestion}
            />
          )}
        </WorkRowPanel>
      </Collapsible>
      {state.region}
    </section>
  )
}

export type { ActiveAgent, AgentQuestion } from "./active-agents.parts"
export type { ActiveAgentsProps }
export { ActiveAgents }
