import { useId, useState } from "react"

import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"
import { Input } from "@/components/ui/input"

export default function PersonAvatarInitials() {
  const [name, setName] = useState("Beatriz Couto Lima")
  const inputId = useId()

  return (
    <div className="grid w-full max-w-sm gap-4 text-sm">
      <div className="grid gap-1.5">
        <label htmlFor={inputId} className="font-medium">
          Nome de quem aprova
        </label>
        <Input
          id={inputId}
          value={name}
          onValueChange={(value) => setName(value)}
        />
      </div>
      <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2.5">
        <dt className="text-muted-foreground">Duas letras</dt>
        <dd className="flex items-center gap-2">
          <PersonAvatar name={name} size={28} />
          <PersonAvatar name={name} size={20} />
          <PersonAvatar name={name} size={14} />
        </dd>
        <dt className="text-muted-foreground">Uma letra</dt>
        <dd className="flex items-center gap-2">
          <PersonAvatar name={name} initials={1} size={28} />
          <PersonAvatar name={name} initials={1} size={20} />
          <PersonAvatar name={name} initials={1} size={14} />
        </dd>
      </dl>
    </div>
  )
}
