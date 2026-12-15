import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "post-preview",
      title: "Post preview",
      description:
        "The buttons sit over the photo with `absolute`, since the parts have no position of their own, and hide at the ends unless focused. `page` and `onPageChange` drive the counter; each slide gets an `aria-label` in your words.",
    },
    {
      id: "several-per-page",
      title: "Several per page",
      description:
        '`slidesPerPage="auto"` pages by as many slides as fit. Each slide\'s width takes out the `gap-4` of the content: two per view is `basis-[calc((100%-1rem)/2)]`.',
    },
    {
      id: "autoplay",
      title: "Autoplay",
      description:
        "`defaultPlaying` rotates every `interval` ms and `loop` goes back to the first slide. `CarouselPlayToggle` pauses and resumes; rotation also pauses on hover and stops when keyboard focus moves in.",
    },
  ],
  api: [
    {
      component: "Carousel",
      description:
        "The root, a region named by your `aria-label`. Lay out the viewport and the controls inside it as you like.",
      props: [
        {
          name: "aria-label",
          type: "string",
          description:
            'Always pass it: what the slides are, such as "Product photos". Screen readers say it with "carrossel", the kit\'s Portuguese role description.',
        },
        {
          name: "page",
          type: "number",
          description: "The current page, from 1, when controlled.",
        },
        {
          name: "defaultPage",
          type: "number",
          default: "1",
          description: "The page it starts on, when uncontrolled.",
        },
        {
          name: "onPageChange",
          type: "(page, details) => void",
          description:
            "Runs when the page wants to change. `details.reason` says why, such as `next-press` or `swipe`, and `details.cancel()` stays put.",
        },
        {
          name: "onPageChangeComplete",
          type: "(page) => void",
          description:
            "Runs once the slides come to rest, for work that would stutter the motion, such as loading the next images.",
        },
        {
          name: "orientation",
          type: '"horizontal" | "vertical"',
          default: '"horizontal"',
          description: "Which way the slides scroll and which arrow keys page.",
          values: [
            {
              name: "horizontal",
              description: "Side by side, with ArrowLeft and ArrowRight.",
            },
            {
              name: "vertical",
              description:
                "Stacked, with ArrowUp and ArrowDown. Give the viewport a height; the step buttons' icons turn.",
            },
          ],
        },
        {
          name: "slidesPerPage",
          type: 'number | "auto"',
          default: "1",
          description:
            'How many slides one page holds: Next moves that many and each indicator stands for that many. `"auto"` fits as many as show.',
        },
        {
          name: "align",
          type: '"start" | "center" | "end"',
          default: '"start"',
          description:
            "Where a page lines up in the viewport. Centered slides narrower than the viewport let their neighbors peek in.",
        },
        {
          name: "loop",
          type: "boolean",
          default: "false",
          description:
            "Next on the last page goes to the first, and Previous and Next never disable.",
        },
        {
          name: "defaultPlaying",
          type: "boolean",
          default: "false",
          description:
            "Starts rotating on its own, unless the user prefers reduced motion.",
        },
        {
          name: "playing",
          type: "boolean",
          description:
            "Whether it rotates, when controlled. Pair it with `onPlayingChange`.",
        },
        {
          name: "onPlayingChange",
          type: "(playing, details) => void",
          description:
            "Runs when rotation wants to start or stop, such as on `focus-in` or `toggle-press`.",
        },
        {
          name: "interval",
          type: "number",
          default: "5000",
          description: "How long each page shows while rotating, in ms.",
        },
        {
          name: "drag",
          type: "boolean",
          default: "true",
          description:
            "Whether swipes, mouse drags and the wheel move the slides. Off, only the buttons, keys and indicators do.",
        },
        {
          name: "dragFree",
          type: "boolean",
          default: "false",
          description:
            "Lets a swipe coast to wherever it stops instead of snapping to a page.",
        },
        {
          name: "skipSnaps",
          type: "boolean",
          default: "false",
          description:
            "Lets a fast swipe pass over pages. Otherwise one swipe moves one page.",
        },
        {
          name: "disabled",
          type: "boolean",
          default: "false",
          description:
            "Stops being a carousel for now, such as on wide screens where the slides become a grid. The controls hide and every slide stays reachable.",
        },
        {
          name: "controller",
          type: "CarouselController",
          description:
            "From `createCarouselController()` in `@ui-sdk/react/carousel`: page, play and pause from anywhere, and read the page with `subscribe`.",
        },
      ],
    },
    {
      component: "CarouselViewport",
      description:
        "The scrolling window, with native scroll snapping and a hidden scrollbar. It takes focus, so the arrow keys, Home and End page through the slides.",
      props: [],
    },
    {
      component: "CarouselContent",
      description:
        "The row of slides, a flex row with `gap-4` (a column when vertical). Change the gap here and take it out of the slides' width.",
      props: [],
    },
    {
      component: "CarouselItem",
      description:
        'One slide, full width by default (`basis-full`). Set the width with `basis-*`. It is a group named by its position, "1 de 5", counted among the `CarouselItem`s of its `CarouselContent`.',
      props: [
        {
          name: "aria-label",
          type: "string",
          default: '"N de M"',
          description:
            "The slide's name, such as Photo 1 of 5. Without it or `aria-labelledby`, the name is its position, and it follows when slides are added, removed or replaced.",
        },
      ],
    },
    {
      component: "CarouselPrevious",
      description:
        'A round outline button with a chevron, named "Slide anterior". At the first page it gets `aria-disabled` and stays focusable. It has no position: place it in your layout.',
      props: [
        {
          name: "aria-label",
          type: "string",
          default: '"Slide anterior"',
          description: "The button's name, such as Previous photo.",
        },
        {
          name: "controller",
          type: "CarouselController",
          description:
            "Drives a carousel it is not inside, such as a button in a section header.",
        },
      ],
    },
    {
      component: "CarouselNext",
      description:
        'The same button with the other chevron, named "Próximo slide", disabled at the last page unless `loop` is on.',
      props: [
        {
          name: "aria-label",
          type: "string",
          default: '"Próximo slide"',
          description: "The button's name, such as Next photo.",
        },
        {
          name: "controller",
          type: "CarouselController",
          description: "Drives a carousel it is not inside.",
        },
      ],
    },
    {
      component: "CarouselIndicatorGroup",
      description:
        "A tab list of dots, one Tab stop. Name it with `aria-label`, such as Choose a photo, and put one `CarouselIndicator` per page inside.",
      props: [
        {
          name: "controller",
          type: "CarouselController",
          description:
            "Follows a carousel it is not inside, such as dots under a hero that sits elsewhere in the layout.",
        },
      ],
    },
    {
      component: "CarouselIndicator",
      description:
        'One dot, on a 24px target, filled on the current page. Without children it is named "Página N".',
      props: [
        {
          name: "page",
          type: "number",
          description:
            "The page it selects, from 1. Inferred from the order of the indicators when left out.",
        },
      ],
    },
    {
      component: "CarouselPlayToggle",
      description:
        'A round button that pauses and resumes rotation. Its icon and its name say what a press does: "Pausar a rotação" while it rotates, "Girar os slides" while it is stopped.',
      props: [
        {
          name: "controller",
          type: "CarouselController",
          description: "Starts and stops a carousel it is not inside.",
        },
      ],
    },
  ],
  accessibility: [
    'Follows the WAI-ARIA carousel pattern: the root is a region with `aria-roledescription="carrossel"`, and each slide a group described as "slide" and named by its position.',
    "Slides less than half in view are `inert`, so Tab and screen readers reach only what shows.",
    "With focus on the viewport, the arrow keys page and Home and End go to the ends. The indicators are one Tab stop: the arrow keys move between them and show their page.",
    "Previous and Next stay in the tab order at the ends, with `aria-disabled`, so focus never drops to the page.",
    "Rotation stops when keyboard focus moves in and pauses on hover; it does not start on its own with reduced motion, and screen readers hear new slides only while it is not rotating.",
    'The default names are Portuguese like the rest of the kit: "Slide anterior", "Próximo slide", "Página N" and the play toggle\'s. Slides default to "1 de 5". Pass `aria-label` to change any of them.',
  ],
}
