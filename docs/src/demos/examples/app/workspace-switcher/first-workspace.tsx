import { IconPlus } from "@tabler/icons-react"
import { useState } from "react"

import {
  WorkspaceSwitcher,
  type WorkspaceSwitcherItem,
} from "@/components/ui/app/workspace-switcher"
import { MenuItem } from "@/components/ui/menu"

const names = ["Northwind", "Acme Studio", "Globex", "Initech"]

export default function WorkspaceSwitcherFirstWorkspace() {
  const [items, setItems] = useState<WorkspaceSwitcherItem[]>([])
  const [value, setValue] = useState<string | null>(null)
  const next = names[items.length]

  const create = () => {
    if (!next) return
    const id = next.toLowerCase().replace(/\s+/g, "-")
    setItems([...items, { id, label: next, description: "Free plan" }])
    setValue(id)
  }

  return (
    <WorkspaceSwitcher
      className="max-w-60"
      items={items}
      value={value}
      onValueChange={setValue}
      placeholder="No workspace yet"
      actions={
        <MenuItem disabled={!next} onSelect={create}>
          <IconPlus aria-hidden="true" />
          Create workspace
        </MenuItem>
      }
    />
  )
}
