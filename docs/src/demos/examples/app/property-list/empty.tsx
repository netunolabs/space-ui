import { useState } from "react"

import {
  PropertyList,
  type PropertyListItem,
} from "@/components/ui/app/property-list"
import { Button } from "@/components/ui/button"

const finished: PropertyListItem[] = [
  { label: "Status", value: "200", mono: true },
  { label: "Duration", value: "0.86 s" },
]

export default function PropertyListEmpty() {
  const [items, setItems] = useState<PropertyListItem[]>([])

  return (
    <div className="flex w-full max-w-xs flex-col items-start gap-4">
      <PropertyList
        className="w-full"
        items={items}
        emptyLabel="No details until the request finishes."
      />
      <Button
        size="compact"
        variant="outline"
        onClick={() => setItems(items.length > 0 ? [] : finished)}
      >
        {items.length > 0 ? "Clear" : "Finish the request"}
      </Button>
    </div>
  )
}
