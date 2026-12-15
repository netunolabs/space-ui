import {
  IconBrandInstagram,
  IconBrandTiktok,
  IconBrandX,
} from "@tabler/icons-react"
import { useState } from "react"

import {
  PlatformPicker,
  PlatformPickerItem,
} from "@/components/ui/platform-picker"

const names: Record<string, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  x: "X",
}

const list = new Intl.ListFormat("en-US", { type: "conjunction" })

export default function PlatformPickerAtLeastOne() {
  const [selected, setSelected] = useState(["tiktok"])
  const [blocked, setBlocked] = useState(false)

  return (
    <div className="flex flex-col gap-3">
      <PlatformPicker
        aria-label="Reel destinations"
        value={selected}
        onValueChange={(next) => {
          setBlocked(next.length === 0)
          if (next.length > 0) setSelected(next)
        }}
      >
        <PlatformPickerItem value="instagram">
          <IconBrandInstagram aria-hidden="true" />
          Instagram
        </PlatformPickerItem>
        <PlatformPickerItem value="tiktok">
          <IconBrandTiktok aria-hidden="true" />
          TikTok
        </PlatformPickerItem>
        <PlatformPickerItem value="x">
          <IconBrandX aria-hidden="true" />X
        </PlatformPickerItem>
      </PlatformPicker>
      <p role="status" className="text-sm text-muted-foreground">
        {blocked
          ? "A reel needs at least one platform."
          : `The reel goes to ${list.format(selected.map((id) => names[id]))}.`}
      </p>
    </div>
  )
}
