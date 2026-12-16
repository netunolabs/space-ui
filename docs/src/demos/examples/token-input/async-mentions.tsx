import type {
  TriggerDefinition,
  TriggerMenuDataItem,
} from "@ui-sdk/react/trigger-menu"

import { Field, FieldLabel } from "@/components/ui/field"
import {
  TokenInput,
  TokenInputEditor,
  TokenInputSuggestions,
} from "@/components/ui/token-input"

const profiles = [
  "aurora.studio",
  "bia.photographer",
  "tide.home",
  "cafe.saturn",
  "lumi.cosmetics",
  "studio.mars",
]

function searchProfiles(query: string, { signal }: { signal: AbortSignal }) {
  return new Promise<TriggerMenuDataItem[]>((resolve, reject) => {
    const timer = setTimeout(() => {
      const found = profiles.filter((handle) =>
        handle.includes(query.toLowerCase()),
      )
      resolve(found.map((handle) => ({ value: handle, label: `@${handle}` })))
    }, 700)
    signal.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })
}

const mentions: TriggerDefinition[] = [
  { char: "@", type: "mention", pattern: /[\w.]/, items: searchProfiles },
]

export default function TokenInputAsyncMentions() {
  return (
    <Field className="max-w-md">
      <FieldLabel>Collab post</FieldLabel>
      <TokenInput>
        <TokenInputEditor placeholder="Type @ and part of a profile name…" />
        <TokenInputSuggestions
          triggers={mentions}
          emptyText="No profile with that name."
        />
      </TokenInput>
    </Field>
  )
}
