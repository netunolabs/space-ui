import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { WorkingIndicator } from "@/components/ui/ai-chat/working-indicator"
import { Button } from "@/components/ui/button"

const requests = [
  {
    label: "Ask what it does",
    seconds: 1,
    reply: "Hi! I take care of posts, comments and ads for Lumi Cosmetics.",
  },
  {
    label: "Ask for 3 post ideas",
    seconds: 5,
    reply:
      "I picked 3 ideas for the weekend: a gift wrapping tutorial, a before and after with the serum and a behind-the-scenes look at the factory.",
  },
]

export default function WorkingIndicatorDelayed() {
  const [working, setWorking] = useState(false)
  const [reply, setReply] = useState("")
  const [turn, setTurn] = useState(0)

  const send = (request: (typeof requests)[number]) => {
    setReply("")
    setWorking(true)
    setTurn(turn + 1)
    window.setTimeout(() => {
      setWorking(false)
      setReply(request.reply)
    }, request.seconds * 1000)
  }

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-3">
      <div className="flex flex-wrap gap-2">
        {requests.map((request) => (
          <Button
            key={request.label}
            size="xs"
            variant="outline"
            disabled={working}
            focusableWhenDisabled
            onClick={() => send(request)}
          >
            {request.label}
          </Button>
        ))}
      </div>
      <div className="min-h-16 w-full">
        {reply && (
          <AgentMessage agentName="Community manager">
            <p>{reply}</p>
          </AgentMessage>
        )}
        <WorkingIndicator
          visible={working}
          delay={1500}
          announcement="Community manager is working"
          turnId={turn}
        />
      </div>
    </div>
  )
}
