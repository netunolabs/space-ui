import { createPopoverController } from "@ui-sdk/react/popover"
import { useState } from "react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"

type Campaign = { id: string; name: string; budget: number }

function BudgetForm({
  campaign,
  onSave,
}: {
  campaign: Campaign
  onSave: (budget: number) => void
}) {
  return (
    <form
      method="dialog"
      onSubmit={(event) => {
        onSave(Number(new FormData(event.currentTarget).get("budget")))
      }}
    >
      <PopoverTitle>{campaign.name}</PopoverTitle>
      <Field name="budget" className="mt-2">
        <FieldLabel>Daily budget in USD</FieldLabel>
        <Input
          type="number"
          required
          min={1}
          defaultValue={String(campaign.budget)}
        />
        <FieldError>Enter whole dollars, from 1.</FieldError>
      </Field>
      <Button type="submit" size="sm" className="mt-2">
        Save budget
      </Button>
    </form>
  )
}

export default function PopoverSharedEditor() {
  const [popover] = useState(() => createPopoverController<Campaign>())
  const [campaigns, setCampaigns] = useState<Campaign[]>([
    { id: "spring", name: "Spring launch", budget: 80 },
    { id: "cart", name: "Cart reminders", budget: 35 },
    { id: "brand", name: "Brand awareness", budget: 120 },
  ])

  const saveBudget = (id: string, budget: number) =>
    setCampaigns((list) =>
      list.map((item) => (item.id === id ? { ...item, budget } : item)),
    )

  return (
    <>
      <ul className="w-full max-w-sm divide-y rounded-xl border text-sm">
        {campaigns.map((campaign) => (
          <li key={campaign.id} className="flex items-center gap-3 px-4 py-2">
            <span className="flex-1">{campaign.name}</span>
            <span className="text-muted-foreground tabular-nums">
              ${campaign.budget}/day
            </span>
            <PopoverTrigger
              controller={popover}
              payload={campaign}
              aria-label={`Edit budget of ${campaign.name}`}
              className={buttonVariants({ variant: "outline", size: "xs" })}
            >
              Edit
            </PopoverTrigger>
          </li>
        ))}
      </ul>
      <Popover controller={popover}>
        <PopoverContent<Campaign> align="end" className="w-60">
          {({ payload }) =>
            payload && (
              <BudgetForm
                key={payload.id}
                campaign={payload}
                onSave={(budget) => saveBudget(payload.id, budget)}
              />
            )
          }
        </PopoverContent>
      </Popover>
    </>
  )
}
