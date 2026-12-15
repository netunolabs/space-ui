import { useState } from "react"

import { Field, FieldLabel } from "@/components/ui/field"
import { Slider, SliderControl, SliderValue } from "@/components/ui/slider"

const usd = {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
} as const

const saveBudget = (budget: number) =>
  new Promise<number>((resolve) => setTimeout(() => resolve(budget), 600))

export default function SliderSaveOnCommit() {
  const [budget, setBudget] = useState(40)
  const [saved, setSaved] = useState(40)
  const [saving, setSaving] = useState<number | null>(null)
  const [saves, setSaves] = useState(0)

  const save = async (value: number) => {
    setSaving(value)
    setSaved(await saveBudget(value))
    setSaves((count) => count + 1)
    setSaving((current) => (current === value ? null : current))
  }

  const status =
    budget === saved ? "Saved" : budget === saving ? "Saving…" : "Not saved yet"

  return (
    <Field className="max-w-sm">
      <Slider
        value={budget}
        onValueChange={setBudget}
        onValueCommit={(value) => void save(value)}
        min={5}
        max={200}
        step={5}
        format={usd}
      >
        <div className="flex items-baseline justify-between">
          <FieldLabel>Daily ad budget</FieldLabel>
          <SliderValue />
        </div>
        <SliderControl />
      </Slider>
      <p role="status" className="text-sm text-muted-foreground">
        {status} · {saves} {saves === 1 ? "request" : "requests"} sent
      </p>
    </Field>
  )
}
