import {
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandPinterest,
} from "@tabler/icons-react"

import {
  PlatformPicker,
  PlatformPickerItem,
} from "@/components/ui/platform-picker"

const accounts = [
  { id: "instagram", name: "Instagram", Icon: IconBrandInstagram },
  { id: "facebook", name: "Facebook", Icon: IconBrandFacebook },
  { id: "pinterest", name: "Pinterest", Icon: IconBrandPinterest },
  { id: "linkedin", name: "LinkedIn", Icon: IconBrandLinkedin },
]

const notConnected = ["pinterest", "linkedin"]

export default function PlatformPickerUnavailable() {
  return (
    <div className="grid gap-6">
      <div className="flex flex-col gap-2">
        <PlatformPicker
          aria-label="Share the catalog"
          defaultValue={["facebook"]}
        >
          {accounts.map(({ id, name, Icon }) => (
            <PlatformPickerItem
              key={id}
              value={id}
              disabled={notConnected.includes(id)}
            >
              <Icon aria-hidden="true" />
              {name}
            </PlatformPickerItem>
          ))}
        </PlatformPicker>
        <p className="text-xs text-muted-foreground">
          Connect Pinterest and LinkedIn in Settings to post there.
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <PlatformPicker
          disabled
          aria-label="Platforms of the published post"
          defaultValue={["instagram", "facebook"]}
        >
          {accounts.slice(0, 2).map(({ id, name, Icon }) => (
            <PlatformPickerItem key={id} value={id}>
              <Icon aria-hidden="true" />
              {name}
            </PlatformPickerItem>
          ))}
        </PlatformPicker>
        <p className="text-xs text-muted-foreground">
          Already published: the platforms can't change.
        </p>
      </div>
    </div>
  )
}
