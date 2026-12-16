import { IconPhoto } from "@tabler/icons-react"
import { useRef, useState } from "react"

import { CreditsMeter } from "@/components/ui/ai-chat/credits-meter"
import { Button } from "@/components/ui/button"

const BATCH = 4

export default function CreditMeterRunningOut() {
  const [used, setUsed] = useState(24)
  const [total, setTotal] = useState(40)
  const [open, setOpen] = useState(false)
  const generateButton = useRef<HTMLButtonElement>(null)

  const generate = () => {
    if (used + BATCH > total) setOpen(true)
    else setUsed((current) => current + BATCH)
  }

  return (
    <div className="flex w-full max-w-md items-center justify-between gap-3">
      <Button
        ref={generateButton}
        variant="outline"
        size="compact"
        onClick={generate}
      >
        <IconPhoto aria-hidden="true" stroke={1.75} />
        Generate {BATCH} images
      </Button>
      <span className="text-xs text-muted-foreground tabular-nums">
        {used} of {total} images this month
      </span>
      <CreditsMeter
        usage={[{ id: "images", label: "Images", unit: "image", used, total }]}
        renewsOn="2027-01-01"
        exhaustedNote="You're out of images for the month."
        blockedAction={{
          label: `Generate ${BATCH} images`,
          credits: BATCH,
          icon: IconPhoto,
        }}
        open={open}
        onOpenChange={setOpen}
        finalFocus={generateButton}
        onUpgrade={() => setTotal(total + 100)}
      />
    </div>
  )
}
