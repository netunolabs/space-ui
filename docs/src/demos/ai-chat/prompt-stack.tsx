import { useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import { ComposerStack } from "@/components/ui/ai-chat/composer-stack"
import {
  type StackTask,
  TasksCard,
} from "@/components/ui/ai-chat/composer-stack.cards"
import { SendButton } from "@/components/ui/ai-chat/send-button"

const plan: StackTask[] = [
  {
    id: "ler",
    label: "Ler os comentários dos últimos 30 dias",
    status: "done",
  },
  {
    id: "salvos",
    label: "Levantar os posts com mais salvamentos",
    status: "done",
  },
  {
    id: "pautas",
    label: "Separar 3 pautas para a semana do Natal",
    status: "running",
  },
  {
    id: "datas",
    label: "Checar as datas comemorativas de dezembro",
    status: "pending",
  },
  { id: "motivo", label: "Escrever o motivo de cada pauta", status: "pending" },
]

export default function PromptStackDemo() {
  const [tasks, setTasks] = useState(plan)
  const [draft, setDraft] = useState("")
  const working = tasks.some((task) => task.status === "running")

  const stop = () =>
    setTasks((current) =>
      current.map((task) =>
        task.status === "running" ? { ...task, status: "pending" } : task,
      ),
    )

  return (
    <div className="w-full max-w-2xl">
      <ComposerStack>
        <TasksCard label="Tarefas da Pesquisa de pauta" tasks={tasks} />
      </ComposerStack>
      <Composer
        label="Mensagem para Pesquisa de pauta"
        placeholder={
          working
            ? "Mande mais instruções ou espere terminar"
            : "Peça algo à Pesquisa de pauta"
        }
        value={draft}
        onValueChange={setDraft}
        onSubmit={() => setDraft("")}
        end={
          <SendButton
            hasDraft={draft.trim() !== ""}
            working={working}
            stopHint="Parar a Pesquisa de pauta"
            onSend={() => setDraft("")}
            onStop={stop}
          />
        }
      />
    </div>
  )
}
