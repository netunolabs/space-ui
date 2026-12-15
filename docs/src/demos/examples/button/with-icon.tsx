import { IconArrowRight, IconPlus } from "@tabler/icons-react"
import { Button } from "@/components/ui/button"

export default function ButtonWithIcon() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Button>
        <IconPlus /> New campaign
      </Button>
      <Button variant="outline">
        Next step <IconArrowRight />
      </Button>
    </div>
  )
}
