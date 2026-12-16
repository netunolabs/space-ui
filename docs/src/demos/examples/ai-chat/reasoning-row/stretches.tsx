import { IconPhoto } from "@tabler/icons-react"

import {
  ReasoningImage,
  ReasoningRow,
} from "@/components/ui/ai-chat/reasoning-row"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

export default function ReasoningRowStretches() {
  return (
    <div className="grid w-full max-w-xl">
      <ReasoningRow duration={1}>
        <p>The person sent a photo and asked for a short caption for it.</p>
      </ReasoningRow>
      <WorkRow
        icon={IconPhoto}
        verb="Opened"
        object="the attached photo"
        duration={2}
      />
      <ReasoningRow duration={6}>
        <p>
          <ReasoningImage alt="Holiday Kit on the counter, with a red bow and pine branches" />
        </p>
        <p>
          The photo feels like a gift: the caption can open by talking about who
          will get the kit, and close with a question.
        </p>
      </ReasoningRow>
      <ReasoningRow status="stopped" duration={9}>
        <p>Now I choose between the three openings and check the limit of</p>
      </ReasoningRow>
    </div>
  )
}
