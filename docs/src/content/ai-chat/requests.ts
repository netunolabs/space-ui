import type { ChatEntry } from "../types"

export const requests: ChatEntry[] = [
  {
    slug: "pending-interaction-shell",
    name: "Pending interaction shell",
    imports: ["RequestBanner"],
    catalogId: "faixa-de-pedido",
    registry: "request-banner",
    priority: "essential",
    description:
      "Frames everything the agent asks of the person, right above the composer, without blocking the composer.",
    states: [
      "open (first request)",
      "collapsed to one line (the others)",
      "with error",
      "resolving",
      "limited height with scrolling",
      "several stacked",
    ],
    example: "'Approval needed · Publish on Instagram @lumicosmeticos'.",
  },
  {
    slug: "action-approval",
    name: "Action approval",
    imports: ["ActionApproval"],
    catalogId: "aprovacao-de-acao",
    registry: "action-approval",
    priority: "essential",
    description:
      "Asks for the person's yes on anything that leaves the app (publish, reply, pause, change a bid), stating the consequence and who will see it.",
    states: [
      "waiting on you",
      "waiting on someone else",
      "resolving (spinner on the chosen button)",
      "approved",
      "declined with a note",
      "expired",
      "error while applying",
    ],
    example:
      "'Publish on Instagram @lumicosmeticos now · Visible to 12.4K followers', with the carousel thumbnail and the buttons 'Don't publish', 'Schedule' and 'Publish'.",
  },
  {
    slug: "question-form",
    name: "Question form",
    imports: ["ChoiceQuestion"],
    catalogId: "pergunta-com-opcoes",
    registry: "choice-question",
    priority: "important",
    description:
      "Asks briefing or clarifying questions with suggested options, free text, and fields such as date and amount.",
    states: [
      "single choice",
      "multiple choice",
      "option with description",
      "'Other…' with free text",
      "free text only",
      "fields (date, amount, number)",
      "several questions in tabs",
      "required and unanswered (send disabled)",
      "sending",
      "draft saved",
    ],
    example:
      "A 'Paid media' briefing asks 'What is the goal of the Christmas campaign?' (Website sales, WhatsApp messages, Reach), 'Daily budget' R$ ____, and 'Until when?' 24/12/2026.",
  },
  {
    slug: "plan-review",
    name: "Plan review",
    imports: ["PlanReview"],
    catalogId: "revisao-de-plano",
    registry: "plan-review",
    priority: "important",
    description:
      "Asks the person to approve a plan (campaign, calendar) before the agent carries it out.",
    states: [
      "open",
      "collapsed",
      "resolving",
      "approved",
      "asking for changes",
    ],
    example:
      "'Christmas 2026 campaign plan: 1. Repeat buyers audience (R$ 500/day). 2. Lookalike of buyers (R$ 400/day). 3. Cart remarketing (R$ 300/day). Starts tomorrow at 8 AM.'",
  },
  {
    slug: "budget-proposal",
    name: "Budget proposal",
    imports: ["BudgetProposal"],
    catalogId: "proposta-de-orcamento",
    registry: "budget-proposal",
    priority: "important",
    description:
      "Proposes moving budget between campaigns, showing before, after, total and impact, with explicit approval and undo.",
    states: [
      "proposed",
      "adjusting values",
      "applying",
      "applied with undo",
      "partly applied",
      "declined",
      "out of date",
      "above your limit",
    ],
    example:
      "Cart remarketing goes from R$ 300 to R$ 700 (+R$ 400) and Broad reach from R$ 600 to R$ 200 (−R$ 400), with the same total and 'Within the monthly limit of R$ 40,000 (78% used)'.",
  },
  {
    slug: "schedule-picker",
    name: "Schedule picker",
    imports: ["SchedulePost"],
    catalogId: "agendar-publicacao",
    registry: "schedule-post",
    priority: "important",
    description:
      "Picks the day and time for a post (or a change), with suggestions based on when the audience is active and a conflict warning.",
    states: [
      "suggestions loading",
      "suggestion picked",
      "custom time",
      "conflicts with another post",
      "time in the past",
      "scheduled (tag with edit and cancel)",
    ],
    example:
      "'Fri, Dec 11 · 18:00 · your most active audience', 'Sat, Dec 12 · 10:00', 'Sun, Dec 13 · 19:30'.",
  },
  {
    slug: "connect-account",
    name: "Connect account",
    imports: ["ConnectAccount"],
    catalogId: "conectar-conta",
    registry: "connect-account",
    priority: "important",
    description:
      "Asks for access to a platform inside the chat, says what the agent will be able to do, and resumes work once connected.",
    states: [
      "not connected",
      "connecting (waiting for the platform)",
      "connected (becomes one row)",
      "access expired",
      "missing permission",
      "several accounts to choose from",
      "popup blocked",
      "banner that blocks the agent",
    ],
    example:
      "'I need access to Meta Ads to see your campaigns. I will be able to read metrics and campaigns. Changing budget only with your approval.' with the buttons 'Connect Meta Ads' and 'Not now'.",
  },
  {
    slug: "request-log-row",
    name: "Request log row",
    imports: ["ApprovalRecord", "QuestionRecord"],
    catalogId: "registro-do-pedido",
    registry: "request-record",
    priority: "important",
    description:
      "Leaves a quiet row in the chat for each agent request and what the person answered.",
    states: [
      "waiting for approval (shine)",
      "approved",
      "approved in this chat",
      "declined",
      "interrupted",
      "waiting for an answer",
      "answered (expandable)",
    ],
    example: "'Answered: What is the campaign goal? · Website sales'.",
  },
  {
    slug: "text-review",
    name: "Text review",
    imports: ["CopyReview"],
    catalogId: "revisao-de-texto",
    registry: "copy-review",
    priority: "important",
    description:
      "Shows the Text reviewer's suggestions as tracked changes, each with a reason, to accept or reject.",
    states: [
      "pending suggestion",
      "accepted",
      "rejected",
      "all resolved",
      "post text changed meanwhile",
    ],
    example:
      "Replace 'free shipping' with 'shipping at no cost' (reason: banned term in the brand guide) and fix a verb agreement error (reason: agreement).",
  },
  {
    slug: "active-agents",
    name: "Active agents",
    imports: ["ActiveAgents"],
    catalogId: "agentes-ativos",
    registry: "active-agents",
    priority: "later",
    description:
      "Shows the other agents this one called that are still working, and lets the person answer their questions from here.",
    states: [
      "agents working",
      "an agent needs you",
      "collapsed",
      "list open",
      "question open (1 of 3)",
    ],
    example:
      "In the 'Paid media' chat: 'Budget control: Can I use the December reserve (R$ 2,000)?'",
  },
  {
    slug: "reply-queue",
    name: "Reply queue",
    imports: ["PendingRequests"],
    catalogId: "fila-de-respostas",
    registry: "pending-requests",
    priority: "later",
    description:
      "Organizes many comments and messages, each with a suggested reply to send, edit, skip or forward quickly.",
    states: [
      "suggested",
      "editing",
      "approved (queued)",
      "sent (with link)",
      "skipped",
      "forwarded to support",
      "failed to send",
      "sensitive (needs a human)",
    ],
    example:
      "'@mari.souza · 12 min ago: My kit arrived without the serum.' is tagged 'complaint', with the suggested reply 'Hi, Mari! We're so sorry. We've messaged you in DMs to send the serum today.'",
  },
  {
    slug: "mobile-approval-sheet",
    name: "Mobile approval sheet",
    imports: ["MobileApproval"],
    catalogId: "aprovacao-no-celular",
    registry: "mobile-approval",
    priority: "later",
    description:
      "Lets the person approve or reject from their phone, starting from a notification, without opening the whole chat.",
    states: ["pending", "approved", "rejected", "expired", "needs a computer"],
    example:
      "'Paid media wants to raise the Christmas 2026 campaign budget from R$ 1,200 to R$ 1,600 per day until 24/12.'",
  },
]
