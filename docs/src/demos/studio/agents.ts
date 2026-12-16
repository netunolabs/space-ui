import {
  IconCalendarWeek,
  IconChartBar,
  IconHeartHandshake,
  IconMessageCircle,
  IconPhoto,
  IconRepeat,
} from "@tabler/icons-react"

import type { AgentProfile } from "@/components/ui/ai-chat/agent-header"
import type {
  ConnectedAccount,
  EmptyConversationSuggestion,
} from "@/components/ui/ai-chat/empty-conversation"
import type { ModelOption } from "@/components/ui/ai-chat/model-picker"
import { ads, comments, fallbackFor, post, week } from "./scenarios"
import type { Scenario } from "./threads"

export type Agent = {
  id: string
  profile: AgentProfile & { description: string }
  title: string
  suggestions: EmptyConversationSuggestion[]
  accounts: ConnectedAccount[]
  scenarios: Scenario[]
  fallback: Scenario
}

const instagram: ConnectedAccount = {
  label: "@hightideinn on Instagram",
  platform: "Instagram",
}

const postIdea: EmptyConversationSuggestion = {
  id: "post",
  icon: IconPhoto,
  title: "New Year's Eve post",
  hint: "4 photos and the caption, ready",
  prompt:
    "Create the New Year's Eve post on the deck, with a photo and caption",
}

const weekIdea: EmptyConversationSuggestion = {
  id: "week",
  icon: IconCalendarWeek,
  title: "Calendar for the week",
  hint: "Drag and approve all at once",
  prompt: "Build the post calendar for New Year's week",
}

const adsIdea: EmptyConversationSuggestion = {
  id: "ads",
  icon: IconChartBar,
  title: "The week's ads",
  hint: "Spend, bookings and cost",
  prompt: "How did this week's ads do?",
}

const commentsIdea: EmptyConversationSuggestion = {
  id: "comments",
  icon: IconMessageCircle,
  title: "New comments",
  hint: "3 waiting for a reply",
  prompt: "Reply to the new Instagram comments",
}

export const agents: Agent[] = [
  {
    id: "social",
    title: "New Year's Eve posts",
    profile: {
      name: "Social media",
      hue: "saturn",
      description:
        "Creates, schedules and measures the posts for High Tide Inn.",
    },
    suggestions: [postIdea, weekIdea],
    accounts: [instagram],
    scenarios: [week, post],
    fallback: fallbackFor([postIdea.prompt, weekIdea.prompt]),
  },
  {
    id: "ads",
    title: "Summer campaign",
    profile: {
      name: "Paid media",
      hue: "tide",
      description: "Looks after the budget and the ads in Meta Ads.",
    },
    suggestions: [
      adsIdea,
      {
        ...adsIdea,
        id: "compare",
        icon: IconRepeat,
        title: "Compare with the previous one",
        hint: "What changed in the cost",
        prompt: "Compare the ads with the previous week",
      },
    ],
    accounts: [{ label: "Meta Ads", platform: "Meta Ads" }],
    scenarios: [ads],
    fallback: fallbackFor([adsIdea.prompt]),
  },
  {
    id: "care",
    title: "Instagram comments",
    profile: {
      name: "Support",
      hue: "aurora",
      description: "Reads the comments and leaves the reply ready for your OK.",
    },
    suggestions: [
      commentsIdea,
      {
        ...commentsIdea,
        id: "thanks",
        icon: IconHeartHandshake,
        title: "Say thanks for the compliments",
        hint: "One reply for each",
        prompt: "Thank the people who left nice comments",
      },
    ],
    accounts: [instagram],
    scenarios: [comments],
    fallback: fallbackFor([commentsIdea.prompt]),
  },
]

export const models: ModelOption[] = [
  {
    value: "opus-5.5",
    name: "Opus 5.5",
    description: "For careful planning and writing",
  },
  {
    value: "haiku-5.5",
    name: "Haiku 5.5",
    description: "Quick everyday answers",
  },
]

export const scenarioFor = (agent: Agent, text: string): Scenario =>
  agent.scenarios.find((scenario) => scenario.match.test(text)) ??
  agent.fallback
