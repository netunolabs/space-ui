import type { ChatEntry } from "../types"

export const agentWork: ChatEntry[] = [
  {
    slug: "work-row",
    name: "Work row",
    imports: ["WorkRow", "WorkRowLines"],
    catalogId: "linha-de-trabalho",
    registry: "work-row",
    priority: "essential",
    description:
      "The base of every agent step: a one-line sentence that changes verb tense and can open to show details.",
    states: [
      "in progress (verb with shine and running time)",
      "done (dimmed)",
      "with error",
      "interrupted",
      "awaiting approval",
      "collapsed",
      "expanded",
      "static (no details)",
      "hover with the chevron",
    ],
    example:
      "'Querying metrics for 3 campaigns in Meta Ads · 6 s' (with shine) becomes 'Queried metrics for 3 campaigns in Meta Ads · 7 s' (dimmed).",
  },
  {
    slug: "reasoning-row",
    name: "Reasoning row",
    imports: ["ReasoningRow"],
    catalogId: "linha-do-raciocinio",
    registry: "reasoning-row",
    priority: "essential",
    description:
      "Records each stretch of the model's reasoning in a collapsed line that can be opened to read.",
    states: [
      "thinking (shine, time after 1 s)",
      "thought for 3 s (dimmed)",
      "thought (up to 1 s, no time)",
      "expanded",
      "interrupted",
    ],
    example:
      "'Thought for 4 s', opened: 'The person wants a light tone and up to 150 characters. The brand guide avoids the word cheap.'",
  },
  {
    slug: "step-summary",
    name: "Step summary",
    imports: ["StepsSummary"],
    catalogId: "resumo-de-etapas",
    registry: "steps-summary",
    priority: "essential",
    description:
      "Groups similar steps into one counted line ('Read 48 comments, queried 6 posts') that opens to show each one.",
    states: [
      "live in present tense, with shine",
      "done in past tense (dimmed)",
      "with error (not dimmed)",
      "only awaiting approval",
      "single live line (shows the current step)",
      "expanded with each step",
    ],
    example:
      "'Read 48 comments, queried metrics for 6 posts' right above the reply from 'Community manager'.",
  },
  {
    slug: "turn-summary",
    name: "Turn summary",
    imports: ["TurnSummary"],
    catalogId: "resumo-do-turno",
    registry: "turn-summary",
    priority: "essential",
    description:
      "Collapses all the work of a finished turn into one quiet line, so the final answer stands on its own.",
    states: [
      "working · 12 s (shine)",
      "worked for 1 min 28 s (dimmed)",
      "worked (no time)",
      "expanded, loading",
      "expanded",
      "failed to load, with 'Try again'",
      "earlier activity to load",
    ],
    example:
      "'Worked for 1 min 28 s' above 'Done. I built the calendar for December 14 to 20 with 6 posts.'",
  },
  {
    slug: "working-indicator",
    name: "Working indicator",
    imports: ["WorkingIndicator"],
    catalogId: "indicador-de-trabalho",
    registry: "working-indicator",
    priority: "essential",
    description:
      "Shows at the end of the conversation that the agent is working when no other line shows it.",
    states: [
      "working",
      "thinking (expandable)",
      "custom label ('Waiting for Meta Ads to respond')",
      "stopping ('Stop requested')",
      "hidden",
    ],
    example: "'Working…' below 'Queried metrics for 3 campaigns in Meta Ads'.",
  },
  {
    slug: "platform-query-row",
    name: "Platform query row",
    imports: ["PlatformQuery"],
    catalogId: "consulta-a-plataforma",
    registry: "platform-query",
    priority: "important",
    description:
      "Shows each read the agent made on a platform (Meta Ads, Instagram, Google Ads), with the parameters and the result.",
    states: [
      "querying (shine)",
      "queried",
      "failed",
      "interrupted",
      "awaiting permission",
      "expanded with parameters and result",
      "partial result",
    ],
    example:
      "'Queried metrics in Meta Ads · Natal 2026 campaign · 3 s', opened: Account Lumi Cosméticos, Period Dec 3 to 9, Fields reach, CPA and spend.",
  },
  {
    slug: "before-after-change",
    name: "Before and after change",
    imports: ["ChangeDiff"],
    catalogId: "alteracao-antes-e-depois",
    registry: "change-diff",
    priority: "important",
    description:
      "Shows a change the agent made or proposed (caption, budget, audience, time) as before and after, in place of a file diff.",
    states: [
      "changing (shine)",
      "changed, with before and after",
      "failed",
      "awaiting approval",
      "declined",
      "no difference",
    ],
    example:
      "'Changed the caption of @Carrossel Kit Natal': before 'The perfect gift for the one you love.' after 'A gift that cares for the one you love. #presentedenatal'.",
  },
  {
    slug: "web-search-row",
    name: "Web search row",
    imports: ["WebSearch"],
    catalogId: "pesquisa-na-web",
    registry: "web-search",
    priority: "important",
    description:
      "Records the terms the agent searched and the pages it opened, one line each.",
    states: [
      "searching (shine)",
      "searched",
      "opening page",
      "opened page",
      "failed",
      "interrupted",
    ],
    example:
      "'Searched kit presente skincare natal 2026 · 2 s', 'Opened noticias.example.com/economia/varejo-natal'.",
  },
  {
    slug: "detail-scroll",
    name: "Detail scroll",
    imports: ["DetailBox"],
    catalogId: "caixa-de-detalhe",
    registry: "detail-box",
    priority: "important",
    description:
      "Caps the height of expanded content, follows content that is still arriving, and shows loading and error for the detail.",
    states: [
      "fits",
      "scrolls with fades at top and bottom",
      "following the live end",
      "loading (skeleton)",
      "error with 'Try again'",
    ],
    example:
      "The body of 'Read 148 comments on the Christmas post' scrolling, with a fade at the bottom.",
  },
  {
    slug: "plan-checklist",
    name: "Plan checklist",
    imports: ["PlanChecklist"],
    catalogId: "checklist-do-plano",
    registry: "plan-checklist",
    priority: "important",
    description:
      "Shows the agent's plan and the progress of each item, in the conversation and in the card above the composer.",
    states: [
      "updating the plan (shine)",
      "plan updated (dimmed)",
      "pending item",
      "item in progress",
      "item done",
      "item failed",
    ],
    example:
      "Plan: '1. Read the week's metrics (done)', '2. Pick the 3 best posts (in progress)', '3. Write the summary', '4. Suggest topics'.",
  },
  {
    slug: "agent-delegation",
    name: "Agent delegation",
    imports: ["AgentDelegation"],
    catalogId: "delegacao-entre-agentes",
    registry: "agent-delegation",
    priority: "important",
    description:
      "Shows when one agent calls another, what it passed to it, and what it got back.",
    states: [
      "calling another agent (shine)",
      "called agent working (body open, nested)",
      "returned with result",
      "failed",
      "declined with reason",
      "handoff started by the person",
    ],
    example:
      "'Mídia paga called Controle de verba · check whether R$ 400/day more fits in the December limit' and then 'Controle de verba returned: it fits, the limit ends at 91%.'",
  },
  {
    slug: "action-receipt",
    name: "Action receipt",
    imports: ["ActionReceipt"],
    catalogId: "recibo-de-acao",
    registry: "action-receipt",
    priority: "important",
    description:
      "Leaves an auditable record in the conversation of everything that went out from Netuno, with a link and undo when possible.",
    states: [
      "done",
      "undo available (with countdown)",
      "undone",
      "irreversible",
      "failed with reason",
      "waiting for the platform to confirm",
    ],
    example:
      "'Natal 2026 campaign budget changed to R$ 1,600/day at 10:14 · Approved by you · Undo (9 min)'.",
  },
  {
    slug: "background-task",
    name: "Background task",
    imports: ["BackgroundTask"],
    catalogId: "tarefa-em-segundo-plano",
    registry: "background-task",
    priority: "later",
    description:
      "Tracks work that takes minutes or days (rendering a video, waiting for data) and notifies when it finishes.",
    states: [
      "queued",
      "running with estimate",
      "waiting until a set time",
      "ready (becomes a link)",
      "canceled",
      "failed",
    ],
    example:
      "'Generating the Christmas Reels video · about 3 min · step 2 of 3', and 'I will check the CPA tomorrow at 9 AM, after 24 h of data.'",
  },
  {
    slug: "agent-workflow",
    name: "Multi-agent workflow",
    imports: ["MultiAgentFlow"],
    catalogId: "fluxo-com-varios-agentes",
    registry: "multi-agent-flow",
    priority: "later",
    description:
      "Shows the phases and agents of a large job, such as building a whole campaign.",
    states: [
      "running (phases and agents)",
      "done",
      "failed",
      "interrupted",
      "several workflows stacked",
    ],
    example:
      "'Lançamento Sérum C': Topic research (done), Copy reviewer (writing 4 captions), Mídia paga (queued).",
  },
]
