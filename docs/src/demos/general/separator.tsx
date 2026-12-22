import { Button } from "@/components/ui/button"
import { Separator, SeparatorLabel } from "@/components/ui/separator"

export default function SeparatorDemo() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-5">
      <Button variant="outline">Upload a file</Button>
      <SeparatorLabel>or</SeparatorLabel>
      <Button variant="outline">Paste a link</Button>
      <Separator />
      <p className="text-sm text-muted-foreground">
        Images and videos, up to 200 MB.
      </p>
    </div>
  )
}
