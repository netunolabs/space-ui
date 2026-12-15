import { IconArchive, IconFolderSymlink, IconPin } from "@tabler/icons-react"
import { useState } from "react"

import { buttonVariants } from "@/components/ui/button"
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIcon,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/ui/menu"

const campaigns = [
  { id: "spring", name: "Spring launch", ended: false },
  { id: "loyalty", name: "Loyalty week", ended: false },
  { id: "black-friday", name: "Black Friday 2026", ended: true },
]

const results: Record<string, string> = {
  pin: "Pinned to the top of Holiday kit",
  archive: "Archived",
}

export default function MenuSubmenu() {
  const [status, setStatus] = useState("In Holiday kit")

  return (
    <div className="flex flex-col items-center gap-3">
      <Menu
        onAction={(value) => {
          const target = campaigns.find((item) => item.id === value)
          setStatus(target ? `Moved to ${target.name}` : results[value])
        }}
      >
        <MenuTrigger className={buttonVariants({ variant: "outline" })}>
          Organize ad
        </MenuTrigger>
        <MenuContent className="w-56">
          <MenuItem value="pin">
            <MenuItemIcon>
              <IconPin />
            </MenuItemIcon>
            Pin to the top
          </MenuItem>
          <MenuSub>
            <MenuSubTrigger>
              <MenuItemIcon>
                <IconFolderSymlink />
              </MenuItemIcon>
              Move to campaign
            </MenuSubTrigger>
            <MenuSubContent className="w-52">
              {campaigns.map(({ id, name, ended }) => (
                <MenuItem key={id} value={id} disabled={ended}>
                  {ended ? `${name} (ended)` : name}
                </MenuItem>
              ))}
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuItem value="archive">
            <MenuItemIcon>
              <IconArchive />
            </MenuItemIcon>
            Archive
          </MenuItem>
        </MenuContent>
      </Menu>
      <p className="text-sm text-muted-foreground">{status}</p>
    </div>
  )
}
