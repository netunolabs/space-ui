import { useEffect, useState } from "react"

import {
  type MicDevice,
  MicPreferences,
  type MicTestStatus,
} from "@/components/ui/ai-chat/mic-preferences"
import { VoiceButton } from "@/components/ui/ai-chat/voice-recorder"

const devices: MicDevice[] = [
  { id: "default", label: "Padrão do sistema", kind: "system" },
  { id: "headset", label: "Headset do Rafael", kind: "headset" },
  { id: "webcam", label: "Webcam C920", kind: "microphone" },
]

export default function MicrophonePreferencesLiveTest() {
  const [open, setOpen] = useState(false)
  const [deviceId, setDeviceId] = useState("headset")
  const [status, setStatus] = useState<MicTestStatus>("connecting")
  const [levels, setLevels] = useState<number[]>([])

  useEffect(() => {
    if (!open) return
    setStatus("connecting")
    setLevels([])
    const opened = window.setTimeout(
      () => setStatus(deviceId === "webcam" ? "silent" : "listening"),
      900,
    )
    return () => window.clearTimeout(opened)
  }, [open, deviceId])

  useEffect(() => {
    if (!open || status !== "listening") return
    let tick = 0
    const sample = window.setInterval(() => {
      tick += 1
      const level =
        0.2 + Math.abs(Math.sin(tick / 3) * Math.cos(tick / 7)) * 0.8
      setLevels((list) => [...list.slice(-47), level])
    }, 90)
    return () => window.clearInterval(sample)
  }, [open, status])

  return (
    <div className="flex items-center gap-3">
      <p className="text-sm text-muted-foreground">
        Clique com o botão direito no microfone
      </p>
      <MicPreferences
        devices={devices}
        value={deviceId}
        onValueChange={setDeviceId}
        status={status}
        levels={levels}
        open={open}
        onOpenChange={setOpen}
      >
        <VoiceButton onPreferences={() => setOpen(true)} />
      </MicPreferences>
    </div>
  )
}
