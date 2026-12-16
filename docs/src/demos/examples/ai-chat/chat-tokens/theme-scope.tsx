import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"

const themes = ["light", "dark"] as const

export default function ChatTokensThemeScope() {
  return (
    <div className="grid w-full max-w-xl gap-3 sm:grid-cols-2">
      {themes.map((theme) => (
        <section
          key={theme}
          data-theme={theme}
          aria-label={theme === "light" ? "Light theme" : "Dark theme"}
          className="grid gap-2 rounded-xl bg-background p-3 text-sm text-foreground ring-1 ring-border"
        >
          <p className="justify-self-end rounded-[10px] bg-surface-recessed px-3 py-2">
            Can we raise the remarketing budget?
          </p>
          <p className="flex items-center gap-2 font-medium">
            <AgentAvatar hue="nebula" size={14} />
            Budget control
          </p>
          <p className="text-muted-foreground">
            Yes: cost per purchase fell in the last 7 days.
          </p>
          <p className="flex items-center justify-between gap-2">
            <span className="rounded-md bg-status-warning/12 px-1.5 py-0.5 text-xs font-medium text-status-warning-text">
              Waiting for you
            </span>
            <span className="text-xs text-faint-foreground">12 min ago</span>
          </p>
        </section>
      ))}
    </div>
  )
}
