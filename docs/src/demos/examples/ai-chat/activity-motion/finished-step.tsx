import {
  IconCheck,
  IconMessageCircle,
  IconPencil,
  IconTags,
} from "@tabler/icons-react"
import { useState } from "react"

import { ShineIcon, ShineText } from "@/components/ui/ai-chat/activity-motion"
import { IconBox } from "@/components/ui/ai-chat/icon-box"
import { Button } from "@/components/ui/button"

const steps = [
  {
    icon: IconMessageCircle,
    running: "Reading yesterday's 48 comments",
    done: "Read yesterday's 48 comments",
  },
  {
    icon: IconTags,
    running: "Sorting out the price and delivery questions",
    done: "Sorted out 9 price questions and 4 delivery questions",
  },
  {
    icon: IconPencil,
    running: "Writing the replies",
    done: "Wrote 13 replies for you to review",
  },
]

export default function ActivityMotionFinishedStep() {
  const [current, setCurrent] = useState(0)
  const finished = current === steps.length

  return (
    <div className="grid w-full max-w-md justify-items-start gap-3">
      <ol className="grid w-full gap-1 text-sm text-muted-foreground">
        {steps.slice(0, current + 1).map((step, index) => {
          const running = index === current
          return (
            <li key={step.done} className="flex min-h-7 items-center gap-2">
              <IconBox tone={running ? "inherit" : "success"}>
                {running ? (
                  <ShineIcon icon={step.icon} />
                ) : (
                  <IconCheck stroke={1.75} />
                )}
              </IconBox>
              <ShineText active={running}>
                {running ? step.running : step.done}
              </ShineText>
            </li>
          )
        })}
      </ol>
      <Button
        size="compact"
        variant="outline"
        onClick={() => setCurrent(finished ? 0 : current + 1)}
      >
        {finished ? "Start over" : "Finish the step"}
      </Button>
    </div>
  )
}
