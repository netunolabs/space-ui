import { useState } from "react"

import {
  AgentAvatar,
  type AgentHue,
  agentHueStyle,
} from "@/components/ui/ai-chat/agent-avatar"
import { RadioGroup, RadioOption } from "@/components/ui/radio-group"

const hues: { value: AgentHue; label: string }[] = [
  { value: "uranus", label: "Uranus" },
  { value: "tide", label: "Tide" },
  { value: "nebula", label: "Nebula" },
  { value: "saturn", label: "Saturn" },
  { value: "aurora", label: "Aurora" },
  { value: "mars", label: "Mars" },
]

export default function AgentAvatarHues() {
  const [hue, setHue] = useState<AgentHue>("saturn")

  return (
    <div className="grid w-full max-w-lg items-start gap-4 sm:grid-cols-[1fr_13rem]">
      <RadioGroup<AgentHue>
        aria-label="Agent color"
        value={hue}
        onValueChange={(next) => next && setHue(next)}
        className="grid-cols-2 gap-1"
      >
        {hues.map((option) => (
          <RadioOption
            key={option.value}
            value={option.value}
            indicator={false}
            className="items-center"
          >
            <AgentAvatar hue={option.value} size={20} />
            {option.label}
          </RadioOption>
        ))}
      </RadioGroup>
      <article
        style={agentHueStyle(hue)}
        className="grid gap-2 rounded-xl border-l-2 border-(--agent) bg-(--agent)/12 p-3 text-sm"
      >
        <AgentAvatar hue={hue} size={40} />
        <h4 className="font-medium">Topic research</h4>
        <p className="text-muted-foreground">
          Looks for gift trends for the December calendar.
        </p>
      </article>
    </div>
  )
}
