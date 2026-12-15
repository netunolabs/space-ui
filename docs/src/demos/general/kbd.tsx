import { Kbd, KbdGroup } from "@/components/ui/kbd"

const shortcuts = [
  { action: "Search campaigns", keys: ["⌘", "K"] },
  { action: "Send message", keys: ["⌘", "↵"] },
  { action: "New line", keys: ["⇧", "↵"] },
  { action: "Close panel", keys: ["Esc"] },
]

const keyNames: Record<string, string> = {
  "⌘": "Command",
  "↵": "Enter",
  "⇧": "Shift",
}

function Key({ glyph }: { glyph: string }) {
  const name = keyNames[glyph]
  if (!name) return <Kbd>{glyph}</Kbd>
  return (
    <Kbd>
      <span aria-hidden="true">{glyph}</span>
      <span className="sr-only">{name}</span>
    </Kbd>
  )
}

export default function KbdShortcuts() {
  return (
    <dl className="flex w-full max-w-xs flex-col gap-3 text-sm">
      {shortcuts.map(({ action, keys }) => (
        <div key={action} className="flex items-center justify-between gap-4">
          <dt className="text-muted-foreground">{action}</dt>
          <dd>
            <KbdGroup>
              {keys.map((key) => (
                <Key key={key} glyph={key} />
              ))}
            </KbdGroup>
          </dd>
        </div>
      ))}
    </dl>
  )
}
