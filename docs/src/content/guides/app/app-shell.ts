import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "inset",
      title: "Inset, as a card",
      description:
        'With `variant="inset"` the main area becomes a rounded card 8px from the edges. The menu beside it drops its border and background and sits on the shell\'s gray, `--rail` by default; here `className="bg-sidebar"` picks the sidebar\'s gray for a `Sidebar` menu.',
    },
    {
      id: "desktop-window",
      title: "In a desktop window",
      description:
        "Put a `TitleBar` above the shell in a column: the shell fills its parent, so it takes the height the bar leaves. With the bar on the rail's gray and no border, the inset card floats in one frame.",
    },
    {
      id: "page-menu",
      title: "With the page's own menu",
      description:
        'The children of `AppShellMain` sit side by side, so a page brings its own `Sidebar variant="page"` next to its content while the rail stays the same on every page.',
    },
  ],
  api: [
    {
      component: "AppShell",
      description:
        "The frame of the app: the menu on the left, then the main area. It fills its parent, never the viewport by itself, and never scrolls: each column scrolls on its own.",
      props: [
        {
          name: "variant",
          type: '"flush" | "inset"',
          default: '"flush"',
          description: "How the main area meets the menu.",
          values: [
            {
              name: "flush",
              description:
                "Straight: the menu and the page share one border, on the page background.",
            },
            {
              name: "inset",
              description:
                "The main area is a rounded card on the `--rail` gray; the menu beside it loses its own border and background. Another gray goes in `className`, such as `bg-sidebar`.",
            },
          ],
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "The menu, a `NavRail` or a `Sidebar`, then the `AppShellMain`.",
        },
      ],
    },
    {
      component: "AppShellMain",
      description:
        "The main area: a `main` that takes the rest of the width and puts its children side by side. It clips what overflows, so the page inside scrolls its own columns.",
      props: [
        {
          name: "render",
          type: "ReactElement | (props) => ReactElement",
          description:
            "Another element in place of the `main`, such as `<div />` when the page renders its own `main`. It receives the classes and `data-slot`.",
        },
        {
          name: "children",
          type: "ReactNode",
          description:
            "The page: its own menu and its content, or a single column such as a `ChatScreen`.",
        },
      ],
    },
  ],
  accessibility: [
    "`AppShellMain` is the page's `main` landmark, so a screen reader reaches the content in one keystroke. A page has a single one: pass `render={<div />}` when the page renders its own.",
    "The shell adds no landmark of its own: the menu brings its named `nav`, such as the `NavRail`, which is named Main.",
    "The menu comes first in the DOM, so Tab goes through it before the page. With a long menu, add a skip link to the main area.",
    "The variant only changes the look: the order of the content and the landmarks are the same in both.",
  ],
}
