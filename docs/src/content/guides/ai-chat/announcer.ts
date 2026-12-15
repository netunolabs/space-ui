import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "own-region",
      title: "A region of its own",
      description:
        'With no `AnnouncerContext` above, `useAnnouncer` returns a visually hidden live region to render next to your buttons. Saving two ideas in a row reads "Ideia salva" twice, because each announcement is a new node. Turn on a screen reader to hear it.',
    },
    {
      id: "retract",
      title: "Taking an announcement back",
      description:
        'The app\'s function can return an undo. `announce("")` calls it, so cancelling the reply takes "Mídia paga está escrevendo" out of the app\'s region. An app with a queue can drop a message that was not read yet.',
    },
  ],
  api: [
    {
      component: "useAnnouncer",
      description:
        "`useAnnouncer(slot?)` returns `{ announce, region }`. The first row is its argument.",
      props: [
        {
          name: "slot",
          type: "string",
          default: '"announcer"',
          description:
            "The `data-slot` of the region, to tell the regions of different components apart.",
        },
        {
          name: "announce",
          type: "(text: string) => void",
          description:
            "Returned. Says the text politely. An empty text empties the region at once or, inside `AnnouncerContext`, takes back the last announcement.",
        },
        {
          name: "region",
          type: "ReactNode",
          description:
            "Returned. The live region to render once, near the component. It is `null` inside `AnnouncerContext`.",
        },
      ],
    },
    {
      component: "AnnouncerContext",
      description:
        "A React context for an app that already has a central live region. Pass your announce function as the `value` of `AnnouncerContext.Provider`; it receives these arguments and may return a function that takes the announcement back. Any other return value is ignored.",
      props: [
        {
          name: "text",
          type: "string",
          required: true,
          description:
            "What to say. `useAnnouncer` never sends an empty text here.",
        },
        {
          name: "priority",
          type: '"polite" | "assertive"',
          description:
            "For your own calls. `useAnnouncer` leaves it out, so treat a missing priority as polite.",
        },
      ],
    },
  ],
  accessibility: [
    'Without a context, the region is a visually hidden `span` with `role="status"` and `aria-live="polite"`, so announcements wait for the screen reader to finish what it is saying.',
    "Each announcement mounts a new node inside the region, so the same text twice in a row is read twice.",
    "The text leaves the region 2 seconds later, so it does not stay behind as page content.",
    "Inside `AnnouncerContext` the hook renders no region: your function has to put the text in a live region the app keeps mounted.",
  ],
}
