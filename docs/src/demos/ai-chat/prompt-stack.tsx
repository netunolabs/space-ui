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
    id: "read",
    label: "Read the comments from the last 30 days",
    status: "done",
  },
  {
    id: "saved",
    label: "Find the posts with the most saves",
    status: "done",
  },
  {
    id: "ideas",
    label: "Pick 3 ideas for the holiday week",
    status: "running",
  },
  {
    id: "dates",
    label: "Check the key dates in December",
    status: "pending",
  },
  { id: "reason", label: "Write the reason for each idea", status: "pending" },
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
        <TasksCard label="Topic research tasks" tasks={tasks} />
      </ComposerStack>
      <Composer
        label="Message to Topic research"
        placeholder={
          working
            ? "Send more instructions or wait for it to finish"
            : "Ask Topic research for something"
        }
        value={draft}
        onValueChange={setDraft}
        onSubmit={() => setDraft("")}
        end={
          <SendButton
            hasDraft={draft.trim() !== ""}
            working={working}
            stopHint="Stop Topic research"
            onSend={() => setDraft("")}
            onStop={stop}
          />
        }
      />
    </div>
  )
}
