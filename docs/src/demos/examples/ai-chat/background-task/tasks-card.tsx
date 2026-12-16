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
    id: "carousel",
    text: "Generating the gift carousel",
    startedAt: secondsAgo(95),
  },
  {
    id: "report",
    text: "Reports: exporting November to a spreadsheet",
    agent: { hue: "saturn" },
    startedAt: secondsAgo(40),
  },
  {
    id: "question-box",
    text: "Community manager: answering 18 questions from the question box",
    agent: { hue: "uranus" },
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
          Restart the tasks
        </Button>
      )}
      <Composer
        apiRef={composer}
        label="Message to Community manager"
        placeholder="Ask for something while the tasks run"
      />
    </div>
  )
}
