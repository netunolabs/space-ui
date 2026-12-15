import { useState } from "react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"

const posts = [
  { title: "Gift guide carousel", day: 12, reach: 9100, comments: 48 },
  { title: "Holiday kit unboxing", day: 10, reach: 15_400, comments: 22 },
  { title: "Founder Q&A", day: 7, reach: 4300, comments: 131 },
]

type Sort = "day" | "reach" | "comments"

export default function SelectToolbar() {
  const [sort, setSort] = useState<Sort>("day")
  const sorted = posts.toSorted((a, b) => b[sort] - a[sort])

  return (
    <div className="w-full max-w-sm overflow-hidden rounded-xl border text-sm">
      <div className="flex items-center justify-between gap-3 bg-muted/50 px-3 py-2">
        <span className="font-medium">Published in December</span>
        <Select value={sort} onValueChange={(next) => next && setSort(next)}>
          <SelectTrigger
            size="sm"
            aria-label="Sort posts"
            className="min-w-36"
          />
          <SelectContent align="end">
            <SelectItem value="day">Newest first</SelectItem>
            <SelectItem value="reach">Most reach</SelectItem>
            <SelectItem value="comments">Most comments</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <ul className="divide-y border-t">
        {sorted.map((post) => (
          <li key={post.title} className="grid px-3 py-2">
            {post.title}
            <span className="text-xs text-muted-foreground tabular-nums">
              Dec {post.day} · {post.reach.toLocaleString("en-US")} reached ·{" "}
              {post.comments} comments
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
