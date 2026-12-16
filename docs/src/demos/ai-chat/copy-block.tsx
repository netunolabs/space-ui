import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { CopyBlock } from "@/components/ui/ai-chat/copy-block"

const caption =
  "A gift that cares for those you love. Get the Lumi Holiday Kit in two business days. #holidaygift #skincare"

const bioLink =
  "https://example.com/holiday-kit?utm_source=instagram&utm_medium=bio&utm_campaign=holiday_kit_2026&utm_content=carousel_1"

export default function CopyBlockDemo() {
  return (
    <AgentMessage agentName="Community manager" className="w-full max-w-xl">
      <p>The carousel caption and the bio link, ready to paste:</p>
      <CopyBlock
        label="Caption"
        text={caption}
        limit={2200}
        announcement="Caption copied"
      />
      <CopyBlock
        label="UTM link"
        variant="code"
        text={bioLink}
        announcement="Link copied"
      />
    </AgentMessage>
  )
}
