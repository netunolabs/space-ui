import {
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandTiktok,
  IconBrandYoutube,
} from "@tabler/icons-react"
import { useId } from "react"

import {
  PlatformPicker,
  PlatformPickerItem,
} from "@/components/ui/platform-picker"

const platforms = [
  { id: "instagram", label: "Instagram", Icon: IconBrandInstagram },
  { id: "facebook", label: "Facebook", Icon: IconBrandFacebook },
  { id: "tiktok", label: "TikTok", Icon: IconBrandTiktok },
  { id: "youtube", label: "YouTube", Icon: IconBrandYoutube },
  { id: "linkedin", label: "LinkedIn", Icon: IconBrandLinkedin },
]

export default function PlatformPickerPublishTo() {
  const labelId = useId()

  return (
    <div className="flex max-w-md flex-col gap-3">
      <span id={labelId} className="text-sm font-medium">
        Publish to
      </span>
      <PlatformPicker
        aria-labelledby={labelId}
        defaultValue={["instagram", "facebook"]}
      >
        {platforms.map(({ id, label, Icon }) => (
          <PlatformPickerItem key={id} value={id}>
            <Icon aria-hidden="true" />
            {label}
          </PlatformPickerItem>
        ))}
      </PlatformPicker>
    </div>
  )
}
