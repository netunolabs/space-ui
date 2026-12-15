import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"

export default function PersonAvatarTones() {
  return (
    <ul className="grid w-full max-w-md gap-3 text-sm">
      <li className="flex items-center gap-2.5">
        <PersonAvatar name="Rafael Nunes" size={24} />
        <span>
          <span className="font-medium">Rafael Nunes</span>
          <span className="block text-[13px] text-muted-foreground">
            Equipe de marketing, sem cor
          </span>
        </span>
      </li>
      <li className="flex items-center gap-2.5">
        <PersonAvatar name="Ateliê Flor de Sal" hue="mare" size={24} />
        <span>
          <span className="font-medium">Ateliê Flor de Sal</span>
          <span className="block text-[13px] text-muted-foreground">
            Conta do cliente, na cor da Mídia paga
          </span>
        </span>
      </li>
      <li className="flex items-center gap-2.5">
        <PersonAvatar name="Órbita" tone="brand" initials={1} size={24} />
        <span>
          <span className="font-medium">Órbita</span>
          <span className="block text-[13px] text-muted-foreground">
            A própria marca, cheia e com a letra branca
          </span>
        </span>
      </li>
    </ul>
  )
}
