import { IconRocket } from "@tabler/icons-react"

import { PageHeader } from "@/components/ui/app/page-header"
import { Button } from "@/components/ui/button"
import { IconTile } from "@/components/ui/icon-tile"

export default function PageHeaderDemo() {
  return (
    <div className="h-56 w-full overflow-hidden rounded-xl border">
      <PageHeader
        icon={
          <IconTile hue="uranus">
            <IconRocket stroke={1.75} />
          </IconTile>
        }
        title="Holiday campaign"
        about="Sell out the Holiday Kit by December 20"
      >
        <Button size="compact" variant="outline">
          Share
        </Button>
        <Button size="compact">New post</Button>
      </PageHeader>
    </div>
  )
}
