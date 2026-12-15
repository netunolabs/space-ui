import {
  IconChartBar,
  IconCopy,
  IconDotsVertical,
  IconLink,
  IconPencil,
  IconTrash,
} from "@tabler/icons-react"
import { useShortcut } from "@ui-sdk/react/shortcuts"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIcon,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu"

export default function MenuPostActions() {
  const [chosen, setChosen] = useState("")

  useShortcut("mod+e", () => setChosen("Edit post"))
  useShortcut("mod+d", () => setChosen("Duplicate"))

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center gap-3 rounded-xl border bg-card p-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">Holiday kit reel</p>
          <p className="text-xs text-muted-foreground">
            Scheduled for Dec 18, 9:00 AM
          </p>
        </div>
        <Menu onAction={setChosen}>
          <MenuTrigger
            render={<Button variant="ghost" size="icon-sm" />}
            aria-label="Post actions"
          >
            <IconDotsVertical />
          </MenuTrigger>
          <MenuContent align="end">
            <MenuItem value="Edit post" shortcut="mod+e">
              <MenuItemIcon>
                <IconPencil />
              </MenuItemIcon>
              Edit post
            </MenuItem>
            <MenuItem value="Duplicate" shortcut="mod+d">
              <MenuItemIcon>
                <IconCopy />
              </MenuItemIcon>
              Duplicate
            </MenuItem>
            <MenuItem value="Copy link">
              <MenuItemIcon>
                <IconLink />
              </MenuItemIcon>
              Copy link
            </MenuItem>
            <MenuItem value="View insights">
              <MenuItemIcon>
                <IconChartBar />
              </MenuItemIcon>
              View insights
            </MenuItem>
            <MenuSeparator />
            <MenuItem value="Delete" variant="destructive">
              <MenuItemIcon>
                <IconTrash />
              </MenuItemIcon>
              Delete
            </MenuItem>
          </MenuContent>
        </Menu>
      </div>
      <p className="text-xs text-muted-foreground">
        {chosen ? `You chose: ${chosen}` : "Open the menu on the post."}
      </p>
    </div>
  )
}
