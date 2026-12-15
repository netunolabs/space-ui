import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "pending-request",
      title: "A request waiting for the person",
      description:
        "`banner` sits right above the composer, for what waits on an answer, and Alt + A jumps to it. Answering removes the banner with the focused button, so the example moves the focus to the composer first.",
    },
    {
      id: "short-area",
      title: "Short area",
      description:
        "As a function, `composer` receives the measured layout. `compact` turns on at 416px of height or less, and here a `CompactComposer` takes over at 380px; at 520px the full composer comes back with the same draft, kept in the app's state.",
    },
    {
      id: "with-panel",
      title: "With a side panel",
      description:
        'Pass a `SidePanel` to `panel` and the screen mounts the `SidePanelLayout` around the conversation; `panelLayout` sets its state. The `AgentHeader` gets the panel button by itself: in a screen this narrow it sits in the ⋯ menu as "Painel lateral".',
    },
  ],
  api: [
    {
      component: "ChatScreen",
      description:
        "Fills its parent: the header on top, the conversation in the middle, and the banner and composer at the bottom. It measures itself, not the window, and shares `{ mobile, compact }` with its children through `useChatScreenLayout()`.",
      props: [
        {
          name: "header",
          type: "ReactNode",
          description: "The 48px top bar, usually an `AgentHeader`.",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "The conversation, a `ConversationColumn`, or the empty state of a new conversation.",
        },
        {
          name: "banner",
          type: "ReactNode",
          description:
            "The request that waits for the person, such as a `RequestBanner`, right above the composer.",
        },
        {
          name: "composer",
          type: "ReactNode | ((layout: ChatScreenLayout) => ReactNode)",
          description:
            "The composer, aligned with the reading column. As a function it receives `{ mobile, compact }`, to swap in the `CompactComposer` when the area is short.",
        },
        {
          name: "panel",
          type: "ReactNode",
          description:
            "A `SidePanel`. The screen wraps itself in a `SidePanelLayout`, and the panel button of the `AgentHeader` opens it.",
        },
        {
          name: "panelLayout",
          type: 'Omit<SidePanelLayoutProps, "children" | "panel">',
          description:
            "The panel's state and size: `open`, `defaultOpen`, `size`, `presentation` and the rest of the `SidePanelLayout` props.",
        },
        {
          name: "autoFocusComposer",
          type: "boolean",
          default: "false",
          description:
            "Focuses the composer field on mount, as when the person opens the conversation from the sidebar.",
        },
        {
          name: "mobile",
          type: "boolean",
          description:
            "Forces the phone layout, or the desktop one with `false`. Without it, the screen's own width decides: 767px or less is phone, with 12px edges and the header actions folded into ⋯. Pass it when your sidebar turns into a drawer.",
        },
        {
          name: "pageShortcuts",
          type: "boolean",
          default: "true",
          description:
            "With `false`, the shortcuts work only with the focus inside the screen, and ⌘/Ctrl + L on the page body stays with the browser. Pass it when the screen shares the page with other content, as every screen in these docs does, together with `shortcut={null}` on the `Composer`, which otherwise registers ⌘/Ctrl + L for the whole page.",
        },
      ],
    },
  ],
  accessibility: [
    "⌘/Ctrl + L focuses the composer, Alt + A the first control of the banner, and Alt + End takes the `ConversationColumn` in the body back to the latest message and focuses it.",
    "Alt + A belongs to the screen, not to the banner: a field outside the screen keeps the key, and the control it reaches gets `aria-keyshortcuts`.",
    "The shortcuts work with the focus inside the screen, or on the page body when the page has a single screen and `pageShortcuts` is on; with Shift, while composing text or on a repeated key they do nothing.",
    'Alt + A reads the physical key, so it also works on a Mac, where Option + A types "å".',
    "The screen itself is only layout: landmarks and names come from its parts, such as the `header` of the `AgentHeader` and the named `log` of the `ConversationColumn`.",
    "`autoFocusComposer` moves the focus when the screen mounts. Turn it on only when opening the conversation was the person's own action, such as a click in the sidebar.",
  ],
}
