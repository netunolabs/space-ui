import {
  formatCompact,
  formatCurrency,
  formatDateRange,
} from "@/components/ui/ai-chat/chat-format"
import { ChatTime } from "@/components/ui/ai-chat/chat-time"
import {
  PlatformQuery,
  PlatformQueryTable,
} from "@/components/ui/ai-chat/platform-query"

const updatedAt = "2026-12-10T14:32:00-03:00"

const adSets = [
  { name: "Women 25 to 44, SP", reach: 48_200, cpa: 12.4, spend: 1234.56 },
  { name: "Skincare interest", reach: 31_700, cpa: 14.85, spend: 987.3 },
  { name: "Customer lookalike", reach: 22_100, cpa: 16.2, spend: 845 },
  { name: "Remarketing 30 days", reach: 9_800, cpa: 7.35, spend: 412.9 },
]

const response = JSON.stringify(
  {
    campaign: "Holiday 2026",
    period: { start: "2026-12-03", end: "2026-12-09" },
    fields: ["reach", "cost_per_action", "spend"],
    rows: adSets.length,
  },
  null,
  2,
)

export default function PlatformQueryDemo() {
  return (
    <PlatformQuery
      className="w-full max-w-xl"
      platform="meta"
      verb={{
        running: "Checking metrics on Meta Ads",
        done: "Checked metrics on Meta Ads",
        failed: "Check metrics on Meta Ads",
      }}
      object="Holiday 2026 campaign"
      duration={3}
      defaultOpen
      params={[
        { label: "Account", value: "Lumi Cosmetics" },
        {
          label: "Period",
          value: formatDateRange("2026-12-03", "2026-12-09", {
            now: updatedAt,
          }),
        },
        { label: "Fields", value: "reach, CPA and spend" },
      ]}
      result={
        <PlatformQueryTable
          label="Table: ad sets in the Holiday 2026 campaign"
          columns={[
            { key: "name", label: "Ad set" },
            { key: "reach", label: "Reach", align: "end" },
            { key: "cpa", label: "CPA", align: "end" },
            { key: "spend", label: "Spend", align: "end" },
          ]}
          rows={adSets.map((set) => ({
            id: set.name,
            name: set.name,
            reach: formatCompact(set.reach),
            cpa: formatCurrency(set.cpa),
            spend: formatCurrency(set.spend),
          }))}
        />
      }
      raw={response}
      note={
        <>
          Updated at <ChatTime date={updatedAt} className="text-inherit" />
        </>
      }
      resultLabel="Meta Ads query result"
    />
  )
}
