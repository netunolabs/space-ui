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
    label: "Ler o briefing da campanha de verão",
    status: "done",
  },
  {
    id: "publicos",
    label: "Montar 2 públicos de remarketing",
    status: "running",
  },
  {
    id: "criativos",
    label: "Escolher 4 criativos no banco da marca",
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
          label="Aprovações pendentes"
          icon={IconHandStop}
          iconTone="warning"
          title="Aprovações"
          summary="Verba de verão e o post de sexta"
          count={2}
        />
        <TasksCard label="Tarefas da Mídia paga" tasks={tasks} />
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
          Empilhar os cartões
        </Button>
      </div>
    </div>
  )
}
