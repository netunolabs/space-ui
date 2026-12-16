import { IconFileSpreadsheet } from "@tabler/icons-react"

import { formatCount } from "@/components/ui/ai-chat/chat-format"
import {
  createNotices,
  QuickNotices,
} from "@/components/ui/ai-chat/quick-notices"
import { Button } from "@/components/ui/button"

const reportNotices = createNotices()

const buildSheet = () =>
  new Promise<number>((resolve) => window.setTimeout(() => resolve(48), 2500))

export default function ToastExportReport() {
  const exportReport = () => {
    reportNotices.promise(buildSheet, {
      loading: {
        title: "Exporting the November report…",
        description:
          "It takes a few seconds. You can carry on with the conversation.",
      },
      success: (rows) => ({
        title: "Report exported",
        description: `${formatCount(rows, "row", "rows")} · Holiday Kit, Nov 1 – 30`,
      }),
      error: {
        title: "The report couldn't be exported",
        description: "Meta Ads didn't respond. Nothing was lost.",
        action: { label: "Try again", onAction: exportReport },
      },
    })
  }

  return (
    <div className="flex w-full max-w-xl items-center gap-3 rounded-xl bg-background py-2.5 pr-2.5 pl-4 ring-1 ring-border">
      <div className="grid min-w-0 flex-1">
        <p className="truncate text-sm font-medium">November performance</p>
        <p className="truncate text-xs text-muted-foreground">
          Meta Ads and Instagram · 30 days
        </p>
      </div>
      <Button variant="raised" size="compact" onClick={exportReport}>
        <IconFileSpreadsheet aria-hidden="true" />
        Export spreadsheet
      </Button>
      <QuickNotices toaster={reportNotices} />
    </div>
  )
}
