import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "conflict",
      title: "A time conflict",
      description:
        "`conflict: true` puts a warning on the post, and the `conflict` prop adds a note under the week with your fix in `resolveLabel` and Manter. Here both clear the flag, and so does moving the post, through `onMove`.",
    },
    {
      id: "post-details",
      title: "Opening a post",
      description:
        "Clicking a post opens its details under the week: the image, the caption, who proposed it and the actions you pass. With `openPostId` in your state, the agent's reply can open the carousel too. `onPreview` and `onReschedule` become requests to the agent here, and Tirar do plano removes the post.",
    },
    {
      id: "add-posts",
      title: "Filling empty days",
      description:
        '`onAddPost` puts a "+" on each empty day, shown on hover and on focus, and gets the date. `defaultView="week"` keeps the grid, where the "+" lives, even in a narrow column, which then scrolls sideways.',
    },
    {
      id: "side-panel",
      title: "In a side panel",
      description:
        "Below 640px of container the week becomes a list of the days with posts, and Aprovar todos moves to the bottom. After the click it reads Aprovação pedida until your request ends and every post is `approved`; then a label in its place says how many were scheduled. `approvalRequested` is in your state, so a failed request sets it back to `false` and Aprovar todos returns.",
    },
  ],
  api: [
    {
      component: "ContentCalendar",
      description:
        "A week of posts: proposed ones can be opened, moved and approved, and what was already scheduled shows faded, as context.",
      props: [
        {
          name: "posts",
          type: "CalendarPost[]",
          required: true,
          description:
            "The posts of the week. A post outside `weekStart`'s seven days does not show.",
        },
        {
          name: "weekStart",
          type: "string",
          required: true,
          description:
            'The first day of the week, as `"2026-12-14"`. The header and the columns count seven days from it.',
        },
        {
          name: "view",
          type: '"week" | "list"',
          description:
            "The view, when you control it. Without `view` or `defaultView`, it follows the width of the container.",
          values: [
            {
              name: "week",
              description:
                "The grid of seven days. Below 640px it scrolls sideways.",
            },
            {
              name: "list",
              description:
                "One block per day with posts, for a phone or a narrow panel.",
            },
          ],
        },
        {
          name: "defaultView",
          type: '"week" | "list"',
          description:
            "The view at first, when uncontrolled. Without it, `list` below 640px of container and `week` above.",
        },
        {
          name: "onViewChange",
          type: "(view: ContentCalendarView) => void",
          description:
            "Runs when the person switches between Semana and Lista.",
        },
        {
          name: "openPostId",
          type: "string | null",
          description:
            "The `id` of the open post, or `null` for none, when you control it.",
        },
        {
          name: "defaultOpenPostId",
          type: "string | null",
          default: "null",
          description: "The post open at first, when uncontrolled.",
        },
        {
          name: "onOpenPostChange",
          type: "(id: string | null) => void",
          description: "Runs when a post opens or closes.",
        },
        {
          name: "onMove",
          type: "(post: CalendarPost, to: CalendarMove) => void",
          description:
            "Runs when a proposed post is dragged to another day or moved with the arrows, with the new `{ date, time }`. The post moves at once; update `posts` with it.",
        },
        {
          name: "onApproveAll",
          type: "() => void",
          description:
            "Adds Aprovar todos while any post is proposed. Clicking it turns the button into Aprovação pedida, off.",
        },
        {
          name: "approvalRequested",
          type: "boolean",
          description:
            "Whether the approval was requested, when you control it. Set it to `true` in `onApproveAll` and back to `false` if the approval fails, so Aprovar todos comes back.",
        },
        {
          name: "defaultApprovalRequested",
          type: "boolean",
          default: "false",
          description: "Whether it starts requested, when uncontrolled.",
        },
        {
          name: "conflict",
          type: "CalendarConflict",
          description:
            "A warning note under the week, with the actions to fix it.",
        },
        {
          name: "onPreview",
          type: "(post: CalendarPost) => void",
          description: "Adds Abrir prévia to the open post.",
        },
        {
          name: "onReschedule",
          type: "(post: CalendarPost) => void",
          description: "Adds Mudar horário to the open post.",
        },
        {
          name: "onRemove",
          type: "(post: CalendarPost) => void",
          description:
            "Adds Tirar do plano to the open post. The post leaves the week at once; remove it from `posts`.",
        },
        {
          name: "onAddPost",
          type: "(date: string) => void",
          description:
            'Adds a "+" to each empty day of the week view, with that day\'s date.',
        },
        {
          name: "headingLevel",
          type: "2 | 3 | 4 | 5 | 6",
          default: "5",
          description:
            "The level of the plan's title. The default sits one below the title of a message at its default level 4; with a message at `headingLevel={2}`, pass 3.",
        },
      ],
    },
    {
      component: "CalendarPost",
      description: "The shape of each post in `posts`.",
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description: "What `openPostId` and the callbacks use.",
        },
        {
          name: "date",
          type: "string",
          required: true,
          description: 'The day, as `"2026-12-17"`.',
        },
        {
          name: "time",
          type: "string",
          required: true,
          description:
            'The time, as `"18:00"`. `"9:30"` shows as `"09:30"`, and the arrows move it 30 minutes without leaving the day.',
        },
        {
          name: "platform",
          type: '"instagram" | "tiktok" | "linkedin" | "facebook" | "youtube" | "x"',
          required: true,
          description:
            "Where it goes out, as an icon on the post and a word in its name.",
        },
        {
          name: "title",
          type: "string",
          required: true,
          description: "What the post is, such as Carrossel Kit Natal.",
        },
        {
          name: "status",
          type: '"proposed" | "approved" | "existing"',
          default: '"proposed"',
          description: "Where the post stands in the plan.",
          values: [
            {
              name: "proposed",
              description:
                "Proposed by the agent: it opens, moves and waits for approval.",
            },
            {
              name: "approved",
              description:
                "Approved, with a green edge. It still opens, but no longer moves. When no post is left proposed, a label says how many were scheduled.",
            },
            {
              name: "existing",
              description:
                "Scheduled before this plan: faded, with no actions, and left out of the post count.",
            },
          ],
        },
        {
          name: "conflict",
          type: "boolean",
          description:
            "Clashes with another post: a warning icon, and the name says it.",
        },
        {
          name: "image",
          type: "{ src: string; alt: string }",
          description: "The post's image, in the details.",
        },
        {
          name: "caption",
          type: "ReactNode",
          description: "The caption or a summary of the post, in the details.",
        },
        {
          name: "agent",
          type: "{ name: string; hue?: AgentHue }",
          description:
            "Who proposed it: the color of the post's edge, and the avatar and name in the details.",
        },
      ],
    },
    {
      component: "CalendarConflict",
      description: "The shape of `conflict`.",
      props: [
        {
          name: "message",
          type: "ReactNode",
          required: true,
          description: "What clashes, in one sentence.",
        },
        {
          name: "resolveLabel",
          type: "string",
          default: '"Resolver"',
          description: "The text of the fix button, such as Mover para 19:30.",
        },
        {
          name: "onResolve",
          type: "() => void",
          description: "Adds the fix button.",
        },
        {
          name: "onKeep",
          type: "() => void",
          description: "Adds Manter, to keep both posts as they are.",
        },
      ],
    },
  ],
  accessibility: [
    'The week is a table named after its dates, such as "Semana de 14 a 20 dez", with a column header for each day. Semana and Lista are a segmented control named "Visualização".',
    'Each post is a button whose name says it all: "Instagram, quinta, 17, 18:00, Carrossel Kit Natal, proposto", with ", conflito de horário" when it clashes. What was already scheduled is text for screen readers, not a button.',
    "A proposed post describes its keys: ← and → change the day, ↑ and ↓ change the time by 30 minutes. The focus stays on the post and a live region announces the new day and time. Dragging with the mouse does the same.",
    "An open post has `aria-expanded` and points to its details with `aria-controls`. Escape closes them and returns the focus to the post.",
    'Removing a post announces "Carrossel Kit Natal saiu do plano" and moves the focus to the plan\'s title.',
    'The "+" of an empty day is named after it, such as "Adicionar post em sex 18", and Tab reaches it while it is hidden. When your app adds the post, the focus moves to it.',
    "Aprovação pedida stays in the tab order while it is off. When every post is approved, the focus moves to the label that replaces it.",
  ],
}
