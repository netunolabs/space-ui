import {
  IconBulbFilled,
  IconCompassFilled,
  IconPuzzleFilled,
  IconStarFilled,
} from "@tabler/icons-react"
import { registerShortcut } from "@ui-sdk/core/shortcuts"
import { type ReactNode, useEffect, useState } from "react"

import {
  NavRail,
  NavRailContent,
  NavRailHeader,
  NavRailItem,
} from "@/components/ui/app/nav-rail"

type Destination = { id: string; name: string; icon: ReactNode; keys: string }

const destinations: Destination[] = [
  { id: "explore", name: "Explore", icon: <IconCompassFilled />, keys: "1" },
  { id: "starred", name: "Starred", icon: <IconStarFilled />, keys: "2" },
  { id: "ideas", name: "Ideas", icon: <IconBulbFilled />, keys: "3" },
  { id: "plugins", name: "Plugins", icon: <IconPuzzleFilled />, keys: "4" },
]

export default function NavRailShortcuts() {
  const [here, setHere] = useState("explore")

  useEffect(() => {
    const offs = destinations.map(({ id, keys }) =>
      registerShortcut(keys, () => setHere(id)),
    )
    return () => {
      for (const off of offs) off()
    }
  }, [])

  return (
    <div className="flex h-[280px] w-full max-w-sm overflow-hidden rounded-xl bg-background ring-1 ring-border">
      <NavRail aria-label="Destinations">
        <NavRailHeader>
          <IconCompassFilled aria-hidden="true" className="size-4.5" />
          <span className="sr-only">Fieldnotes</span>
        </NavRailHeader>
        <NavRailContent>
          {destinations.map(({ id, name, icon, keys }) => (
            <NavRailItem
              key={id}
              icon={icon}
              label={name}
              shortcut={keys}
              current={id === here}
              onClick={() => setHere(id)}
            />
          ))}
        </NavRailContent>
      </NavRail>
      <p className="flex-1 p-4 text-sm text-muted-foreground">
        Press 1 to 4 to move between the sections.
      </p>
    </div>
  )
}
