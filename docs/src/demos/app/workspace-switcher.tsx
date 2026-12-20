import { IconPlus } from "@tabler/icons-react"
import { useState } from "react"

import { WorkspaceSwitcher } from "@/components/ui/app/workspace-switcher"
import { MenuItem } from "@/components/ui/menu"

const workspaces = [
  { id: "northwind", label: "Northwind", description: "Pro plan" },
  { id: "acme", label: "Acme Studio", description: "Team plan" },
  { id: "globex", label: "Globex", description: "Free plan" },
]

export default function WorkspaceSwitcherDemo() {
  const [workspace, setWorkspace] = useState("northwind")

  return (
    <WorkspaceSwitcher
      className="max-w-60"
      items={workspaces}
      value={workspace}
      onValueChange={setWorkspace}
      actions={
        <MenuItem>
          <IconPlus aria-hidden="true" />
          Create workspace
        </MenuItem>
      }
    />
  )
}
