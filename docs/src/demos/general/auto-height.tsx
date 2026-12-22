import { useState } from "react"

import { AutoHeight } from "@/components/ui/auto-height"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export default function AutoHeightDemo() {
  const [open, setOpen] = useState(false)

  return (
    <Card className="max-w-sm">
      <AutoHeight>
        <div className="flex flex-col items-start gap-3 text-sm">
          <p className="font-medium">Summer campaign</p>
          <p>It reached 48,200 people this week.</p>
          {open && (
            <ul className="flex list-disc flex-col gap-2 pl-4 text-muted-foreground">
              <li>Instagram brought 31,000 of them.</li>
              <li>The video ad had the lowest cost per click.</li>
              <li>Most clicks came between 7 and 9 in the evening.</li>
            </ul>
          )}
          <Button
            size="sm"
            variant="outline"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? "Hide details" : "Show details"}
          </Button>
        </div>
      </AutoHeight>
    </Card>
  )
}
