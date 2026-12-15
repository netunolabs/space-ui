import { IconMicrophone } from "@tabler/icons-react"
import { Kbd } from "@/components/ui/kbd"

export default function KbdInverse() {
  return (
    <p className="flex items-center gap-2 rounded-lg bg-foreground px-3 py-2 text-sm text-background">
      <IconMicrophone aria-hidden="true" className="size-4" />
      Recording. Press <Kbd variant="inverse">Esc</Kbd> to stop.
    </p>
  )
}
