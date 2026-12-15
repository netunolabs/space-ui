import {
  IconArrowDown,
  IconArrowUp,
  IconCornerDownLeft,
} from "@tabler/icons-react"
import { Kbd } from "@/components/ui/kbd"

export default function KbdIcons() {
  return (
    <p className="flex flex-wrap items-center justify-center gap-1.5 text-sm text-muted-foreground">
      <Kbd>
        <IconArrowUp aria-hidden="true" />
        <span className="sr-only">Up arrow</span>
      </Kbd>
      or
      <Kbd>
        <IconArrowDown aria-hidden="true" />
        <span className="sr-only">Down arrow</span>
      </Kbd>
      to move between results,
      <Kbd>
        <IconCornerDownLeft aria-hidden="true" /> Enter
      </Kbd>
      to open one
    </p>
  )
}
