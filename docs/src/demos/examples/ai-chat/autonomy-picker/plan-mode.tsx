import { IconListCheck } from "@tabler/icons-react"
import { useRef, useState } from "react"

import { AutonomyPicker } from "@/components/ui/ai-chat/autonomy-picker"
import { ComposerStack } from "@/components/ui/ai-chat/composer-stack"
import { PlanModeCard } from "@/components/ui/ai-chat/composer-stack.cards"
import { Button } from "@/components/ui/button"

export default function AutonomyPickerPlanMode() {
  const [planning, setPlanning] = useState(true)
  const toggle = useRef<HTMLButtonElement>(null)

  const exitPlanning = () => {
    setPlanning(false)
    toggle.current?.focus()
  }

  return (
    <div className="w-full max-w-xl">
      <ComposerStack>
        {planning && <PlanModeCard onExit={exitPlanning} />}
      </ComposerStack>
      <div className="flex h-8 items-center justify-between px-1">
        <Button
          ref={toggle}
          variant="ghost"
          size="xs"
          aria-pressed={planning}
          className="aria-pressed:bg-state-active aria-pressed:text-foreground"
          onClick={() => setPlanning(!planning)}
        >
          <IconListCheck aria-hidden="true" stroke={1.75} />
          Planejar primeiro
        </Button>
        <AutonomyPicker
          planning={planning}
          defaultValue="reply"
          agentName="o Community manager"
        />
      </div>
    </div>
  )
}
