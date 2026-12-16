import {
  IconCalendarPlus,
  IconChartBar,
  IconListSearch,
  IconMessageCircle,
  IconPencil,
} from "@tabler/icons-react"

import { NextStepSuggestions } from "@/components/ui/ai-chat/next-step-suggestions"
import { AdsResult } from "./ads-result"
import { CommentsResult } from "./comments-result"
import { PostResult } from "./post-result"
import type { ResultProps, Scenario } from "./threads"
import { WeekResult } from "./week-result"

export const post: Scenario = {
  match: /post|photo|caption|new year/i,
  steps: [
    {
      icon: IconMessageCircle,
      verb: { running: "Reading", done: "Read" },
      object: "48 comments from December",
      ms: 1300,
    },
    {
      icon: IconChartBar,
      verb: { running: "Comparing", done: "Compared" },
      object: "the last 12 posts",
      ms: 1100,
    },
    {
      icon: IconPencil,
      verb: { running: "Writing", done: "Wrote" },
      object: "the caption",
      ms: 1100,
    },
  ],
  reply:
    "People in the comments want to know if the party is on the deck. I made four photos with the view from there. Pick the ones for the post:",
  resultMs: 3400,
  Result: PostResult,
}

export const week: Scenario = {
  match: /calendar|week/i,
  steps: [
    {
      icon: IconListSearch,
      verb: { running: "Checking", done: "Checked" },
      object: "the times with the most people online",
      ms: 1000,
    },
    {
      icon: IconCalendarPlus,
      verb: { running: "Building", done: "Built" },
      object: "6 posts for Dec 28 – Jan 3",
      ms: 1100,
    },
  ],
  reply:
    "Done: six posts, always at the times your followers open the app the most. Drag to change the day.",
  Result: WeekResult,
}

export const ads: Scenario = {
  match: /\bads?\b|campaign|week|budget|meta/i,
  steps: [
    {
      icon: IconListSearch,
      verb: { running: "Checking", done: "Checked" },
      object: "3 campaigns on Meta Ads",
      ms: 1300,
    },
    {
      icon: IconChartBar,
      verb: { running: "Comparing", done: "Compared" },
      object: "with the previous week",
      ms: 1000,
    },
  ],
  reply:
    "The week did better on almost the same budget: 18 more bookings and a cost per booking 25% lower.",
  Result: AdsResult,
}

export const comments: Scenario = {
  match: /comment|repl|respond|compliment/i,
  steps: [
    {
      icon: IconMessageCircle,
      verb: { running: "Reading", done: "Read" },
      object: "3 new comments",
      ms: 1200,
    },
    {
      icon: IconPencil,
      verb: { running: "Writing", done: "Wrote" },
      object: "a reply for each one",
      ms: 1200,
    },
  ],
  reply: "The replies are ready. Nothing is published before your OK:",
  Result: CommentsResult,
}

export function fallbackFor(prompts: string[]): Scenario {
  return {
    match: /./,
    steps: [
      {
        icon: IconListSearch,
        verb: { running: "Looking for", done: "Looked for" },
        object: "a ready-made reply",
        ms: 900,
      },
    ],
    reply:
      "This is a demo, with ready-made replies and no model behind it. These requests show the whole chat:",
    Result: ({ onSend }: ResultProps) => (
      <NextStepSuggestions
        suggestions={prompts}
        onSelect={(text) => onSend(text)}
      />
    ),
  }
}
