import type { ChatEntry } from "../types"

export const messages: ChatEntry[] = [
  {
    slug: "user-message",
    name: "User message",
    imports: ["UserMessage", "UserMessageActions"],
    catalogId: "mensagem-da-pessoa",
    registry: "user-message",
    priority: "essential",
    description:
      "Shows what the person asked in a gray bubble on the right, so the conversation reads as a dialogue.",
    states: [
      "short",
      "long, collapsed with 'Show more'",
      "with attachments",
      "attachments only ('Sent attachments')",
      "sent while the agent was working",
      "not added to the work",
      "sending (optimistic)",
      "queued (offline)",
      "hover with actions",
    ],
    example:
      "'Create 3 caption options for the @lumicosmeticos Christmas Kit carousel, light tone, up to 150 characters, with #presentedenatal.' with two photos attached.",
  },
  {
    slug: "agent-message",
    name: "Agent message",
    imports: ["AgentMessage", "AgentMessageActions"],
    catalogId: "mensagem-do-agente",
    registry: "agent-message",
    priority: "essential",
    description:
      "Shows the agent's reply as running text with no bubble, so it reads like a document. AgentMessageActions takes extra 'More' items through moreItems, such as a MessageMenuCopyItem for 'Copy with sources'.",
    states: [
      "ready",
      "writing",
      "with blocks (post, metrics, approval)",
      "with sources",
      "hover with actions",
      "inside a collapsed turn (no actions)",
      "with agent name (the speaker changed)",
    ],
    example:
      "'I made three options. The first leads with the gift, the second with shipping and the third with urgency:' followed by the numbered list and the post preview.",
  },
  {
    slug: "message-markdown",
    name: "Message markdown",
    imports: ["ChatProse", "ChatProseLink", "ChatProsePre", "ChatProseTable"],
    catalogId: "tipografia-das-respostas",
    registry: "chat-prose",
    priority: "essential",
    description:
      "Gives headings, lists, quotes, links, inline code and tables in replies a calm, consistent look.",
    states: [
      "paragraphs and lists",
      "headings h1 to h4",
      "quote",
      "divider",
      "external link and internal link",
      "inline code (hashtag, UTM)",
      "code block that scrolls and takes focus when the line is long",
      "narrow table",
      "wide table with scrolling",
    ],
    example:
      "A reply with '## Weekly summary', the list item 'Reach: 48.2K (+12%)', a quote from a customer comment and the table 'Post, Reach, Saves'.",
  },
  {
    slug: "message-action-bar",
    name: "Message action bar",
    imports: [
      "MessageActions",
      "MessageAction",
      "MessageMoreMenu",
      "MessageMenuCopyItem",
    ],
    catalogId: "barra-de-acoes-da-mensagem",
    registry: "message-actions",
    priority: "essential",
    description:
      "Gives each message its actions (copy, edit, retry, rate, more) and the time without cluttering the conversation. MessageMenuCopyItem adds a copy item of the app's own to the 'More' menu, confirmed by a toast.",
    states: [
      "hidden",
      "visible on hover or focus",
      "always visible on touch",
      "copied (check for 2 s)",
      "'More' menu open",
      "disabled item",
    ],
    example:
      "Under the 'Text reviewer' reply: copy, retry, like, dislike, more, and the time 14:32.",
  },
  {
    slug: "copy-block",
    name: "Copy block",
    imports: ["CopyBlock"],
    catalogId: "bloco-para-copiar",
    registry: "copy-block",
    priority: "important",
    description:
      "Delivers captions, hashtags, scripts or UTM links ready to copy, in place of a code block.",
    states: [
      "with label",
      "without label",
      "line wrap on",
      "copied",
      "long with scrolling",
      "with character counter",
    ],
    example:
      "A 'Caption' block with 'A gift that cares for the people you love. The Lumi Christmas Kit arrives in up to 2 business days. #presentedenatal #skincare' and the counter 98/2,200.",
  },
  {
    slug: "long-message",
    name: "Long message",
    imports: ["LongMessage"],
    catalogId: "mensagem-longa",
    registry: "long-message",
    priority: "important",
    description:
      "Collapses very long messages, such as pasted briefs, so they do not take over the conversation.",
    states: [
      "fits (no button)",
      "collapsed with fade and 'Show more'",
      "expanded with 'Show less'",
    ],
    example:
      "The person pastes the full Christmas campaign brief (40 lines), and it appears collapsed to 15 lines with 'Show more'.",
  },
  {
    slug: "inline-message-editor",
    name: "Inline message editor",
    imports: ["MessageEditor"],
    catalogId: "editar-mensagem",
    registry: "message-editor",
    priority: "important",
    description:
      "Lets the person rewrite a request already sent and redo the conversation from that point.",
    states: [
      "editable",
      "editing",
      "sending the edit",
      "failed to send",
      "locked (the agent already published or spent after it)",
    ],
    example:
      "The person changes 'light tone' to 'playful tone' in the caption request and resends it.",
  },
  {
    slug: "retry-and-versions",
    name: "Retry and versions",
    imports: ["RetryAction", "VersionSwitcher"],
    catalogId: "tentar-de-novo-e-versoes",
    registry: "message-versions",
    priority: "important",
    description:
      "Generates another version of a reply, with or without an adjustment, without losing the earlier ones.",
    states: [
      "one version (no switcher)",
      "generating another (the old one at 60%)",
      "several versions ‹ 2/3 ›",
      "adjustments menu open",
      "disabled during other work",
      "locked (the reply already published)",
    ],
    example:
      "A caption from the 'Text reviewer', version 2/3 'Shorter': 'Lumi Christmas Kit: a gift that cares, delivered in 2 days.'",
  },
  {
    slug: "response-feedback",
    name: "Response feedback",
    imports: ["ResponseFeedback", "FeedbackThumbs", "FeedbackPanel"],
    catalogId: "avaliacao-da-resposta",
    registry: "response-feedback",
    priority: "important",
    description:
      "Collects whether the reply helped and, when it did not, the reason.",
    states: [
      "neutral",
      "like selected",
      "dislike with reasons open",
      "sent ('Feedback sent · Undo')",
      "failed to send",
    ],
    example:
      "The person marks 'Dislike' on the caption and picks 'Wrong tone for the brand' and 'Too long'.",
  },
  {
    slug: "mention-pill",
    name: "Mention pill",
    imports: ["MentionPill", "copyCleanText", "clipboardText"],
    catalogId: "pilula-de-mencao",
    registry: "mention-pill",
    priority: "important",
    description:
      "References an agent, campaign, post, file, person or conversation inside the text and takes you to it. In an editor, onRemove deletes the selected pill with Backspace or Delete. copyCleanText, as an onCopy, copies the selection as plain text with each mention serialized ('@campanha:Natal 2026'); clipboardText does the same for any Range.",
    states: [
      "agent",
      "campaign (with status dot)",
      "post",
      "brand file",
      "person",
      "in the editor (selected)",
      "non-interactive",
      "removed item",
    ],
    example:
      "'Compare @Natal 2026 with @Black Friday 2026 and follow @guia-da-marca-2026.pdf.'",
  },
  {
    slug: "next-step-suggestions",
    name: "Next step suggestions",
    imports: ["NextStepSuggestions"],
    catalogId: "sugestoes-de-proximo-passo",
    registry: "next-step-suggestions",
    priority: "important",
    description:
      "Offers up to three next steps taken from the reply, so the person is not stuck facing an empty input.",
    states: [
      "hidden while the agent writes",
      "visible at the end of the turn",
      "hover and focus",
      "sending (spinner in the chip)",
      "dismissed",
    ],
    example:
      "Three chips: 'Generate 3 variations of the image', 'Schedule for Friday at 6 PM' and 'See results by audience'.",
  },
  {
    slug: "source-citations",
    name: "Sources and citations",
    imports: ["Citations", "CitationMarker", "CitationList"],
    catalogId: "fontes-e-citacoes",
    registry: "citations",
    priority: "important",
    description:
      "Links each fact in the reply to its origin, whether a website, a social network or the account's own data.",
    states: [
      "sources collapsed",
      "sources open",
      "marker on hover or focus",
      "pinned card",
      "source offline",
      "internal source (account data)",
    ],
    example:
      "'Searches for skincare gift kits rose 340% in the last week [1]', with source 1 'Google Trends · Dec 8'.",
  },
  {
    slug: "generated-conversation-message",
    name: "Agent or routine message",
    imports: ["PeerAgentMessage"],
    catalogId: "mensagem-de-outro-agente",
    registry: "peer-agent-message",
    priority: "important",
    description:
      "Shows messages exchanged with other agents, scheduled routines and system notices in a compact row.",
    states: [
      "received from another agent (collapsed with preview)",
      "sent to another agent",
      "scheduled routine",
      "notice: agent finished",
      "notice: agent failed",
      "notice: needs you",
      "expanded",
      "no text",
    ],
    example:
      "'Message from Budget control': 'The December limit is at 82%. I can release another R$ 2,000 if you approve.'",
  },
  {
    slug: "text-selection-menu",
    name: "Text selection menu",
    imports: ["SelectionMenu"],
    catalogId: "menu-do-texto-selecionado",
    registry: "selection-menu",
    priority: "later",
    description:
      "Lets the person quote, ask for an adjustment to, or copy a selected passage of a reply.",
    states: [
      "above the selection",
      "below the selection (touch)",
      "disabled button",
      "dismissed (Esc, click outside, selection scrolled off screen)",
    ],
    example:
      "The person selects 'delivery in up to 2 business days' and clicks 'Ask for adjustment'.",
  },
]
