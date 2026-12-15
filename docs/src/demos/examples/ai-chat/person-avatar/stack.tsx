import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"

const approvers = ["Ana Ribeiro", "Marcos Teixeira", "Júlia Prado"]

export default function PersonAvatarStack() {
  return (
    <div className="flex w-full max-w-md items-center gap-2.5 rounded-xl border border-border px-3 py-2.5 text-sm">
      <span className="flex -space-x-1">
        {approvers.map((person) => (
          <PersonAvatar
            key={person}
            name={person}
            size={28}
            className="ring-2 ring-background"
          />
        ))}
      </span>
      <p className="min-w-0">
        <span className="font-medium">3 pessoas aprovam</span>{" "}
        <span className="text-muted-foreground">
          os posts da @lumicosmeticos
        </span>
        <span className="sr-only">: {approvers.join(", ")}</span>
      </p>
    </div>
  )
}
