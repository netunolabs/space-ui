import { IconBrandPinterest } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { PlatformQuery } from "@/components/ui/ai-chat/platform-query"
import { Button } from "@/components/ui/button"

type Step = "waiting" | "running" | "done"

const readPins = {
  running: "Lendo os pins salvos no Pinterest",
  done: "Leu os pins salvos no Pinterest",
  failed: "Ler os pins salvos no Pinterest",
}

const response = JSON.stringify(
  { board: "Presentes de Natal", pins: 42, maisSalvo: "kit-skincare-laco" },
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
        verb={waiting ? "Aguardando permissão para ler o Pinterest" : readPins}
        object={waiting ? undefined : "Presentes de Natal"}
        status={step}
        duration={step === "done" ? 2 : undefined}
        params={[
          { label: "Pasta", value: "Presentes de Natal" },
          { label: "Ordem", value: "mais salvos primeiro" },
        ]}
        raw={step === "done" ? response : undefined}
        note={
          step === "done" ? "42 pins; o mais salvo é o kit com laço" : undefined
        }
      />
      <Button
        size="xs"
        variant="outline"
        disabled={!waiting}
        focusableWhenDisabled
        onClick={allow}
      >
        {waiting ? "Permitir a leitura" : "Leitura permitida"}
      </Button>
    </div>
  )
}
