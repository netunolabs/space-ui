import type { AgentHue } from "@/components/ui/ai-chat/agent-avatar"
import type { FileAttachment } from "@/components/ui/ai-chat/message-attachments"

type Member = {
  name: string
  kind: "person" | "agent"
  hue?: AgentHue
  /** A person's role, or what the agent is doing. */
  about: string
}

const members = {
  maya: { name: "Maya Chen", kind: "person", about: "Product" },
  leo: { name: "Leo Park", kind: "person", hue: "saturn", about: "Design" },
  priya: { name: "Priya Shah", kind: "person", hue: "mars", about: "Content" },
  tom: { name: "Tom Okafor", kind: "person", hue: "tide", about: "Support" },
  research: {
    name: "Research agent",
    kind: "agent",
    hue: "uranus",
    about: "Reading 14 interviews",
  },
  release: {
    name: "Release notes",
    kind: "agent",
    hue: "nebula",
    about: "No task right now",
  },
  billing: {
    name: "Billing assistant",
    kind: "agent",
    hue: "aurora",
    about: "No task right now",
  },
} satisfies Record<string, Member>

type MemberId = keyof typeof members

const ME: MemberId = "maya"

const account = { name: members[ME].name, email: "maya@example.com" }

const memberOf = (id: MemberId): Member => members[id]

const everyone: Member[] = Object.values(members)

type Message = {
  from: MemberId
  day: string
  time: string
  text: string
  files?: FileAttachment[]
}

type Conversation = {
  id: string
  /** Without a channel, the conversation is with its only member. */
  channel?: { name: string; hue: AgentHue; about: string }
  /** Everyone but the person using the app. */
  members: MemberId[]
  favorite?: boolean
  unread?: number
  /** The agent is answering. */
  working?: boolean
  messages: Message[]
}

const nameOf = ({ channel, members: [other] }: Conversation) =>
  channel?.name ?? memberOf(other).name

const aboutOf = ({ channel, members: [other] }: Conversation) =>
  channel?.about ?? memberOf(other).about

const start: Conversation[] = [
  {
    id: "design-system",
    channel: {
      name: "Design system",
      hue: "nebula",
      about: "Tokens and parts",
    },
    members: ["leo", "priya"],
    favorite: true,
    messages: [
      {
        from: "leo",
        day: "Today",
        time: "08:50",
        text: "The new spacing scale is in. Seven steps instead of twelve.",
      },
      {
        from: "priya",
        day: "Today",
        time: "08:54",
        text: "Much easier to remember. I'll update the guide.",
      },
    ],
  },
  {
    id: "leo",
    members: ["leo"],
    favorite: true,
    messages: [
      {
        from: "leo",
        day: "Today",
        time: "08:58",
        text: "Light or dark cover for the launch post?",
      },
      {
        from: "maya",
        day: "Today",
        time: "09:01",
        text: "Light. It matches the new homepage.",
      },
      {
        from: "leo",
        day: "Today",
        time: "09:04",
        text: "Done. You'll have the final version today.",
      },
    ],
  },
  {
    id: "customer-feedback",
    channel: {
      name: "Customer feedback",
      hue: "saturn",
      about: "What people tell us",
    },
    members: ["tom", "research"],
    unread: 2,
    messages: [
      {
        from: "tom",
        day: "Today",
        time: "10:47",
        text: "Three customers asked for a shared calendar this week. @Research agent, is that new?",
      },
      {
        from: "research",
        day: "Today",
        time: "10:48",
        text: "It's growing: 11 requests this month, 4 last month. I put the quotes together.",
        files: [{ name: "calendar-requests.csv", size: 18_400 }],
      },
    ],
  },
  {
    id: "research",
    members: ["research"],
    unread: 1,
    messages: [
      {
        from: "maya",
        day: "Today",
        time: "10:30",
        text: "How are the interviews going?",
      },
      {
        from: "research",
        day: "Today",
        time: "10:42",
        text: "9 of 14 read. Setup time comes up in almost every one. I'll finish today.",
      },
    ],
  },
  {
    id: "brand-refresh",
    channel: {
      name: "Brand refresh",
      hue: "mars",
      about: "Only people on the project",
    },
    members: ["leo", "priya"],
    unread: 4,
    messages: [
      {
        from: "leo",
        day: "Yesterday",
        time: "15:20",
        text: "The second round of the logo is up.",
        files: [{ name: "logo-round-2.pdf", size: 2_300_000 }],
      },
      {
        from: "priya",
        day: "Yesterday",
        time: "15:41",
        text: "Option 3 is the strongest. Can we see it on a dark background?",
      },
      {
        from: "leo",
        day: "Yesterday",
        time: "15:44",
        text: "Testing it now.",
      },
    ],
  },
  {
    id: "website-launch",
    channel: {
      name: "Website launch",
      hue: "uranus",
      about: "Goes live on Thursday",
    },
    members: ["priya", "leo", "release", "research"],
    messages: [
      {
        from: "priya",
        day: "Today",
        time: "09:12",
        text: "The homepage copy is final: one promise, one button.",
      },
      {
        from: "release",
        day: "Today",
        time: "09:19",
        text: "The announcement needs your OK, @Maya Chen.",
        files: [{ name: "announcement.md", size: 4200 }],
      },
      {
        from: "maya",
        day: "Today",
        time: "09:31",
        text: "Reading it. @Research agent, how did the old page do?",
      },
      {
        from: "research",
        day: "Today",
        time: "09:32",
        text: "8,400 visits and 212 sign-ups last month.",
      },
    ],
  },
  {
    id: "q1-planning",
    channel: { name: "Q1 planning", hue: "tide", about: "Goals and dates" },
    members: ["tom", "priya", "research"],
    messages: [
      {
        from: "tom",
        day: "Yesterday",
        time: "16:02",
        text: "I'd put faster setup first. It's behind a third of the support questions.",
      },
      {
        from: "priya",
        day: "Yesterday",
        time: "16:10",
        text: "Agreed. I'll write the brief tomorrow.",
      },
    ],
  },
  {
    id: "billing",
    members: ["billing"],
    messages: [
      {
        from: "maya",
        day: "Yesterday",
        time: "11:08",
        text: "Any failed payments this week?",
      },
      {
        from: "billing",
        day: "Yesterday",
        time: "11:09",
        text: "Two. Both customers updated their cards, and the invoices are paid now.",
      },
    ],
  },
  {
    id: "priya",
    members: ["priya"],
    messages: [
      {
        from: "priya",
        day: "Yesterday",
        time: "10:31",
        text: "I shortened the sign-up page title. Tell me if it reads well.",
      },
    ],
  },
  {
    id: "general",
    channel: { name: "General", hue: "aurora", about: "News for the team" },
    members: ["leo", "priya", "tom"],
    messages: [
      {
        from: "tom",
        day: "Wednesday",
        time: "09:05",
        text: "We finish at 4 pm on Friday, everyone.",
      },
      { from: "leo", day: "Wednesday", time: "09:07", text: "Perfect!" },
    ],
  },
  {
    id: "tom",
    members: ["tom"],
    messages: [
      {
        from: "tom",
        day: "Wednesday",
        time: "14:12",
        text: "The customer loved the new reports!",
      },
    ],
  },
]

export type { Conversation, Member, Message }
export { aboutOf, account, everyone, ME, memberOf, nameOf, start }
