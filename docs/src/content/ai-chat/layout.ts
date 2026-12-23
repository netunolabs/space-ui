import type { ChatEntry } from "../types"

export const layout: ChatEntry[] = [
  {
    slug: "chat-tokens",
    name: "Chat tokens",
    imports: [],
    registry: "setup",
    priority: "essential",
    description:
      "The colors, surfaces and text tiers of the chat, built on the kit tokens, plus the few new tokens it needs.",
    states: [
      "light",
      "dark",
      "text tiers (primary, secondary, supporting)",
      "surfaces (background, recessed, raised, hover, active)",
      "status as dot, text and 12% background",
    ],
    example:
      "Samples: 'Paid media' as primary text, 'Read 3 campaigns in Meta Ads' as secondary text, 'Thought for 4 s' as supporting text, an amber dot with 'Waiting for your approval', and '+$400/day' in green.",
  },
  {
    slug: "chat-screen",
    name: "Chat screen",
    imports: ["ChatScreen"],
    registry: "chat-screen",
    priority: "essential",
    description:
      "Lays out the conversation with the agent: top bar, a 760px reading column and the composer fixed at the bottom.",
    states: [
      "conversation with messages",
      "new conversation (empty)",
      "side panel open",
      "mobile (up to 767px)",
      "short area (compact composer)",
    ],
    example:
      "Chat with the 'Community manager': the person's request about the holiday post caption, a 'Read 48 comments' row, a reply with the post preview, and the composer at the bottom.",
  },
  {
    slug: "sidebar-agent-link",
    name: "Open chat from sidebar",
    shortName: "Sidebar chat link",
    imports: ["SidebarAgentItem"],
    registry: "sidebar-agent-item",
    priority: "essential",
    description:
      "Links a sidebar agent to its chat: clicking opens the conversation, and the dot color decides where it opens.",
    states: [
      "amber: opens with the approval banner expanded",
      "blue: opens at the end with 'Working…'",
      "green: opens at the 'New' divider and the dot disappears",
      "red: opens at the error and the dot stays until it is resolved",
      "no dot: opens at the end",
      "current agent marked in the sidebar",
    ],
    example:
      "Clicking 'Budget control' (amber dot) opens the conversation with the banner 'Approve a $400/day increase on the Holiday 2026 campaign' expanded above the composer.",
  },
  {
    slug: "agent-header",
    name: "Agent header",
    imports: ["AgentHeader"],
    registry: "agent-header",
    priority: "essential",
    description:
      "Shows who the agent is and what it is doing, and on click, what it can and cannot do.",
    states: [
      "idle",
      "working (pulsing blue dot)",
      "waiting for you (amber)",
      "failed (red)",
      "account disconnected",
      "'About this agent' popover open",
      "renaming the conversation",
      "narrow (actions in the menu)",
    ],
    example:
      "'Paid media · Working · Holiday campaign', with a popover that reads 'I manage your campaigns in Meta Ads and Google Ads. Can do: read metrics, suggest budgets, pause ads with your approval. Does not: publish organic posts.'",
  },
  {
    slug: "conversation-column",
    name: "Conversation column",
    imports: ["ConversationColumn"],
    registry: "conversation-column",
    priority: "essential",
    description:
      "Keeps the conversation pinned to the end while the agent writes and releases it when the person scrolls up.",
    states: [
      "pinned to the end (follows new text)",
      "released (person scrolled up)",
      "scrollbar visible only while scrolling",
      "expanded row keeps its position",
      "loading older messages at the top",
    ],
    example:
      "A long conversation with 'Topic research' where the person scrolls up to reread yesterday's topics while the agent is still writing below.",
  },
  {
    slug: "scroll-to-bottom-button",
    name: "Scroll to bottom button",
    shortName: "Scroll to bottom",
    imports: ["ScrollToBottom"],
    registry: "scroll-to-bottom",
    priority: "important",
    description:
      "Returns to the most recent message after the person has scrolled up.",
    states: [
      "hidden (at the end)",
      "visible",
      "visible while the agent works (shining arrow)",
      "with a new message count",
      "hover",
      "focus",
    ],
    example:
      "The person scrolled up, 'Paid media' finished its analysis, and the button shows the arrow with '2 new'.",
  },
  {
    slug: "unread-divider",
    name: "Unread divider",
    imports: ["NewMessagesDivider"],
    registry: "new-messages-divider",
    priority: "important",
    description:
      "Marks where the activity since the person's last visit begins.",
    states: [
      "visible before the first unseen item",
      "nothing new (not shown)",
      "conversation opens scrolled to it",
    ],
    example:
      "After 'Yesterday, 18:40', the 'New' divider appears before 'Topic research: I found 5 topics for this week'.",
  },
  {
    slug: "conversation-history",
    name: "Previous conversations",
    shortName: "Past conversations",
    imports: ["ConversationHistory"],
    registry: "conversation-history",
    priority: "important",
    description:
      "Lists the other conversations with the same agent so the person can return to one or start a new one.",
    states: [
      "list with conversations",
      "searching",
      "nothing found",
      "conversation with a pending request (amber dot)",
      "current conversation marked",
    ],
    example:
      "'Holiday captions · Today', 'Reply to the delivery complaint · Yesterday' (amber dot), 'December calendar · Dec 2'.",
  },
  {
    slug: "secondary-panel",
    name: "Side panel",
    imports: ["SidePanel", "SidePanelLayout", "SidePanelToggle"],
    registry: "side-panel",
    priority: "later",
    description:
      "Opens content that needs space next to the conversation: the full-size post, a file or a metrics table.",
    states: [
      "closed",
      "open alongside (50%)",
      "resizing",
      "drawer on mobile",
      "empty",
    ],
    example:
      "Clicking 'Open' on the post preview opens the Holiday Kit carousel in the panel, with the caption beside it.",
  },
  {
    slug: "conversation-outline",
    name: "Conversation outline",
    imports: ["ConversationOutline"],
    registry: "conversation-outline",
    priority: "later",
    description:
      "Gives a map of the requests in a long conversation and jumps to any of them.",
    states: [
      "hidden (fewer than 3 requests or narrow screen)",
      "rail at rest",
      "list open on hover",
      "current item",
      "jump with the message highlighted",
      "message not found",
    ],
    example:
      "A list with 'Write 3 captions for the Holiday Kit post', 'Now a shorter version' and 'Schedule it for Friday at 18:00'.",
  },
  {
    slug: "detail-panel",
    name: "Detail panel",
    imports: ["DetailPanel", "DetailProfile", "DetailSection", "DetailRow"],
    registry: "detail-panel",
    priority: "important",
    description:
      "A side panel about one thing: the details of a conversation, a profile or the replies to a message.",
    states: [
      "with sections",
      "with a profile",
      "following the last item as content arrives",
      "with a footer",
      "in a side panel",
      "without a close button",
    ],
    example:
      "'About this conversation' with the goal, three members and what the 'Paid media' agent is doing.",
  },
]
