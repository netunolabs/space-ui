import { IconSettings } from "@tabler/icons-react"
import { useState } from "react"

import { IconAction } from "@/components/ui/ai-chat/icon-action"
import {
  type MicDevice,
  MicPreferences,
} from "@/components/ui/ai-chat/mic-preferences"

const devices: MicDevice[] = [
  {
    id: "yeti",
    label: "Studio Blue Yeti",
    kind: "microphone",
    available: false,
  },
  { id: "default", label: "System default", kind: "system" },
  { id: "earbuds", label: "Galaxy Buds earbuds", kind: "headset" },
]

const levels = [0.3, 0.55, 0.8, 0.6, 0.35, 0.7, 0.9, 0.5, 0.25, 0.45].flatMap(
  (level) => [level, level * 0.8, level * 0.6],
)

export default function MicrophonePreferencesUnavailableDevice() {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex items-center gap-2 rounded-xl border border-border py-1.5 pr-1.5 pl-3 text-sm">
      Voice dictation
      <MicPreferences
        devices={devices}
        defaultValue="default"
        status="listening"
        levels={levels}
        open={open}
        onOpenChange={setOpen}
      >
        <IconAction
          label="Choose the microphone"
          icon={IconSettings}
          onClick={() => setOpen(true)}
        />
      </MicPreferences>
    </div>
  )
}
