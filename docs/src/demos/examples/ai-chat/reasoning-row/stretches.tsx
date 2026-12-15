import { IconPhoto } from "@tabler/icons-react"

import {
  ReasoningImage,
  ReasoningRow,
} from "@/components/ui/ai-chat/reasoning-row"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

export default function ReasoningRowStretches() {
  return (
    <div className="grid w-full max-w-xl">
      <ReasoningRow duration={1}>
        <p>A pessoa mandou uma foto e pediu uma legenda curta para ela.</p>
      </ReasoningRow>
      <WorkRow
        icon={IconPhoto}
        verb="Abriu"
        object="a foto anexada"
        duration={2}
      />
      <ReasoningRow duration={6}>
        <p>
          <ReasoningImage alt="Kit Natal na bancada, com laço vermelho e ramos de pinheiro" />
        </p>
        <p>
          A foto tem cara de presente: dá para abrir a legenda falando de quem
          vai ganhar o kit, e fechar com uma pergunta.
        </p>
      </ReasoningRow>
      <ReasoningRow status="stopped" duration={9}>
        <p>Agora escolho entre as três aberturas e confiro o limite de</p>
      </ReasoningRow>
    </div>
  )
}
