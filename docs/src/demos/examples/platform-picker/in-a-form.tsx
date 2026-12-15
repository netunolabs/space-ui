import {
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandThreads,
} from "@tabler/icons-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  PlatformPicker,
  PlatformPickerItem,
} from "@/components/ui/platform-picker"

export default function PlatformPickerInAForm() {
  const [sent, setSent] = useState<string[] | null>(null)

  return (
    <form
      className="flex flex-col items-start gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        setSent(data.getAll("channels").map(String))
      }}
    >
      <PlatformPicker
        name="channels"
        aria-label="Channels for the story"
        defaultValue={["instagram", "threads"]}
      >
        <PlatformPickerItem value="instagram">
          <IconBrandInstagram aria-hidden="true" />
          Instagram
        </PlatformPickerItem>
        <PlatformPickerItem value="facebook">
          <IconBrandFacebook aria-hidden="true" />
          Facebook
        </PlatformPickerItem>
        <PlatformPickerItem value="threads">
          <IconBrandThreads aria-hidden="true" />
          Threads
        </PlatformPickerItem>
      </PlatformPicker>
      <Button type="submit" size="sm">
        Schedule story
      </Button>
      {sent && (
        <output className="font-mono text-xs text-muted-foreground">
          channels = {JSON.stringify(sent)}
        </output>
      )}
    </form>
  )
}
