import type { ChatEntry } from "../types"

export const composer: ChatEntry[] = [
  {
    slug: "composer",
    name: "Composer",
    imports: ["Composer"],
    catalogId: "caixa-do-composer",
    registry: "composer",
    priority: "essential",
    description:
      "Where the person writes to the agent: a frame, a text field that grows, an action row and a drop area for files.",
    states: [
      "empty with placeholder",
      "focused",
      "typing (grows)",
      "at max height (scrolls)",
      "dragging a file over it",
      "agent working",
      "with a pending request (queues)",
      "disabled (agent without an account)",
    ],
    example:
      "Placeholder 'Ask Paid Media for something. Use @ to cite campaigns and posts' with the draft 'Pause the ads with CPA above R$ 30 and show me what is left.'",
  },
  {
    slug: "send-stop-button",
    name: "Send and stop button",
    imports: ["SendButton"],
    catalogId: "enviar-e-parar",
    registry: "send-button",
    priority: "essential",
    description:
      "Sends the message. While the agent works, it becomes stop, queue or send now into the running work.",
    states: [
      "disabled (empty)",
      "ready",
      "hover",
      "sending (spinner)",
      "waiting for attachments (disabled with hint)",
      "stop (agent working, empty draft)",
      "queue or send now (agent working, with text)",
      "send menu open",
    ],
    example:
      "With the agent working and the draft 'Use photo 2, not 1', the button title reads 'Send when done (Enter) · ⌘↩ to send now'.",
  },
  {
    slug: "model-reasoning-picker",
    name: "Model reasoning picker",
    imports: ["ModelPicker"],
    catalogId: "seletor-de-modelo",
    registry: "model-picker",
    priority: "essential",
    description:
      "Picks the model and the reasoning effort for the next request.",
    states: [
      "default ('Opus 5.5 · Medium')",
      "narrow (no effort)",
      "open",
      "loading models",
      "failed to load",
      "search with no results",
      "model not in the plan",
      "read-only (editing a message)",
    ],
    example:
      "Trigger 'Opus 5.5 · Medium', with the list 'Opus 5.5 · Best for strategy and long texts', 'Sonnet 4.6 · Balance between quality and speed' and 'Haiku 4.5 · Quick answers'.",
  },
  {
    slug: "voice-input-button",
    name: "Voice input button",
    imports: ["VoiceButton", "RecordingBar"],
    catalogId: "microfone-e-gravacao",
    registry: "voice-recorder",
    priority: "essential",
    description:
      "Lets the person dictate the message, with a live waveform, the elapsed time and a choice between adding it to the draft or sending it.",
    states: [
      "idle",
      "unsupported (disabled)",
      "warning (no audio)",
      "recording (live waveform)",
      "transcribing into the draft",
      "transcribing to send",
      "transcription failed (recording kept)",
      "primary on mobile (empty draft)",
    ],
    example:
      "Recording at 0:14: 'Pause the remarketing ad set and move the budget to the repeat-purchase audience.'",
  },
  {
    slug: "composer-actions-menu",
    name: "Composer actions menu",
    imports: ["ComposerMenu"],
    catalogId: "menu-mais",
    registry: "composer-menu",
    priority: "essential",
    description:
      "Groups what can be added to the request: files, photos, brand library items, mentions and modes such as briefing and plan.",
    states: ["idle", "open", "disabled item", "sheet on mobile"],
    example:
      "The menu lists 'Attach file', 'Photo or video', 'From the brand library', 'Cite a campaign or post', 'Start a briefing' and 'Ask for a plan first'.",
  },
  {
    slug: "attachment-preview",
    name: "Attachment preview",
    imports: ["ComposerAttachments"],
    catalogId: "anexos-no-composer",
    registry: "composer-attachments",
    priority: "essential",
    description:
      "Shows what goes with the message before sending, with uploads in progress and a remove button.",
    states: [
      "image attached",
      "video attached",
      "image uploading",
      "file attached",
      "file uploading",
      "attach error",
      "compact (counter)",
      "remove on hover",
    ],
    example:
      "Two Kit Natal photos, one still 'Uploading', and the file 'guia-da-marca-2026.pdf'.",
  },
  {
    slug: "mention-menu",
    name: "Mention menu",
    imports: ["MentionMenu"],
    catalogId: "menu-de-mencoes",
    registry: "mention-menu",
    priority: "important",
    description:
      "Searches and inserts campaigns, posts, brand files, agents and people with @, and commands with /.",
    states: [
      "hint ('Type to search')",
      "searching",
      "grouped results",
      "item selected with the keyboard",
      "nothing found",
      "search error",
      "commands with /",
    ],
    example:
      "'@nat' shows the campaign 'Natal 2026 · active · R$ 1,200/day', the post 'Kit Natal carousel · Thu, Dec 3' and the file 'natal-moodboard.pdf'.",
  },
  {
    slug: "composer-footer",
    name: "Composer footer",
    imports: ["ComposerFooter"],
    catalogId: "rodape-do-composer",
    registry: "composer-footer",
    priority: "important",
    description:
      "Shows which brand and which accounts the agent works with, right under the composer.",
    states: [
      "all accounts connected",
      "expired account (amber dot)",
      "no brand selected",
      "agency with several brands",
      "narrow (icons only)",
      "hidden in the compact composer",
    ],
    example:
      "'Lumi Cosméticos · Instagram · Meta Ads · TikTok (expired)' on the left and 'Asks for approval' on the right.",
  },
  {
    slug: "autonomy-picker",
    name: "Autonomy picker",
    imports: ["AutonomyPicker"],
    catalogId: "seletor-de-autonomia",
    registry: "autonomy-picker",
    priority: "important",
    description:
      "Sets what the agent can do on its own and what waits for your approval.",
    states: [
      "asks for approval (default)",
      "replies to comments on its own",
      "acts on its own (warning)",
      "locked by plan mode",
      "disabled",
    ],
    example:
      "'Asks for approval ˅' in the footer of the 'Community manager' agent.",
  },
  {
    slug: "prompt-stack",
    name: "Prompt stack",
    imports: ["ComposerStack", "StackCard"],
    catalogId: "pilha-acima-do-composer",
    registry: "composer-stack",
    priority: "important",
    description:
      "Stacks status cards above the composer (tasks, plan mode, background work, notices, requests) with the same look.",
    states: [
      "one collapsed card",
      "open",
      "several with edges showing behind",
      "agent tasks (2/5)",
      "plan mode active",
      "model switch notice",
      "no cards (hidden)",
    ],
    example:
      "A 'Tasks · 2/5 done' card above the composer of the 'Topic research' agent.",
  },
  {
    slug: "queued-messages-list",
    name: "Queued messages list",
    imports: ["MessageQueue"],
    catalogId: "fila-de-mensagens",
    registry: "message-queue",
    priority: "important",
    description:
      "Holds messages written while the agent works, so the person can reorder, edit, send now or delete them before they reach it.",
    states: [
      "collapsed ('Queue · 2')",
      "open",
      "hover with actions",
      "dragging",
      "sending",
      "failed",
      "scheduled",
      "editing one",
    ],
    example:
      "Queue · 2: 'Use photo 2 in the carousel' and 'Then schedule it for Friday at 6 pm'.",
  },
  {
    slug: "compact-composer",
    name: "Compact composer",
    imports: ["CompactComposer"],
    catalogId: "composer-compacto",
    registry: "compact-composer",
    priority: "important",
    description:
      "Shrinks the composer to one line when space is short, when the person collapses it, or on mobile when it is not focused.",
    states: [
      "open",
      "collapsed by the person",
      "compact on mobile without focus",
      "compact for lack of space",
      "recording in compact mode",
    ],
    example:
      "On mobile, the pill 'Ask Paid Media something' shows the green microphone on the right.",
  },
  {
    slug: "credit-meter",
    name: "Credit meter",
    imports: ["CreditsMeter"],
    catalogId: "medidor-de-creditos",
    registry: "credits-meter",
    priority: "later",
    description: "Warns before the plan's image and video credits run out.",
    states: [
      "hidden (below 70%)",
      "warning (70% to 95%)",
      "exhausted",
      "person without billing permission",
    ],
    example: "'Image credits: 72 of 100 this month · renews on January 1'.",
  },
  {
    slug: "microphone-preferences",
    name: "Microphone preferences",
    imports: ["MicPreferences"],
    catalogId: "preferencias-do-microfone",
    registry: "mic-preferences",
    priority: "later",
    description:
      "Picks the microphone and tests whether it picks up sound, without leaving the conversation.",
    states: [
      "connecting",
      "listening",
      "no audio",
      "permission denied",
      "device error",
      "preferred microphone missing",
      "sheet on mobile",
    ],
    example:
      "'System default', 'MacBook microphone' and 'Ana's AirPods' (selected), with 'Speak to test the microphone'.",
  },
]
