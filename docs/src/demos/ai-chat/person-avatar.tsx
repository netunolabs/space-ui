import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"

export default function PersonAvatarDemo() {
  return (
    <ul className="grid w-full max-w-md gap-3 text-sm">
      <li className="flex items-center gap-2.5">
        <PersonAvatar name="Ana Ribeiro" size={24} />
        <p className="min-w-0">
          <span className="font-medium">Ana Ribeiro</span>{" "}
          <span className="text-muted-foreground">
            asked to approve the Holiday Kit budget
          </span>
        </p>
      </li>
      <li className="flex items-center gap-2.5">
        <PersonAvatar name="Marcos" size={24} />
        <p className="min-w-0">
          <span className="font-medium">Marcos</span>{" "}
          <span className="text-muted-foreground">
            commented on the Holiday Kit carousel
          </span>
        </p>
      </li>
      <li className="flex items-center gap-2.5">
        <PersonAvatar
          name="@lumicosmetics"
          hue="mars"
          tone="brand"
          shape="square"
          initials={1}
          size={24}
        />
        <p className="min-w-0">
          <span className="font-medium">@lumicosmetics</span>{" "}
          <span className="text-muted-foreground">
            Instagram account connected
          </span>
        </p>
      </li>
    </ul>
  )
}
