import { IconHandStop } from "@tabler/icons-react"
import { useRef, useState } from "react"

import {
  ComposerStack,
  StackCard,
} from "@/components/ui/ai-chat/composer-stack"
import {
  ModelFallbackCard,
  type StackTask,
  TasksCard,
} from "@/components/ui/ai-chat/composer-stack.cards"
import { Button } from "@/components/ui/button"

const tasks: StackTask[] = [
  {
    id: "briefing",
    label: "Read the summer campaign briefing",
    status: "done",
  },
  {
    id: "audiences",
    label: "Build 2 remarketing audiences",
    status: "running",
  },
  {
    id: "creatives",
    label: "Choose 4 creatives from the brand library",
    status: "pending",
  },
]

export default function PromptStackStacked() {
  const [stacked, setStacked] = useState(true)
  const [modelNotice, setModelNotice] = useState(true)
  const toggle = useRef<HTMLButtonElement>(null)

  const dismissNotice = () => {
    setModelNotice(false)
    toggle.current?.focus()
  }

  return (
    <div className="w-full max-w-xl">
      <ComposerStack stacked={stacked} onStackedChange={setStacked}>
        <StackCard
          label="Pending approvals"
          icon={IconHandStop}
          iconTone="warning"
          title="Approvals"
          summary="Summer budget and Friday's post"
          count={2}
        />
        <TasksCard label="Paid media tasks" tasks={tasks} />
        {modelNotice && (
          <ModelFallbackCard
            from="Opus 5.5"
            to="Haiku 4.5"
            onDismiss={dismissNotice}
          />
        )}
      </ComposerStack>
      <div className="flex justify-end">
        <Button
          ref={toggle}
          variant="ghost"
          size="xs"
          aria-pressed={stacked}
          className="aria-pressed:bg-state-active aria-pressed:text-foreground"
          onClick={() => setStacked(!stacked)}
        >
          Stack the cards
        </Button>
      </div>
    </div>
  )
}
