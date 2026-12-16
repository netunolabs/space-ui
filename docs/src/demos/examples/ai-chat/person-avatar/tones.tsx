import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"

export default function PersonAvatarTones() {
  return (
    <ul className="grid w-full max-w-md gap-3 text-sm">
      <li className="flex items-center gap-2.5">
        <PersonAvatar name="Rafael Nunes" size={24} />
        <span>
          <span className="font-medium">Rafael Nunes</span>
          <span className="block text-[13px] text-muted-foreground">
            Marketing team, no color
          </span>
        </span>
      </li>
      <li className="flex items-center gap-2.5">
        <PersonAvatar name="Sea Salt Studio" hue="tide" size={24} />
        <span>
          <span className="font-medium">Sea Salt Studio</span>
          <span className="block text-[13px] text-muted-foreground">
            Client account, in the Paid media color
          </span>
        </span>
      </li>
      <li className="flex items-center gap-2.5">
        <PersonAvatar name="Orbit" tone="brand" initials={1} size={24} />
        <span>
          <span className="font-medium">Orbit</span>
          <span className="block text-[13px] text-muted-foreground">
            The brand itself, solid and with the white letter
          </span>
        </span>
      </li>
    </ul>
  )
}
