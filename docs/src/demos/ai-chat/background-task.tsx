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
          verb="Generate"
          object="the holiday Reel"
        />
      ) : (
        <BackgroundTask
          status="running"
          verb="Generating"
          object="the holiday Reel"
          meta="3 min left"
          progress={{ value: 2, max: 3 }}
          notify={notify}
          onNotifyChange={setNotify}
          onCancel={() => setCancelled(true)}
        />
      )}
      <BackgroundTask
        status="waiting"
        verb="I'll check the CPA tomorrow at 9:00, after 24 h of data"
      />
    </div>
  )
}
