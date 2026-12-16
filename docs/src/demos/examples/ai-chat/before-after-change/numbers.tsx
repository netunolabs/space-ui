import { ChangeDiff } from "@/components/ui/ai-chat/change-diff"
import { formatCurrency } from "@/components/ui/ai-chat/chat-format"

const budget = [300, 450]
const [before, after] = budget.map((value) =>
  formatCurrency(value, { cents: false }),
)
const [from, to] = budget.map((value) => formatCurrency(value))

export default function ChangeDiffNumbers() {
  return (
    <div className="grid w-full max-w-xl">
      <ChangeDiff
        kind="budget"
        verb="Changed the budget of the"
        object="December remarketing"
        tally={`${before} → ${after}/day`}
        title={`Changed the budget of the December remarketing, from ${before} to ${after} a day`}
        duration={3}
        defaultOpen
        value={{
          label: "Daily budget",
          from,
          to,
          note: "starting tomorrow, 00:00",
        }}
      />
      <ChangeDiff
        kind="schedule"
        verb="Changed the time of the"
        object="One-minute wrapping Reel"
        duration={2}
        value={{
          label: "Publishing",
          from: "Wed, Dec 17, 12:00",
          to: "Wed, Dec 17, 19:00",
          note: "when the audience saves the most",
        }}
      />
      <ChangeDiff
        kind="audience"
        verb="Reviewed the audience of the"
        object="Holiday Kit video ad"
        duration={4}
        unchanged="No change: the audience already excludes people who bought in the last 30 days."
      />
    </div>
  )
}
