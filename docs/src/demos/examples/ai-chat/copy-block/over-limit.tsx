import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { CopyBlock } from "@/components/ui/ai-chat/copy-block"

const forX =
  "Still without a gift? The Lumi Holiday Kit has serum, moisturizer and an embroidered pouch, all in one box ready to give. It arrives in up to 2 business days in state capitals, with free shipping over $150 through Dec 20, and the first 500 orders come with a free mini lip balm. #holidaygift #skincare #holidaykit"

export default function CopyBlockOverLimit() {
  return (
    <AgentMessage agentName="Community manager" className="w-full max-w-xl">
      <p>
        I adapted the caption for X, but it went over the limit. I suggest
        cutting the part about the free gift:
      </p>
      <CopyBlock
        label="Post for X"
        text={forX}
        limit={280}
        announcement="Post copied"
      />
    </AgentMessage>
  )
}
