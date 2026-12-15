import {
  IconDownload,
  IconPhoto,
  IconShare3,
  IconTrash,
} from "@tabler/icons-react"
import { useState } from "react"

import {
  Menu,
  MenuContent,
  MenuContextTrigger,
  MenuItem,
  MenuItemIcon,
  MenuSeparator,
} from "@/components/ui/menu"

export default function MenuContextMenu() {
  const [last, setLast] = useState("")

  return (
    <div className="flex flex-col items-center gap-3">
      <Menu onAction={setLast}>
        <MenuContextTrigger
          tabIndex={0}
          className="flex h-36 w-64 flex-col items-center justify-center gap-1 rounded-xl border border-dashed bg-muted text-sm text-muted-foreground"
        >
          <IconPhoto aria-hidden="true" className="mb-1 size-8" />
          Right-click the cover photo
          <span className="text-xs">or focus it and press Shift+F10</span>
        </MenuContextTrigger>
        <MenuContent>
          <MenuItem value="Download">
            <MenuItemIcon>
              <IconDownload />
            </MenuItemIcon>
            Download
          </MenuItem>
          <MenuItem value="Share">
            <MenuItemIcon>
              <IconShare3 />
            </MenuItemIcon>
            Share
          </MenuItem>
          <MenuSeparator />
          <MenuItem value="Remove" variant="destructive">
            <MenuItemIcon>
              <IconTrash />
            </MenuItemIcon>
            Remove from the post
          </MenuItem>
        </MenuContent>
      </Menu>
      <p className="text-sm text-muted-foreground">
        {last ? `Last action: ${last}` : "No action yet"}
      </p>
    </div>
  )
}
