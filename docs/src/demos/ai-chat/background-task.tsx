import { useState } from "react"

import { BackgroundTask } from "@/components/ui/ai-chat/background-task"

export default function BackgroundTaskDemo() {
  const [cancelled, setCancelled] = useState(false)
  const [notify, setNotify] = useState(false)

  return (
    <div className="grid w-full max-w-xl gap-1">
      {cancelled ? (
        <BackgroundTask
          status="cancelled"
          verb="Gerar"
          object="o Reels de Natal"
        />
      ) : (
        <BackgroundTask
          status="running"
          verb="Gerando"
          object="o Reels de Natal"
          meta="faltam 3 min"
          progress={{ value: 2, max: 3 }}
          notify={notify}
          onNotifyChange={setNotify}
          onCancel={() => setCancelled(true)}
        />
      )}
      <BackgroundTask
        status="waiting"
        verb="Vou conferir o CPA amanhã às 9h, depois de 24 h de dados"
      />
    </div>
  )
}
