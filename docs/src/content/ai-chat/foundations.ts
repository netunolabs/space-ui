import type { ChatEntry } from "../types"

export const foundations: ChatEntry[] = [
  {
    slug: "agent-avatar",
    name: "Agent avatar",
    imports: ["AgentAvatar", "agentHueStyle"],
    registry: "agent-avatar",
    priority: "essential",
    description:
      "A small planet in the agent's color, from 14 to 40px, with an optional status dot. agentHueStyle paints any parent in the same color.",
    states: [
      "default",
      "agent colors (Uranus, Tide, Nebula, Saturn, Aurora, Mars)",
      "sizes from 14 to 40px",
      "with a status dot",
      "inline with the agent's name",
    ],
    example:
      "The 'Paid media' agent in the Tide color, with a pulsing blue dot while it reads the Holiday Kit campaigns.",
  },
  {
    slug: "person-avatar",
    name: "Person avatar",
    imports: ["PersonAvatar"],
    registry: "person-avatar",
    priority: "essential",
    description:
      "The photo, the face or the initials of a person or a brand, from 14 to 40px. It takes an agent's tint, the default blue, or a square shape for a brand without a logo.",
    states: [
      "default (two initials)",
      "sizes from 14 to 40px",
      "with a photo",
      "with a face",
      "with the name beside it",
      "tinted with an agent color",
      "a single initial",
      "square brand logo fallback",
    ],
    example:
      "'AR' for Ana Ribeiro next to her request, and a square 'L' for the @lumicosmetics account.",
  },
  {
    slug: "icon-box",
    name: "Icon box",
    imports: ["IconBox"],
    registry: "icon-box",
    priority: "essential",
    description:
      "The 14px slot that holds a 16px Tabler glyph in front of a work row, a card header or a notice, with a tone for each status.",
    states: [
      "default",
      "the tools' icons",
      "tones (default, faint, foreground, success, warning, danger)",
      "with a child, such as a spinner",
    ],
    example:
      "A chart icon in front of 'Read the metrics of 3 campaigns' and an amber lock in front of 'Needs your approval'.",
  },
  {
    slug: "status-dot",
    name: "Status dot",
    imports: ["StatusDot"],
    registry: "status-dot",
    priority: "essential",
    description:
      "A dot for info, success, warning, danger or neutral. It pulses while work runs, holds still with reduced motion and always sits next to a text.",
    states: [
      "default",
      "tones with text",
      "pulsing",
      "with a halo",
      "in the sidebar",
    ],
    example:
      "An amber dot with a halo next to 'Waiting for your approval' on the Holiday Kit budget request.",
  },
  {
    slug: "icon-action",
    name: "Icon action",
    imports: ["IconAction", "CopyAction"],
    registry: "icon-action",
    priority: "essential",
    description:
      "An icon-only button named by its tooltip, in 24 and 28px. It toggles, shows a shortcut, says why it is disabled and copies text with feedback.",
    states: [
      "default",
      "sizes (24 and 28px)",
      "toggle",
      "toggle with the icon only",
      "with a keyboard shortcut",
      "short tooltip aligned to the edge",
      "opens a menu",
      "disabled",
      "disabled with a reason",
      "tooltip delay",
      "icon stroke",
      "copy",
      "copy with a short tooltip",
      "copy without clipboard permission",
      "copy from a text button",
      "copy announced by the app",
      "action bar",
    ],
    example:
      "'Copy caption' under the Holiday Kit post, which turns into a check and 'Copied' for 2 seconds.",
  },
  {
    slug: "chip",
    name: "Chip",
    imports: ["Chip"],
    registry: "chip",
    priority: "essential",
    description:
      "A 28px pill for a choice, like the reasons in a feedback form or the next-step suggestions. It works as a toggle or shows a spinner while it sends.",
    states: [
      "default",
      "with an icon",
      "pressed",
      "sending",
      "keyboard focus",
      "mobile",
    ],
    example:
      "'Schedule for Friday at 18:00' and 'See results by audience' under the Holiday Kit report.",
  },
  {
    slug: "chat-card",
    name: "Chat card",
    imports: ["ChatCard", "ChatCardHeader", "ChatCardTitle", "ChatCardBody"],
    registry: "chat-card",
    priority: "essential",
    description:
      "Holds rich content in the conversation: a header with icon, title, meta and actions, then a body and a footer. Comes in default, raised and attention.",
    states: [
      "in the conversation",
      "above the composer",
      "needs attention",
      "error applying",
      "with another leading element",
      "body only",
      "mobile",
      "content that goes past the card",
    ],
    example:
      "'Performance' with 'Meta Ads · Dec 3 – 9' in the header, the Holiday Kit numbers in the body and a copy action on the right.",
  },
  {
    slug: "chat-time",
    name: "Chat time",
    imports: ["ChatTime", "Duration", "ElapsedTime"],
    registry: "chat-time",
    priority: "essential",
    description:
      "Times and durations: a time element with the full date as its title, durations read in full to screen readers, and a running timer.",
    states: [
      "time",
      "day",
      "day and time",
      "date without a time",
      "invalid date (renders nothing)",
      "relative",
      "in a metadata line",
      "elapsed time running",
      "elapsed time with an injected clock",
      "duration",
      "duration as a clock",
      "formats",
    ],
    example:
      "'14:31' under a message, 'Thought for 4 s' after a reasoning step and '12:05' on a voice note.",
  },
  {
    slug: "announcer",
    name: "Announcer",
    imports: ["useAnnouncer", "AnnouncerContext"],
    registry: "announcer",
    priority: "essential",
    description:
      "A polite live region for screen readers. The hook returns announce() and the region to render; an app with a central region provides it through AnnouncerContext.",
    states: [
      "without context (its own region)",
      "the same text again",
      "with the app's context",
    ],
    example:
      "'Caption copied' read aloud after the person copies the Holiday Kit caption.",
  },
  {
    slug: "request-frame",
    name: "Request frame",
    imports: [
      "RequestFrame",
      "RequestTitle",
      "RequestDescription",
      "RequestActions",
      "RequestButton",
    ],
    registry: "request-frame",
    priority: "essential",
    description:
      "The frame behind every request for approval: the banner while it waits, the record once answered, and the focus that moves from one to the other.",
    states: [
      "default",
      "resolving",
      "resolved with the focus on the banner",
      "resolved when the conversation opens",
      "second confirmation",
      "segmented toggle in the header",
    ],
    example:
      "'Run the ads only at peak hours' with Approve and Decline, which turns into a record once the person answers.",
  },
]
