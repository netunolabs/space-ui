import {
  IconMessageCircle,
  IconPalette,
  IconTypography,
} from "@tabler/icons-react"

import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs"

const panel = "rounded-xl border p-4 text-sm text-muted-foreground"

export default function TabsVertical() {
  return (
    <Tabs
      defaultValue="colors"
      orientation="vertical"
      className="w-full max-w-md"
    >
      <TabsList aria-label="Brand kit" className="w-36">
        <TabsTab value="colors" className="justify-start">
          <IconPalette aria-hidden="true" /> Colors
        </TabsTab>
        <TabsTab value="fonts" className="justify-start">
          <IconTypography aria-hidden="true" /> Fonts
        </TabsTab>
        <TabsTab value="voice" className="justify-start">
          <IconMessageCircle aria-hidden="true" /> Voice
        </TabsTab>
      </TabsList>
      <TabsPanel value="colors" className={panel}>
        Dark gray for calls to action, on light neutrals. The agent never puts
        two accent colors in one post.
      </TabsPanel>
      <TabsPanel value="fonts" className={panel}>
        Host Grotesk for headlines, set in sentence case.
      </TabsPanel>
      <TabsPanel value="voice" className={panel}>
        Warm and direct, with one emoji at most per caption.
      </TabsPanel>
    </Tabs>
  )
}
