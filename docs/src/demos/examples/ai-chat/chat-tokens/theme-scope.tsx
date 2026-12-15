import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"

const themes = ["light", "dark"] as const

export default function ChatTokensThemeScope() {
  return (
    <div className="grid w-full max-w-xl gap-3 sm:grid-cols-2">
      {themes.map((theme) => (
        <section
          key={theme}
          data-theme={theme}
          aria-label={theme === "light" ? "Tema claro" : "Tema escuro"}
          className="grid gap-2 rounded-xl bg-background p-3 text-sm text-foreground ring-1 ring-border"
        >
          <p className="justify-self-end rounded-[10px] bg-surface-recessed px-3 py-2">
            Dá para subir a verba do remarketing?
          </p>
          <p className="flex items-center gap-2 font-medium">
            <AgentAvatar hue="nebulosa" size={14} />
            Controle de verba
          </p>
          <p className="text-muted-foreground">
            Dá: o custo por compra caiu nos últimos 7 dias.
          </p>
          <p className="flex items-center justify-between gap-2">
            <span className="rounded-md bg-status-warning/12 px-1.5 py-0.5 text-xs font-medium text-status-warning-text">
              Aguardando você
            </span>
            <span className="text-xs text-faint-foreground">há 12 min</span>
          </p>
        </section>
      ))}
    </div>
  )
}
