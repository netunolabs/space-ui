import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"

export default function PersonAvatarDemo() {
  return (
    <ul className="grid w-full max-w-md gap-3 text-sm">
      <li className="flex items-center gap-2.5">
        <PersonAvatar name="Ana Ribeiro" size={24} />
        <p className="min-w-0">
          <span className="font-medium">Ana Ribeiro</span>{" "}
          <span className="text-muted-foreground">
            pediu para aprovar o orçamento do Kit Natal
          </span>
        </p>
      </li>
      <li className="flex items-center gap-2.5">
        <PersonAvatar name="Marcos" size={24} />
        <p className="min-w-0">
          <span className="font-medium">Marcos</span>{" "}
          <span className="text-muted-foreground">
            comentou no carrossel do Kit Natal
          </span>
        </p>
      </li>
      <li className="flex items-center gap-2.5">
        <PersonAvatar
          name="@lumicosmeticos"
          hue="marte"
          tone="brand"
          shape="square"
          initials={1}
          size={24}
        />
        <p className="min-w-0">
          <span className="font-medium">@lumicosmeticos</span>{" "}
          <span className="text-muted-foreground">
            conta do Instagram conectada
          </span>
        </p>
      </li>
    </ul>
  )
}
