import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs"

const previews = [
  {
    value: "instagram",
    label: "Instagram",
    format: "Feed post, 4:5",
    note: "The caption folds after 125 characters.",
  },
  {
    value: "tiktok",
    label: "TikTok",
    format: "Vertical video, 9:16",
    note: "The bottom fifth sits under the caption and buttons.",
  },
  {
    value: "linkedin",
    label: "LinkedIn",
    format: "Single image, 1.91:1",
    note: "Hashtags past the third one are hidden.",
  },
]

export default function TabsManualActivation() {
  return (
    <Tabs
      defaultValue="instagram"
      activation="manual"
      className="w-full max-w-md"
    >
      <TabsList aria-label="Preview on">
        {previews.map((preview) => (
          <TabsTab key={preview.value} value={preview.value}>
            {preview.label}
          </TabsTab>
        ))}
      </TabsList>
      {previews.map((preview) => (
        <TabsPanel
          key={preview.value}
          value={preview.value}
          className="grid gap-1 rounded-xl border p-4 text-sm"
        >
          <span className="font-medium">{preview.format}</span>
          <span className="text-muted-foreground">{preview.note}</span>
        </TabsPanel>
      ))}
    </Tabs>
  )
}
