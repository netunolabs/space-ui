import { IconChartBar, IconLock } from "@tabler/icons-react"

import { Spinner } from "@/components/ui/ai-chat/activity-motion"
import { IconBox } from "@/components/ui/ai-chat/icon-box"

const row = "flex h-7 items-center gap-1.5 px-2"

export default function IconBoxDemo() {
  return (
    <ul className="grid w-full max-w-sm text-sm text-muted-foreground">
      <li className={row}>
        <IconBox icon={IconChartBar} />
        Read the metrics of 3 campaigns
      </li>
      <li className={row}>
        <IconBox>
          <Spinner />
        </IconBox>
        Generating 4 variations of the Holiday Kit creative
      </li>
      <li className={`${row} font-medium text-foreground`}>
        <IconBox icon={IconLock} tone="warning" />
        Needs your approval
      </li>
    </ul>
  )
}
