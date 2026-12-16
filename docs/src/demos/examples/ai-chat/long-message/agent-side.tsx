import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { LongMessage } from "@/components/ui/ai-chat/long-message"

const directMessage = `Hi, Lumi! I bought the Holiday Kit on the 2nd as a gift for my mother-in-law.
The order arrived yesterday, but the box was crushed in one corner.
The products are intact, the serum and the moisturizer are sealed.
But the pouch came with a pulled thread in the embroidery.
Since it's a gift, I feel awkward giving it like this.
Could you exchange just the pouch?
If not, can I return the whole kit?
I live in Curitiba and the holiday dinner is at her house, on the 24th.
The order number is 48213.
I sent photos of the box and the embroidery by email too.
Thanks in advance!`

export default function LongMessageAgentSide() {
  return (
    <AgentMessage agentName="Support" className="w-full max-w-xl">
      <p>A direct message came in that needs you:</p>
      <LongMessage
        lines={5}
        bodyClassName="border-l-2 pl-3 text-sm leading-[22px] whitespace-pre-line text-muted-foreground"
      >
        {directMessage}
      </LongMessage>
      <p>
        Can I offer to exchange the pouch with express shipping by the 20th?
      </p>
    </AgentMessage>
  )
}
