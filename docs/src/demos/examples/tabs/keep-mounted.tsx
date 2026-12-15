import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"

const drafts = [
  {
    network: "Instagram",
    caption: "Gift-wrapped and ready in 48 hours. Tap the link in bio 🎁",
  },
  {
    network: "Facebook",
    caption:
      "Our holiday kit ships in two days, already wrapped. Order before Friday.",
  },
  {
    network: "Threads",
    caption: "Hot take: the best gift is the one you don't have to wrap.",
  },
]

export default function TabsKeepMounted() {
  return (
    <Tabs defaultValue="Instagram" className="w-full max-w-md">
      <TabsList aria-label="Caption for">
        {drafts.map((draft) => (
          <TabsTab key={draft.network} value={draft.network}>
            {draft.network}
          </TabsTab>
        ))}
      </TabsList>
      {drafts.map((draft) => (
        <TabsPanel key={draft.network} value={draft.network} keepMounted>
          <Textarea
            aria-label={`${draft.network} caption`}
            defaultValue={draft.caption}
          />
        </TabsPanel>
      ))}
    </Tabs>
  )
}
