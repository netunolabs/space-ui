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
  { label: "Account", value: "Lumi Cosmetics" },
  { label: "Period", value: "December 1 to 13" },
  { label: "Fields", value: "reach, CPA and spend" },
  { label: "Campaigns", value: "Holiday 2026, Holiday Kit and Remarketing" },
  { label: "Account ID", value: "act_2026 1184 0937", mono: true },
]

/* Simulates the API: the first call times out. */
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
      verb="Checked"
      object="metrics for 3 campaigns in Meta Ads"
      duration={4}
      onOpenChange={(open) => {
        if (open && attempts.current === 0) load()
      }}
    >
      <DetailBox
        status={status}
        loadingLabel="Loading the query"
        errorMessage="Meta Ads didn't respond in time."
        onRetry={load}
      >
        <DetailList items={items} />
      </DetailBox>
    </WorkRow>
  )
}
