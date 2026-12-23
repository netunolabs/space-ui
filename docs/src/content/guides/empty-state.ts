import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "no-results",
      title: "A search with no results",
      description:
        "With no icon, for a small area. Say what was not found and give the way out, here a button that clears the search.",
    },
  ],
  api: [
    {
      component: "EmptyState",
      description:
        "A centered block for a page, a list or a panel with nothing in it. It centers itself in a flex or grid parent.",
      props: [
        {
          name: "title",
          type: "ReactNode",
          required: true,
          description:
            'What is missing, in a few words: "No conversations yet".',
        },
        {
          name: "description",
          type: "ReactNode",
          description: "Why it is empty, or what will show up here.",
        },
        {
          name: "icon",
          type: "ReactNode",
          description:
            "Above the title, at 24px. Leave it out in a small area.",
        },
        {
          name: "children",
          type: "ReactNode",
          description: "The next step: one or two buttons.",
        },
      ],
    },
  ],
  accessibility: [
    "The icon is hidden from screen readers: the title says it all.",
    "The title is a paragraph, not a heading, so it does not change the outline of the page. Pass a heading in `title` when the page has no other.",
    'When it replaces results while the person types, put it in a region with `aria-live="polite"`.',
  ],
}
