import { IconRocket } from "@tabler/icons-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export default function TooltipDisabledReason() {
  const [budget, setBudget] = useState("")
  const missing = !(Number(budget.replace(",", ".")) > 0)

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Field>
        <FieldLabel>Daily budget (R$)</FieldLabel>
        <Input
          inputMode="decimal"
          placeholder="50"
          value={budget}
          onValueChange={setBudget}
        />
      </Field>
      <Tooltip disabled={!missing}>
        <TooltipTrigger
          render={
            <Button
              className="self-start"
              disabled={missing}
              hoverableWhenDisabled
            />
          }
        >
          <IconRocket />
          Boost post
        </TooltipTrigger>
        <TooltipContent side="right">
          Set a daily budget to boost
        </TooltipContent>
      </Tooltip>
    </div>
  )
}
