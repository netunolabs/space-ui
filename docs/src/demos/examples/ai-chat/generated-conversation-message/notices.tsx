import { PeerAgentMessage } from "@/components/ui/ai-chat/peer-agent-message"

export default function GeneratedConversationMessageNotices() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-1">
      <PeerAgentMessage
        kind="finished"
        agent={{ label: "Designer", hue: "aurora", href: "#designer" }}
        preview="The 6 images for the January carousel are in the campaign folder."
      />
      <PeerAgentMessage
        kind="failed"
        agent={{ label: "Scheduler", hue: "tide", href: "#scheduler" }}
        preview="I didn't publish the 18:00 Reel: the Instagram connection expired."
      >
        <p>
          I didn't publish the 18:00 Reel: the Instagram connection expired at
          17:40.
        </p>
        <p>
          Reconnect the account in Settings and I'll try again at the next free
          time, at 20:00.
        </p>
      </PeerAgentMessage>
      <PeerAgentMessage
        kind="needs-you"
        agent={{ label: "Ads manager", hue: "uranus", href: "#ads-manager" }}
        preview="Do you want me to raise the Remarketing bid from $1.20 to $1.50?"
      />
    </div>
  )
}
