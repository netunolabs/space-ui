import { IconSearch } from "@tabler/icons-react"
import { useState } from "react"

import { Input, InputClear, InputGroup } from "@/components/ui/input"

const campaigns = [
  "Holiday kit",
  "Back to school",
  "Spring launch",
  "Loyalty week",
  "Black Friday",
]

export default function InputSearchWithClear() {
  const [query, setQuery] = useState("")
  const term = query.trim().toLowerCase()
  const matches = campaigns.filter((name) => name.toLowerCase().includes(term))

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <InputGroup>
        <IconSearch aria-hidden="true" />
        <Input
          aria-label="Search campaigns"
          placeholder="Search campaigns"
          value={query}
          onValueChange={setQuery}
        />
        <InputClear aria-label="Clear search" />
      </InputGroup>
      <p role="status" className="text-xs text-muted-foreground">
        {matches.length} of {campaigns.length} campaigns
      </p>
      <ul className="flex flex-col gap-1 text-sm">
        {matches.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </div>
  )
}
