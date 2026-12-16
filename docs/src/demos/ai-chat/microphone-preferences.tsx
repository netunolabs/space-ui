import { useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type MicDevice,
  MicPreferences,
} from "@/components/ui/ai-chat/mic-preferences"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { VoiceButton } from "@/components/ui/ai-chat/voice-recorder"

const devices: MicDevice[] = [
  { id: "default", label: "System default", kind: "system" },
  { id: "macbook", label: "MacBook microphone", kind: "microphone" },
  { id: "airpods", label: "Ana's AirPods", kind: "headset" },
]

/* The volume the test hears; in the app it comes from the chosen device. */
const levels = Array.from({ length: 52 }, (_, index) =>
  Math.min(
    1,
    0.15 + Math.abs(Math.sin(index * 0.55)) * (0.3 + (index % 7) / 9),
  ),
)

export default function MicrophonePreferencesDemo() {
  const [open, setOpen] = useState(false)
  const [microphone, setMicrophone] = useState("airpods")

  return (
    <div className="w-full max-w-2xl pt-44">
      <Composer
        label="Message to Paid media"
        placeholder="Ask Paid media for something"
        end={
          <>
            <MicPreferences
              devices={devices}
              value={microphone}
              onValueChange={setMicrophone}
              status="listening"
              levels={levels}
              open={open}
              onOpenChange={setOpen}
            >
              <VoiceButton onPreferences={() => setOpen(true)} />
            </MicPreferences>
            <SendButton />
          </>
        }
      />
    </div>
  )
}
