import type { ChatEntry } from "../types"

export const states: ChatEntry[] = [
  {
    slug: "empty-state",
    name: "Empty conversation",
    imports: ["EmptyConversation"],
    catalogId: "conversa-vazia",
    registry: "empty-conversation",
    priority: "essential",
    description:
      "Introduces the agent in a new conversation and offers places to start, based on the connected accounts.",
    states: [
      "with connected accounts",
      "no accounts (suggestions ask to connect)",
      "suggestions loading",
      "focus on a suggestion",
      "person typing (suggestions dimmed)",
      "hidden after the first message",
    ],
    example:
      "For a community manager the suggestions are 'Weekly Instagram summary · Reach, saves and top 3 posts', 'Reply to pending comments · 32 new since yesterday', 'Christmas post ideas · 5 topics with captions' and 'Review a post caption · Paste the text or mention it with @'.",
  },
  {
    slug: "streaming-markdown",
    name: "Streaming text",
    imports: ["StreamingText", "useFollowEnd"],
    catalogId: "texto-chegando",
    registry: "streaming-text",
    priority: "essential",
    description:
      "Shows the reply as it is written, block by block, without flashing half-finished markdown.",
    states: [
      "writing block by block",
      "incomplete markdown repaired",
      "list or table growing",
      "finished (actions appear)",
      "following the end",
      "person scrolled up",
    ],
    example:
      "The reply grows with 'I picked the 3 captions:' while the list is still on item 2.",
  },
  {
    slug: "activity-motion",
    name: "Activity motion",
    imports: ["ShineText", "ShineIcon", "Spinner", "Skeleton", "SweepBar"],
    catalogId: "movimento-de-atividade",
    registry: "activity-motion",
    priority: "essential",
    description:
      "Gives one visual language for 'this is happening now': shine, spin, pulse and sweep.",
    states: [
      "shine on text",
      "shine on icon",
      "spin (spinner)",
      "pulse (skeleton, status dot)",
      "sweep (indeterminate bar)",
      "reduced motion (static)",
      "off-screen (paused)",
    ],
    example:
      "'Checking metrics in Meta Ads' shines, an icon spins next to 'Generating video' and the blue dot pulses in the sidebar.",
  },
  {
    slug: "error-display",
    name: "Conversation error",
    imports: [
      "ConversationError",
      "ConversationErrorAction",
      "ConversationErrorLink",
    ],
    catalogId: "erro-na-conversa",
    registry: "conversation-error",
    priority: "essential",
    description:
      "Says in plain language what went wrong, whether anything was lost and what to do, without red banners.",
    states: [
      "retrying automatically (with count)",
      "retries exhausted",
      "platform rate limit",
      "platform down",
      "access revoked",
      "blocked by policy",
      "conversation too long",
      "turn stopped (card above the composer)",
      "unknown, with details",
    ],
    example:
      "The row reads 'Meta Ads did not respond. Nothing was changed in the campaigns. I will try again in 30 s.' with a 'Try now' button and the details 'meta_api 503 · req 8f2c'.",
  },
  {
    slug: "conversation-loading",
    name: "Conversation loading",
    imports: [
      "ConversationSkeleton",
      "ConversationCatchUp",
      "OlderMessages",
      "ConversationLoadError",
      "ComposerSkeleton",
    ],
    catalogId: "carregando-a-conversa",
    registry: "conversation-skeleton",
    priority: "important",
    description:
      "Shows what happens while the conversation opens, fetches new messages or loads older ones.",
    states: [
      "skeleton (after 200 ms)",
      "fetching new messages (after 1 s)",
      "loading older messages",
      "'Load older messages' button",
      "failed to open",
      "composer loading",
    ],
    example:
      "Opening 'Content topic research' on a slow network shows the skeleton and then 'Fetching the newest messages…'.",
  },
  {
    slug: "offline-bar",
    name: "Offline bar",
    imports: ["OfflineBanner"],
    catalogId: "sem-conexao",
    registry: "offline-banner",
    priority: "important",
    description:
      "Tells the person their internet is down, keeps the draft and queues what they send until it comes back.",
    states: [
      "online (hidden)",
      "offline",
      "reconnecting (attempt n)",
      "reconnected (2 s)",
      "message queued (clock)",
      "send failed",
    ],
    example:
      "The bar reads 'No connection. Your message will be sent when the internet is back. The agent keeps working.'",
  },
  {
    slug: "toast",
    name: "Toast notifications",
    imports: ["QuickNotices", "notices"],
    catalogId: "avisos-rapidos",
    registry: "quick-notices",
    priority: "important",
    description:
      "Confirms actions done outside the conversation (copied, scheduled, failed) and keeps the history in a notification center.",
    states: [
      "info",
      "success",
      "warning",
      "error",
      "loading (does not auto-dismiss)",
      "with action (Undo, View)",
      "long text with 'See more'",
      "empty center",
      "center with items",
    ],
    example:
      "Toasts read 'Message link copied' and 'Post scheduled for Fri, Dec 11, 18:00 · Undo'.",
  },
  {
    slug: "live-announcer",
    name: "Screen reader announcements",
    imports: ["LiveAnnouncer"],
    catalogId: "anuncios-para-leitor-de-tela",
    registry: "live-announcer",
    priority: "important",
    description:
      "Decides what a screen reader says during the chat: when the agent starts, finishes, needs the person or fails.",
    states: [
      "idle",
      "working (announced once)",
      "still working (every 30 s)",
      "reply ready",
      "approval needed",
      "blocking error",
    ],
    example:
      "The log reads 'Paid media is working.', then 'Approval needed: increase the Natal 2026 campaign budget by R$ 400 per day.', then 'Reply ready: I applied the change. 2 suggestions.'",
  },
  {
    slug: "status-pill",
    name: "Status pill",
    imports: ["StatusLabel"],
    catalogId: "etiqueta-de-status",
    registry: "status-label",
    priority: "important",
    description:
      "Shows the status of a post, ad or task in a small label, always with a word.",
    states: [
      "draft",
      "queued",
      "scheduled",
      "published",
      "running",
      "paused",
      "failed",
      "needs you",
    ],
    example:
      "Pills read 'Scheduled · Fri 18:00', 'Running', 'Failed' and 'Draft'.",
  },
]
