import {
  IconCalendar,
  IconChartBar,
  IconFolder,
  IconPalette,
} from "@tabler/icons-react"

import { IconTile } from "@/components/ui/icon-tile"

const spaces = [
  { name: "Files", hue: "graphite", icon: IconFolder },
  { name: "Results", hue: "tide", icon: IconChartBar },
  { name: "Brand", hue: "nebula", icon: IconPalette },
  { name: "Calendar", hue: "saturn", icon: IconCalendar },
] as const

export default function IconTileDemo() {
  return (
    <ul className="grid w-full max-w-sm grid-cols-2 gap-3 text-sm">
      {spaces.map(({ name, hue, icon: Glyph }) => (
        <li
          key={name}
          className="flex items-center gap-3 rounded-xl border p-3 font-medium"
        >
          <IconTile hue={hue} size="md">
            <Glyph stroke={1.75} />
          </IconTile>
          {name}
        </li>
      ))}
    </ul>
  )
}
