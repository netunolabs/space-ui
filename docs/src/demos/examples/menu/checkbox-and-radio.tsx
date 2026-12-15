import { IconAdjustmentsHorizontal } from "@tabler/icons-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu"

const metrics = ["Reach", "Clicks", "Spend", "Conversions"]
const ranges = ["Last 7 days", "Last 30 days", "This quarter"]

export default function MenuCheckboxAndRadio() {
  const [columns, setColumns] = useState(["Reach", "Spend"])
  const [range, setRange] = useState("Last 30 days")

  return (
    <div className="flex flex-col items-center gap-3">
      <Menu>
        <MenuTrigger render={<Button variant="outline" />}>
          <IconAdjustmentsHorizontal />
          Report view
        </MenuTrigger>
        <MenuContent className="w-52">
          <MenuGroup>
            <MenuGroupLabel>Columns</MenuGroupLabel>
            {metrics.map((metric) => (
              <MenuCheckboxItem
                key={metric}
                value={metric}
                checked={columns.includes(metric)}
                onCheckedChange={(checked) =>
                  setColumns((current) =>
                    checked
                      ? [...current, metric]
                      : current.filter((name) => name !== metric),
                  )
                }
              >
                {metric}
              </MenuCheckboxItem>
            ))}
          </MenuGroup>
          <MenuSeparator />
          <MenuRadioGroup value={range} onValueChange={setRange}>
            <MenuGroupLabel>Period</MenuGroupLabel>
            {ranges.map((label) => (
              <MenuRadioItem key={label} value={label}>
                {label}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuContent>
      </Menu>
      <p className="text-sm text-muted-foreground">
        {range}: {columns.join(", ") || "no columns"}
      </p>
    </div>
  )
}
