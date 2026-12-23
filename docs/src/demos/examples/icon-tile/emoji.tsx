import { IconTile } from "@/components/ui/icon-tile"

const pages = [
  { emoji: "🎁", name: "Holiday campaign", hue: "mars" },
  { emoji: "📦", name: "Product launch", hue: "saturn" },
  { emoji: "🌱", name: "Community", hue: "aurora" },
] as const

export default function IconTileEmoji() {
  return (
    <ul className="grid gap-2 text-sm">
      {pages.map(({ emoji, name, hue }) => (
        <li key={name} className="flex items-center gap-2">
          <IconTile hue={hue}>{emoji}</IconTile>
          {name}
        </li>
      ))}
    </ul>
  )
}
