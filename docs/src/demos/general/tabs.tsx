import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs"

const panel = "grid gap-1 rounded-xl border p-4 text-sm"

export default function TabsDemo() {
  return (
    <Tabs defaultValue="overview" className="w-full max-w-md">
      <TabsList aria-label="Post insights">
        <TabsTab value="overview">Overview</TabsTab>
        <TabsTab value="comments">Comments</TabsTab>
        <TabsTab value="audience">Audience</TabsTab>
      </TabsList>
      <TabsPanel value="overview" className={panel}>
        <span className="text-2xl font-semibold tabular-nums">12,480</span>
        <span className="text-muted-foreground">
          accounts reached, 3.1× your usual post
        </span>
      </TabsPanel>
      <TabsPanel value="comments" className={panel}>
        <span className="text-2xl font-semibold tabular-nums">86</span>
        <span className="text-muted-foreground">
          comments, 9 still waiting for a reply
        </span>
      </TabsPanel>
      <TabsPanel value="audience" className={panel}>
        <span className="text-2xl font-semibold tabular-nums">68%</span>
        <span className="text-muted-foreground">
          aged 25 to 34, mostly in São Paulo and Rio
        </span>
      </TabsPanel>
    </Tabs>
  )
}
