import { ReasoningRow } from "@/components/ui/ai-chat/reasoning-row"

export default function ReasoningRowDemo() {
  return (
    <ReasoningRow className="w-full max-w-xl" duration={4} defaultOpen>
      <p>
        The person wants a light tone and up to 150 characters. The brand guide
        avoids the word cheap.
      </p>
      <p>
        I'll start with the Holiday Kit captions that got the most saves in
        November: a short sentence, one benefit and a question at the end.
      </p>
    </ReasoningRow>
  )
}
