import { IconCircleCheck, IconPhoto, IconX } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import {
  ComposerStack,
  StackCard,
} from "@/components/ui/ai-chat/composer-stack"
import { IconAction } from "@/components/ui/ai-chat/icon-action"
import { IconBox } from "@/components/ui/ai-chat/icon-box"
import { Button } from "@/components/ui/button"

const images = [
  "Cover with the granola jar",
  "Breakfast table",
  "Close-up of the new packaging",
  "Vertical version for Stories",
]

export default function PromptStackCustomCard() {
  const [running, setRunning] = useState(true)
  const [ready, setReady] = useState(1)
  const done = ready === images.length
  const again = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!running || ready === images.length) return
    const timer = window.setTimeout(() => setReady(ready + 1), 1500)
    return () => window.clearTimeout(timer)
  }, [running, ready])

  const stop = () => {
    setRunning(false)
    again.current?.focus()
  }

  const restart = () => {
    setReady(0)
    setRunning(true)
  }

  return (
    <div className="w-full max-w-xl">
      <ComposerStack>
        {running && (
          <StackCard
            label="Background images"
            icon={IconPhoto}
            shine={!done}
            title="Granola images"
            summary={
              done ? "· all ready" : `· ${ready} of ${images.length} ready`
            }
            defaultOpen
            action={
              <IconAction
                size="xs"
                label={done ? "Dismiss" : "Cancel the generation"}
                icon={IconX}
                className="mr-1.5 self-center"
                onClick={stop}
              />
            }
          >
            <ul className="grid gap-1 px-3 py-2 text-[0.8125rem]">
              {images.map((image, index) => (
                <li key={image} className="flex items-center gap-2">
                  <IconBox
                    icon={index < ready ? IconCircleCheck : IconPhoto}
                    tone={index < ready ? "success" : "faint"}
                  />
                  {image}
                  <span className="sr-only">
                    {index < ready ? ", ready" : ", queued"}
                  </span>
                </li>
              ))}
            </ul>
          </StackCard>
        )}
      </ComposerStack>
      <Button ref={again} variant="outline" size="compact" onClick={restart}>
        Generate the images again
      </Button>
    </div>
  )
}
