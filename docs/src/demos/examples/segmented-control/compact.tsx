import { useState } from "react"

import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

const ranking = {
  likes: [
    { title: "Holiday kit unboxing", count: 1840 },
    { title: "Behind the shoot", count: 1210 },
    { title: "Gift guide carousel", count: 960 },
  ],
  saves: [
    { title: "Gift guide carousel", count: 412 },
    { title: "Night routine reel", count: 305 },
    { title: "Holiday kit unboxing", count: 288 },
  ],
  shares: [
    { title: "Night routine reel", count: 197 },
    { title: "Gift guide carousel", count: 154 },
    { title: "Behind the shoot", count: 61 },
  ],
}

type Metric = keyof typeof ranking

export default function SegmentedControlCompact() {
  const [metric, setMetric] = useState<Metric>("likes")

  return (
    <section className="w-full max-w-sm rounded-xl border text-sm">
      <div className="flex items-center gap-2 border-b py-2 ps-4 pe-2">
        <span className="font-medium">Top posts</span>
        <SegmentedControl
          size="compact"
          aria-label="Rank by"
          value={metric}
          onValueChange={(next) => next && setMetric(next)}
          className="ms-auto"
        >
          <SegmentedControlItem value="likes">Likes</SegmentedControlItem>
          <SegmentedControlItem value="saves">Saves</SegmentedControlItem>
          <SegmentedControlItem value="shares">Shares</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <ol className="divide-y">
        {ranking[metric].map((post) => (
          <li key={post.title} className="flex justify-between px-4 py-2">
            {post.title}
            <span className="text-muted-foreground tabular-nums">
              {post.count.toLocaleString("en-US")}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
