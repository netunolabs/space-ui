import { useRef, useState } from "react"

import {
  type BackgroundTaskItem,
  BackgroundTasksCard,
} from "@/components/ui/ai-chat/background-task"
import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import { Button } from "@/components/ui/button"

type Task = BackgroundTaskItem & { id: string }

const secondsAgo = (seconds: number) => Date.now() - seconds * 1000

const initialTasks = (): Task[] => [
  {
    id: "carrossel",
    text: "Gerando o carrossel de presentes",
    startedAt: secondsAgo(95),
  },
  {
    id: "relatorio",
    text: "Relatórios: exportando novembro em planilha",
    agent: { hue: "saturno" },
    startedAt: secondsAgo(40),
  },
  {
    id: "caixinha",
    text: "Community manager: respondendo 18 perguntas da caixinha",
    agent: { hue: "netuno" },
    startedAt: secondsAgo(12),
  },
]

export default function BackgroundTaskTasksCard() {
  const [tasks, setTasks] = useState(initialTasks)
  const composer = useRef<ComposerApi>(null)

  const stop = (id: string) => {
    setTasks((current) => current.filter((task) => task.id !== id))
    if (tasks.length === 1) composer.current?.focus()
  }

  return (
    <div className="grid w-full max-w-xl gap-2">
      {tasks.length > 0 ? (
        <BackgroundTasksCard
          tasks={tasks.map((task) => ({
            ...task,
            onStop: () => stop(task.id),
          }))}
        />
      ) : (
        <Button
          size="compact"
          variant="outline"
          className="justify-self-start"
          onClick={() => {
            setTasks(initialTasks())
            composer.current?.focus()
          }}
        >
          Recomeçar as tarefas
        </Button>
      )}
      <Composer
        apiRef={composer}
        label="Mensagem para Community manager"
        placeholder="Peça algo enquanto as tarefas rodam"
      />
    </div>
  )
}
