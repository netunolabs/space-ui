import { useSyncExternalStore } from "react"

import { readStored, writeStored } from "~/layout/storage"

export const managers = ["pnpm", "npm", "yarn", "bun"] as const
export type Manager = (typeof managers)[number]

const runners: Record<Manager, string> = {
  pnpm: "pnpm dlx",
  npm: "npx",
  yarn: "yarn dlx",
  bun: "bunx --bun",
}

export const shadcnCommand = (manager: Manager, args: string) =>
  `${runners[manager]} shadcn@latest ${args}`

const KEY = "space-ui-docs-manager"
const listeners = new Set<() => void>()
let current: Manager =
  managers.find((manager) => manager === readStored(KEY)) ?? "pnpm"

export function setManager(manager: Manager) {
  current = manager
  writeStored(KEY, manager)
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useManager(): Manager {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => "pnpm",
  )
}
