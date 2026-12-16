import { useId, useState } from "react"

import {
  type MentionItem,
  MentionMenu,
  MentionMenuInput,
} from "@/components/ui/ai-chat/mention-menu"

const team: MentionItem[] = [
  {
    value: "u-natalia",
    label: "Nicholas Souza",
    context: "social media",
    avatar: "person",
  },
  {
    value: "u-rafael",
    label: "Rafael Lima",
    context: "paid traffic",
    avatar: "person",
    hue: "tide",
  },
  {
    value: "u-beatriz",
    label: "Beatriz Rocha",
    context: "design",
    avatar: "person",
    hue: "aurora",
  },
]

const fold = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

export default function MentionMenuStandaloneInput() {
  const field = useId()
  const [query, setQuery] = useState("")
  const [notify, setNotify] = useState<MentionItem[]>([])
  const found = team.filter((person) =>
    fold(person.label).includes(fold(query)),
  )

  const remember = (person: MentionItem) =>
    setNotify((list) =>
      list.some(({ value }) => value === person.value)
        ? list
        : [...list, person],
    )

  return (
    <div className="flex w-full max-w-md flex-col gap-2 pt-32">
      <label htmlFor={field} className="text-sm font-medium">
        Ask for a change to the carousel
      </label>
      <MentionMenu
        groups={[{ id: "team", label: "Team", items: found }]}
        onQueryChange={setQuery}
        onSelect={remember}
      >
        <MentionMenuInput
          id={field}
          placeholder="Explain the change. Use @ to notify someone"
          className="min-h-20 w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-faint-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
        />
      </MentionMenu>
      <p className="text-xs text-muted-foreground">
        {notify.length > 0
          ? `We'll notify: ${notify.map((person) => person.label).join(", ")}`
          : "No one will be notified."}
      </p>
    </div>
  )
}
