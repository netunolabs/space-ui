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
        label="Message to Community manager"
        placeholder="Ask Community manager for something"
      />
      <div className="mt-1.5 flex h-6 justify-end pr-3">
        <AutonomyPicker
          value={autonomy}
          onValueChange={setAutonomy}
          agentName="Community manager"
          confirmDescription="It will publish posts and reply to comments without asking. Each action leaves a receipt in the conversation, with undo."
        />
      </div>
    </div>
  )
}
