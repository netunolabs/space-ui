import { IconRocket } from "@tabler/icons-react"

import { IconTile } from "@/components/ui/icon-tile"

const sizes = [
  { size: "sm", text: "Beside a name" },
  { size: "md", text: "In a row or a card" },
  { size: "lg", text: "At the top of a page" },
] as const

export default function IconTileSizes() {
  return (
    <ul className="grid gap-4 text-sm">
      {sizes.map(({ size, text }) => (
        <li key={size} className="flex items-center gap-3">
          <span className="grid w-12 place-items-center">
            <IconTile hue="uranus" size={size}>
              <IconRocket stroke={1.75} />
            </IconTile>
          </span>
          {text}
        </li>
      ))}
    </ul>
  )
}
