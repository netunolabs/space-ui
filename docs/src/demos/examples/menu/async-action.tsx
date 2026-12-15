import { IconLoader2, IconRefresh, IconRocket } from "@tabler/icons-react"
import { useState } from "react"

import { buttonVariants } from "@/components/ui/button"
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIcon,
  MenuTrigger,
} from "@/components/ui/menu"

const later = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default function MenuAsyncAction() {
  const [status, setStatus] = useState("Last synced 2 hours ago")
  const [failedOnce, setFailedOnce] = useState(false)

  async function run(value: string) {
    await later(1500)
    if (value === "boost" && !failedOnce) {
      setFailedOnce(true)
      throw new Error("Meta didn't answer.")
    }
    setStatus(value === "sync" ? "Synced just now" : "Best post boosted")
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <Menu onAction={run} pendingAnnouncement="Working on it">
        <MenuTrigger className={buttonVariants({ variant: "outline" })}>
          Campaign tools
        </MenuTrigger>
        <MenuContent className="w-64">
          <MenuItem value="sync">
            {({ pending }) => (
              <>
                <MenuItemIcon>
                  {pending ? (
                    <IconLoader2 className="animate-spin motion-reduce:animate-none" />
                  ) : (
                    <IconRefresh />
                  )}
                </MenuItemIcon>
                Sync with Meta
              </>
            )}
          </MenuItem>
          <MenuItem value="boost" label="Boost the best post">
            {({ pending, error }) => (
              <>
                <MenuItemIcon>
                  {pending ? (
                    <IconLoader2 className="animate-spin motion-reduce:animate-none" />
                  ) : (
                    <IconRocket />
                  )}
                </MenuItemIcon>
                <span className="flex flex-col">
                  Boost the best post
                  {error instanceof Error && (
                    <span className="text-xs text-status-danger-text">
                      {error.message} Try again.
                    </span>
                  )}
                </span>
              </>
            )}
          </MenuItem>
        </MenuContent>
      </Menu>
      <p className="text-sm text-muted-foreground">{status}</p>
    </div>
  )
}
