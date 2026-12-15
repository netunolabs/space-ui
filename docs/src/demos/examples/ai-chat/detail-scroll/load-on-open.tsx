import { IconBrandMeta } from "@tabler/icons-react"
import { useRef, useState } from "react"

import {
  DetailBox,
  type DetailBoxStatus,
  type DetailItem,
  DetailList,
} from "@/components/ui/ai-chat/detail-box"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

const parameters: DetailItem[] = [
  { label: "Conta", value: "Lumi Cosméticos" },
  { label: "Período", value: "1 a 13 de dezembro" },
  { label: "Campos", value: "alcance, CPA e gasto" },
  { label: "Campanhas", value: "Natal 2026, Kit Natal e Remarketing" },
  { label: "ID da conta", value: "act_2026 1184 0937", mono: true },
]

/* Simula a API: a primeira chamada passa do tempo. */
function fetchParameters(attempt: number) {
  return new Promise<DetailItem[]>((resolve, reject) => {
    window.setTimeout(() => {
      if (attempt === 1) reject(new Error("timeout"))
      else resolve(parameters)
    }, 1200)
  })
}

export default function DetailBoxLoadOnOpen() {
  const [status, setStatus] = useState<DetailBoxStatus>("loading")
  const [items, setItems] = useState<DetailItem[]>([])
  const attempts = useRef(0)

  const load = () => {
    attempts.current += 1
    setStatus("loading")
    fetchParameters(attempts.current).then(
      (rows) => {
        setItems(rows)
        setStatus("ready")
      },
      () => setStatus("error"),
    )
  }

  return (
    <WorkRow
      className="w-full max-w-xl"
      icon={IconBrandMeta}
      verb="Consultou"
      object="métricas de 3 campanhas no Meta Ads"
      duration={4}
      onOpenChange={(open) => {
        if (open && attempts.current === 0) load()
      }}
    >
      <DetailBox
        status={status}
        loadingLabel="Carregando a consulta"
        errorMessage="O Meta Ads não respondeu a tempo."
        onRetry={load}
      >
        <DetailList items={items} />
      </DetailBox>
    </WorkRow>
  )
}
