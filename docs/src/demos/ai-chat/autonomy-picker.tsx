import { useState } from "react"

import {
  type AutonomyLevel,
  AutonomyPicker,
} from "@/components/ui/ai-chat/autonomy-picker"
import { Composer } from "@/components/ui/ai-chat/composer"

export default function AutonomyPickerDemo() {
  const [autonomy, setAutonomy] = useState<AutonomyLevel>("ask")

  return (
    <div className="w-full max-w-2xl pt-16">
      <Composer
        label="Mensagem para Community manager"
        placeholder="Peça algo ao Community manager"
      />
      <div className="mt-1.5 flex h-6 justify-end pr-3">
        <AutonomyPicker
          value={autonomy}
          onValueChange={setAutonomy}
          agentName="o Community manager"
          confirmDescription="Vai publicar posts e responder comentários sem perguntar. Cada ação deixa um recibo na conversa, com desfazer."
        />
      </div>
    </div>
  )
}
