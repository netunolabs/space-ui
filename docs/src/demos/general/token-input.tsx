import type { TriggerDefinition } from "@ui-sdk/react/trigger-menu"

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import {
  hashtagTrigger,
  TokenInput,
  TokenInputEditor,
  TokenInputSuggestions,
  type TokenInputValue,
} from "@/components/ui/token-input"

const triggers: TriggerDefinition[] = [
  hashtagTrigger(["holidaykit", "giftideas", "handmade", "saopaulo"]),
  {
    char: "@",
    type: "mention",
    items: [
      { value: "lumi.cosmetics", label: "@lumi.cosmetics" },
      { value: "studio.mars", label: "@studio.mars" },
      { value: "cafe.saturn", label: "@cafe.saturn" },
    ],
  },
]

const draft: TokenInputValue = [
  "Gift wrapping is on us this week ",
  { type: "hashtag", value: "holidaykit", label: "#holidaykit" },
  " Photos by ",
  { type: "mention", value: "studio.mars", label: "@studio.mars" },
  " ",
]

export default function TokenInputCaption() {
  return (
    <Field className="max-w-md">
      <FieldLabel>Caption</FieldLabel>
      <TokenInput defaultValue={draft}>
        <TokenInputEditor placeholder="Write the caption…" />
        <TokenInputSuggestions triggers={triggers} />
      </TokenInput>
      <FieldDescription>
        Type # for a hashtag, or @ to tag a profile.
      </FieldDescription>
    </Field>
  )
}
