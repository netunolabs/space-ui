import { IconX } from "@tabler/icons-react"
import { useState } from "react"

import { buttonVariants } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectClear,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const networks = [
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "tiktok", label: "TikTok" },
  { value: "threads", label: "Threads" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "youtube", label: "YouTube Shorts" },
]

export default function SelectMultiple() {
  const [selected, setSelected] = useState(["instagram", "tiktok", "threads"])

  return (
    <Field className="max-w-xs">
      <FieldLabel>Publish to</FieldLabel>
      <Select
        multiple
        value={selected}
        onValueChange={setSelected}
        placeholder="No networks yet"
      >
        <div className="flex items-center gap-1">
          <SelectTrigger className="min-w-0 flex-1">
            <SelectValue maxLabels={2} />
          </SelectTrigger>
          <SelectClear
            aria-label="Clear networks"
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          >
            <IconX />
          </SelectClear>
        </div>
        <SelectContent>
          {networks.map((network) => (
            <SelectItem key={network.value} value={network.value}>
              {network.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldDescription>
        {selected.length} of {networks.length} networks
      </FieldDescription>
    </Field>
  )
}
