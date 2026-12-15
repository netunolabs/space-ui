import {
  CreditsMeter,
  type CreditUsage,
} from "@/components/ui/ai-chat/credits-meter"

const quotas: CreditUsage[] = [
  { id: "images", label: "Imagens", unit: "imagem", used: 35, total: 120 },
  { id: "videos", label: "Vídeos", unit: "vídeo", used: 7, total: 12 },
  { id: "voices", label: "Narrações", unit: "narração", used: 18, total: 60 },
]

export default function CreditMeterEarlierWarning() {
  return (
    <CreditsMeter
      usage={quotas}
      threshold={50}
      renewsOn="2027-01-05"
      planHref="#plano"
    />
  )
}
