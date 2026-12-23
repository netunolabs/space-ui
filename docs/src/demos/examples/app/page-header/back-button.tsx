import { IconArrowLeft, IconDots } from "@tabler/icons-react"

import { IconAction } from "@/components/ui/ai-chat/icon-action"
import { PageHeader } from "@/components/ui/app/page-header"

export default function PageHeaderBackButton() {
  return (
    <div className="h-40 w-full max-w-xs overflow-hidden rounded-xl border">
      <PageHeader
        leading={<IconAction label="Back" icon={IconArrowLeft} />}
        title="Holiday campaign for the stores in the south"
        about="Sell out the Holiday Kit by December 20"
      >
        <IconAction label="More" icon={IconDots} />
      </PageHeader>
    </div>
  )
}
