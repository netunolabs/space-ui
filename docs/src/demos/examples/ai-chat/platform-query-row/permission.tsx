import { IconBrandPinterest } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { PlatformQuery } from "@/components/ui/ai-chat/platform-query"
import { Button } from "@/components/ui/button"

type Step = "waiting" | "running" | "done"

const readPins = {
  running: "Reading the pins saved on Pinterest",
  done: "Read the pins saved on Pinterest",
  failed: "Read the pins saved on Pinterest",
}

const response = JSON.stringify(
  { board: "Holiday gifts", pins: 42, mostSaved: "skincare-kit-bow" },
  null,
  2,
)

export default function PlatformQueryPermission() {
  const [step, setStep] = useState<Step>("waiting")
  const waiting = step === "waiting"

  useEffect(() => {
    if (step !== "running") return
    const timer = window.setTimeout(() => setStep("done"), 2000)
    return () => window.clearTimeout(timer)
  }, [step])

  const allow = () => setStep("running")

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-3">
      <PlatformQuery
        className="w-full"
        icon={IconBrandPinterest}
        verb={waiting ? "Waiting for permission to read Pinterest" : readPins}
        object={waiting ? undefined : "Holiday gifts"}
        status={step}
        duration={step === "done" ? 2 : undefined}
        params={[
          { label: "Board", value: "Holiday gifts" },
          { label: "Order", value: "most saved first" },
        ]}
        raw={step === "done" ? response : undefined}
        note={
          step === "done"
            ? "42 pins; the most saved is the kit with a bow"
            : undefined
        }
      />
      <Button
        size="xs"
        variant="outline"
        disabled={!waiting}
        focusableWhenDisabled
        onClick={allow}
      >
        {waiting ? "Allow the read" : "Read allowed"}
      </Button>
    </div>
  )
}
