import { useEffect, useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type ModelOption,
  ModelPicker,
  type ModelPickerStatus,
} from "@/components/ui/ai-chat/model-picker"

const catalog: ModelOption[] = [
  {
    value: "opus-5.5",
    name: "Opus 5.5",
    description: "Planos de campanha e textos longos",
  },
  {
    value: "sonnet-4.6",
    name: "Sonnet 4.6",
    description: "O dia a dia da conta",
  },
  {
    value: "haiku-4.5",
    name: "Haiku 4.5",
    description: "Respostas curtas a comentários",
  },
]

/* Faz as vezes da API: a primeira tentativa falha, a segunda traz a lista. */
const fetchModels = (attempt: number) =>
  new Promise<ModelOption[]>((resolve, reject) =>
    window.setTimeout(() => {
      if (attempt === 1) reject(new Error("504"))
      else resolve(catalog)
    }, 1200),
  )

export default function ModelPickerLoadingAndError() {
  const [attempt, setAttempt] = useState(1)
  const [status, setStatus] = useState<ModelPickerStatus>("loading")
  const [models, setModels] = useState<ModelOption[]>([])

  useEffect(() => {
    let current = true
    fetchModels(attempt).then(
      (list) => {
        if (!current) return
        setModels(list)
        setStatus("ready")
      },
      () => {
        if (current) setStatus("error")
      },
    )
    return () => {
      current = false
    }
  }, [attempt])

  const retry = () => {
    setStatus("loading")
    setAttempt((count) => count + 1)
  }

  return (
    <Composer
      className="w-full max-w-xl"
      label="Mensagem para Relatórios"
      shortcut={null}
      placeholder="Peça um relatório ou uma comparação"
      start={
        <ModelPicker
          models={models}
          status={status}
          defaultValue="sonnet-4.6"
          valueLabel="Sonnet 4.6"
          errorDetails="O servidor de modelos não respondeu (504)."
          onRetry={retry}
        />
      }
    />
  )
}
