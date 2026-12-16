import { useRef } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  AudioAttachment,
  type AudioAttachmentHandle,
  AudioTimeLink,
} from "@/components/ui/ai-chat/audio-attachment"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

const peaks = [
  0.4, 0.9, 0.8, 0.8, 0.5, 0.7, 0.9, 0.8, 0.7, 0.8, 0.6, 0.1, 0.8, 0.9, 0.7,
  0.8, 0.9, 0.9, 0.8, 0.9, 0.4, 0.9, 0.9, 1, 0.7, 0.1, 0.1, 0.9, 1, 0.8, 0.7,
  0.6, 0.8, 0.8, 0.9, 0.9, 0.9, 0.7, 1, 0.6, 0.1, 0.1, 0.7, 0.6, 0.8, 0.8, 0.7,
  0.7, 0.8, 0.8, 0.7, 0.8, 0.7, 0.8, 0.9, 0.8, 0.8, 0.2, 0.1, 0.1,
]

const transcript = [
  { start: 0, text: "Hi, how are you? This is Carla, from Lumi." },
  {
    start: 4,
    text: "I saw the preview of the Holiday Kit post and I really liked it.",
  },
  {
    start: 8,
    text: "I'd like the post to mention free shipping over $150.",
  },
  {
    start: 13,
    text: "And, if possible, that delivery takes 2 business days in the state capitals.",
  },
]

export default function AudioAttachmentDemo() {
  const player = useRef<AudioAttachmentHandle>(null)

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <UserMessage
        text="Message from Carla about the holiday post"
        attachments={
          <AudioAttachment
            ref={player}
            src="/audio/message-carla.m4a"
            duration={19}
            peaks={peaks}
            transcript={transcript}
            defaultTranscriptOpen
            className="items-end"
          />
        }
      />
      <AgentMessage agentName="Community manager">
        <p>
          Carla asks for free shipping over $150 (at{" "}
          <AudioTimeLink
            seconds={8}
            onSeek={(seconds) => player.current?.seek(seconds, { play: true })}
          />
          ). Do you want me to adjust the carousel caption?
        </p>
      </AgentMessage>
    </div>
  )
}
