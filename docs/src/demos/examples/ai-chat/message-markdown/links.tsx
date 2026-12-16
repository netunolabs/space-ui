import { ChatProse, ChatProseLink } from "@/components/ui/ai-chat/chat-prose"

export default function MessageMarkdownLinks() {
  return (
    <ChatProse className="w-full max-w-xl">
      <p>Before the ads go live, it's worth checking:</p>
      <ul>
        <li>
          The rules for text in images in the{" "}
          <ChatProseLink href="https://www.facebook.com/business/help">
            Meta Help Center
          </ChatProseLink>
          .
        </li>
        <li>
          The campaign budget in the{" "}
          <ChatProseLink href="#budget">Budget tab</ChatProseLink>.
        </li>
        <li>
          The voice guide in the{" "}
          <ChatProseLink
            href="https://example.com/brand/voice-guide"
            external={false}
          >
            brand profile
          </ChatProseLink>
          .
        </li>
        <li>
          Questions about the payment slip go to{" "}
          <ChatProseLink href="mailto:finance@example.com">
            finance
          </ChatProseLink>
          .
        </li>
      </ul>
    </ChatProse>
  )
}
