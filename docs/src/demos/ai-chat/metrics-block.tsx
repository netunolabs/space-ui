import { useState } from "react"

import {
  type MetricStat,
  MetricsBlock,
} from "@/components/ui/ai-chat/metrics-block"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

const now = "2026-12-10T14:32:00-03:00"

const stats: MetricStat[] = [
  {
    label: "Gasto",
    value: 8420.37,
    previous: 7135.9,
    kind: "currency",
    exact: "R$ 8.420,37 nos últimos 7 dias",
    definition: "Gasto: quanto a campanha usou da verba.",
    trend: [4, 5, 7, 6, 10, 11, 14, 16],
    question: "Por que o gasto subiu 18%?",
  },
  {
    label: "Alcance",
    value: 412318,
    previous: 378204,
    kind: "compact",
    better: "up",
    unit: "pessoas",
    exact: "412.318 pessoas",
    definition: "Alcance: pessoas diferentes que viram o anúncio.",
    trend: [6, 7, 6, 9, 8, 11, 10, 12],
    question: "De onde veio o alcance a mais?",
  },
  {
    label: "CPA",
    value: 23.4,
    previous: 20.89,
    kind: "currency-cents",
    better: "down",
    exact: "R$ 23,40 por compra",
    definition: "CPA: custo por aquisição.",
    trend: [5, 6, 5, 8, 9, 10, 11, 13],
    question: "Por que o CPA subiu?",
  },
  {
    label: "ROAS",
    value: 3.1,
    previous: 3.5,
    kind: "number",
    better: "up",
    change: "absolute",
    exact: "R$ 3,10 de receita para cada R$ 1",
    definition: "ROAS: retorno sobre o gasto com anúncios.",
    trend: [15, 14, 15, 12, 11, 9, 8, 6],
    question: "Como voltar o ROAS para 3,5?",
  },
]

export default function MetricsBlockDemo() {
  const [question, setQuestion] = useState<string>()

  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      <MetricsBlock
        title="Campanha Natal 2026"
        platforms={["meta"]}
        stats={stats}
        updatedAt="2026-12-10T12:30:00-03:00"
        now={now}
        link={{
          label: "Abrir no Meta Ads",
          href: "https://adsmanager.facebook.com/",
        }}
        onAsk={setQuestion}
      />
      {question && <UserMessage text={question} />}
    </div>
  )
}
