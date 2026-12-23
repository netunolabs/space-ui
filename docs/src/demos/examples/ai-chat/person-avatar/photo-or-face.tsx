import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"
import { rollFaceRecipe } from "@/components/ui/faces/face-recipe"
import { OrbFace } from "@/components/ui/faces/orb-face"

const photo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%23d9c7b0'/%3E%3Ccircle cx='16' cy='13' r='6' fill='%238a5a3c'/%3E%3Cpath d='M4 32a12 12 0 0 1 24 0z' fill='%23365e7d'/%3E%3C/svg%3E"

export default function PersonAvatarPhotoOrFace() {
  return (
    <ul className="grid gap-3 text-sm">
      <li className="flex items-center gap-2.5">
        <PersonAvatar name="Ana Ribeiro" image={photo} size={32} />
        Ana Ribeiro
      </li>
      <li className="flex items-center gap-2.5">
        <PersonAvatar
          name="Leo Martins"
          size={32}
          face={
            <OrbFace
              recipe={rollFaceRecipe("orbs", "Leo Martins", { look: "free" })}
              size={32}
            />
          }
        />
        Leo Martins
      </li>
    </ul>
  )
}
