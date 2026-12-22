import { Fragment } from "react"

import { Separator } from "@/components/ui/separator"

const stats = [
  { label: "Posts", value: "24" },
  { label: "Clicks", value: "1,280" },
  { label: "Sales", value: "312" },
]

export default function SeparatorVertical() {
  return (
    <div className="flex gap-6">
      {stats.map(({ label, value }, index) => (
        <Fragment key={label}>
          {index > 0 && <Separator orientation="vertical" />}
          <div className="flex flex-col gap-1">
            <span className="text-lg font-medium tabular-nums">{value}</span>
            <span className="text-sm text-muted-foreground">{label}</span>
          </div>
        </Fragment>
      ))}
    </div>
  )
}
