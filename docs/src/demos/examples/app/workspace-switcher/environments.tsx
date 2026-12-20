import { IconPencil, IconPlugConnected, IconTrash } from "@tabler/icons-react"
import { useState } from "react"

import {
  WorkspaceSwitcher,
  type WorkspaceSwitcherItem,
} from "@/components/ui/app/workspace-switcher"
import { MenuItem } from "@/components/ui/menu"

const environments: WorkspaceSwitcherItem[] = [
  {
    id: "production",
    label: "Production",
    description: "api.example.com",
    meta: "us-east",
    status: "online",
  },
  {
    id: "staging",
    label: "Staging",
    description: "staging.example.com",
    meta: "eu-west",
    status: "checking",
  },
  {
    id: "local",
    label: "Local",
    description: "localhost:8787",
    meta: "this machine",
    status: "offline",
  },
]

export default function WorkspaceSwitcherEnvironments() {
  const [environmentId, setEnvironmentId] = useState("production")
  const current = environments.find(({ id }) => id === environmentId)

  return (
    <WorkspaceSwitcher
      className="max-w-64"
      items={environments}
      value={environmentId}
      onValueChange={setEnvironmentId}
      label="Switch environment"
      placeholder="No environment"
      groupLabel="Environments"
      statusLabels={{ online: "Responding", offline: "Not responding" }}
      actions={
        <>
          <MenuItem>
            <IconPlugConnected aria-hidden="true" />
            Connect environment…
          </MenuItem>
          {current && (
            <MenuItem>
              <IconPencil aria-hidden="true" />
              Edit {current.label}
            </MenuItem>
          )}
          {current && (
            <MenuItem variant="destructive">
              <IconTrash aria-hidden="true" />
              Remove {current.label}
            </MenuItem>
          )}
        </>
      }
    />
  )
}
