import { IconX } from "@tabler/icons-react"

import { Field, FieldLabel } from "@/components/ui/field"
import {
  type Token,
  TokenInput,
  TokenInputEditor,
  TokenInputSuggestions,
  TokenInputToken,
  TokenInputTokenRemove,
  type TokenInputValue,
} from "@/components/ui/token-input"

const teammates = [
  { value: "joana", label: "Joana Lima" },
  { value: "rafael", label: "Rafael Souza" },
  { value: "kenji", label: "Kenji Ito" },
]

const note: TokenInputValue = [
  { type: "member", value: "joana", label: "Joana Lima" },
  " can you check the price on slide 3 before Friday?",
]

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")

function renderTeammate(token: Token) {
  return (
    <TokenInputToken className="gap-1 ps-0.5">
      <span
        aria-hidden="true"
        className="grid size-4 place-items-center rounded-full bg-primary text-[0.5625rem] text-primary-foreground"
      >
        {initials(token.label)}
      </span>
      {token.label}
      <TokenInputTokenRemove>
        <IconX aria-hidden="true" />
      </TokenInputTokenRemove>
    </TokenInputToken>
  )
}

export default function TokenInputCustomTokens() {
  return (
    <Field className="max-w-md">
      <FieldLabel>Note for the team</FieldLabel>
      <TokenInput
        defaultValue={note}
        renderToken={renderTeammate}
        getTokenDescription={() => "teammate"}
      >
        <TokenInputEditor placeholder="Type @ to bring someone in…" />
        <TokenInputSuggestions
          triggers={[{ char: "@", type: "member", items: teammates }]}
        />
      </TokenInput>
    </Field>
  )
}
