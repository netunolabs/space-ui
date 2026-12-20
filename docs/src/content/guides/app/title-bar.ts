import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "window-buttons",
      title: "Room for the window buttons",
      description:
        "In a frameless window the system draws its buttons over the bar: macOS at the start, Windows and Linux at the end. `leadingInset` and `trailingInset` keep that room clear, and the title stays on the center of the window.",
    },
    {
      id: "installed-web-app",
      title: "An installed web app",
      description:
        'With `"display_override": ["window-controls-overlay"]` in the manifest, the browser gives the free strip of the title bar as `env(titlebar-area-*)`. The insets take CSS lengths, so they follow it; in a browser tab, the fallbacks apply.',
    },
    {
      id: "toggle-panels",
      title: "Panels from the bar",
      description:
        "`IconAction` toggles with `pressed` show and hide the sidebar and the inspector. They stay clickable inside the drag region, and the title carries the context after a faint separator.",
    },
  ],
  api: [
    {
      component: "TitleBar",
      description:
        "The 40px top bar of a desktop window, as a `header`: what goes at the start, a title centered on the bar, and what goes at the end. A long title truncates before the sides give up any room.",
      props: [
        {
          name: "children",
          type: "ReactNode",
          description:
            "The title, centered and truncated on one line. It ignores clicks, so a press on it drags the window.",
        },
        {
          name: "leading",
          type: "ReactNode",
          description:
            "At the start, after `leadingInset`: such as the sidebar toggle or back and forward.",
        },
        {
          name: "trailing",
          type: "ReactNode",
          description:
            "At the end, before `trailingInset`: such as search or the inspector toggle.",
        },
        {
          name: "leadingInset",
          type: "number | string",
          default: "0",
          description:
            'Room at the start for the window buttons the system draws over the bar: px, or a CSS length such as `"env(titlebar-area-x, 0px)"`. The bar keeps 8px when it is smaller.',
        },
        {
          name: "trailingInset",
          type: "number | string",
          default: "0",
          description:
            "The same at the end, where Windows and Linux draw their window buttons.",
        },
        {
          name: "dragRegion",
          type: "boolean",
          default: "false",
          description:
            "Drags the window by the bar and its title: CSS `app-region: drag` for Electron and installed web apps, and `data-tauri-drag-region` for Tauri. Buttons, links and fields inside stay clickable.",
        },
      ],
    },
  ],
  accessibility: [
    "The bar is a `header`: at the top of the page, screen readers list it as the banner landmark.",
    "The title is plain text read in its place. Keep `document.title` in step: the system shows that one in the window switcher.",
    "With `dragRegion`, buttons, links, fields and anything with a `tabindex` opt out of the drag, so they keep their clicks and the focus.",
    "Give each icon-only control a name, as `IconAction` does with its `label`; the tooltip below it shows the same name.",
    "Text in the bar can't be selected, so a press that starts on the title moves the window instead of selecting the words.",
  ],
}
