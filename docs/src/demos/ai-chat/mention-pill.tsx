import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { MentionPill } from "@/components/ui/ai-chat/mention-pill"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

export default function MentionPillDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <UserMessage text="Compare @campaign:Holiday 2026 with @campaign:Black Friday 2026 and follow @file:brand-guide-2026.pdf.">
        Compare{" "}
        <MentionPill
          kind="campaign"
          label="Holiday 2026"
          status="active"
          href="#campaign-holiday-2026"
        />{" "}
        with{" "}
        <MentionPill
          kind="campaign"
          label="Black Friday 2026"
          status="ended"
          href="#black-friday-2026-campaign"
        />{" "}
        and follow{" "}
        <span className="whitespace-nowrap">
          <MentionPill
            kind="file"
            label="brand-guide-2026.pdf"
            href="#brand-guide-2026"
          />
          .
        </span>
      </UserMessage>
      <AgentMessage agentName="Data analyst">
        <p>
          The{" "}
          <MentionPill
            kind="post"
            platform="instagram"
            label="Holiday Kit carousel"
            href="#post-holiday-kit-carousel"
          />{" "}
          already beat the best Black Friday post on saves. I asked the{" "}
          <MentionPill
            kind="agent"
            label="Copy editor"
            hue="aurora"
            href="#agent-copy-editor"
          />{" "}
          to check the captions against the guide.
        </p>
      </AgentMessage>
    </div>
  )
}
