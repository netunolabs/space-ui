import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs"
import { CopyButton } from "./copy-button"
import {
  type Manager,
  managers,
  setManager,
  shadcnCommand,
  useManager,
} from "./package-manager"

const isManager = (value: unknown): value is Manager =>
  managers.some((manager) => manager === value)

export function CommandTabs({ args }: { args: string }) {
  const manager = useManager()

  return (
    <Tabs
      value={manager}
      onValueChange={(value) => {
        if (isManager(value)) setManager(value)
      }}
      className="gap-0 overflow-hidden rounded-xl border border-rule bg-soft"
    >
      <div className="flex h-11 items-center border-b border-rule px-1.5">
        <TabsList aria-label="Package manager" className="h-8 bg-transparent">
          {managers.map((item) => (
            <TabsTab key={item} value={item} className="font-mono text-xs">
              {item}
            </TabsTab>
          ))}
        </TabsList>
      </div>
      {managers.map((item) => {
        const command = shadcnCommand(item, args)
        return (
          <TabsPanel
            key={item}
            value={item}
            className="flex items-center gap-2 py-1.5 pr-1.5 pl-4"
          >
            <pre className="min-w-0 flex-1 overflow-x-auto py-2 font-mono text-[13px] max-sm:break-all max-sm:whitespace-pre-wrap">
              <code>{command}</code>
            </pre>
            <CopyButton text={command} label="Copy command" />
          </TabsPanel>
        )
      })}
    </Tabs>
  )
}
