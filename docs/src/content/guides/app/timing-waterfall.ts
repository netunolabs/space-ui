import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "job-steps",
      title: "The steps of a job",
      description:
        "One lane is enough for a job. `at` can be in any unit: here it is in seconds, and `formatValue` writes it. `getBarLabel` is the sentence that a screen reader hears for each bar.",
    },
    {
      id: "missing-lane",
      title: "A lane with nothing yet",
      description:
        "A lane with no `marks` keeps its name and shows its own `emptyLabel`, such as what to turn on to get them. `description` says which clock the lane uses.",
    },
    {
      id: "failed-request",
      title: "A request that failed",
      description:
        "`tone` colors each bar: here the retry is `warning` and the timeout is `danger`. A `PropertyList` below gives the error.",
    },
  ],
  api: [
    {
      component: "TimingWaterfall",
      description:
        "One or more lanes on the same scale, from zero to the end. A mark is the moment when a step ended: its bar starts at the mark before it, so the bar's length is the time the step took.",
      props: [
        {
          name: "lanes",
          type: "TimingLane[]",
          required: true,
          description:
            "The lanes, from top to bottom. Each one is `{ id, label, marks, description?, emptyLabel? }`.",
        },
        {
          name: "total",
          type: "number",
          description:
            "The least end of the scale, written on a last line: a mark after it stretches the scale, and the line still shows `total`. Without it, the scale ends at the latest mark and there is no last line.",
        },
        {
          name: "totalLabel",
          type: "string",
          default: '"Total"',
          description: "The name of the last line.",
        },
        {
          name: "unit",
          type: "string",
          default: '"ms"',
          description:
            "The unit after each number, which is rounded. `formatValue` takes its place.",
        },
        {
          name: "formatValue",
          type: "(value: number) => string",
          description:
            "Writes every time: in the rows, in the total and in the bars' names.",
        },
        {
          name: "emptyLabel",
          type: "ReactNode",
          default: '"No timings yet"',
          description:
            "Shown when there are no lanes, and in a lane with no marks and no `emptyLabel` of its own.",
        },
        {
          name: "getBarLabel",
          type: "(mark, { start, duration }) => string",
          default: '"Starts at 0 ms, lasts 42 ms"',
          description:
            "What screen readers hear for each bar. `start` and `duration` arrive already formatted. Set it when the page is in another language.",
        },
      ],
    },
    {
      component: "TimingLane",
      description: "A type, not a component: one group of steps on one clock.",
      attributes: false,
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description: "Identifies the lane.",
        },
        {
          name: "label",
          type: "string",
          required: true,
          description: "The name above the bars, also the grid's name.",
        },
        {
          name: "marks",
          type: "TimingMark[]",
          required: true,
          description:
            "The end of each step, in any order: the lane sorts them by time.",
        },
        {
          name: "description",
          type: "ReactNode",
          description:
            "A line under the name, such as the moment that the lane counts from.",
        },
        {
          name: "emptyLabel",
          type: "ReactNode",
          description: "Shown while the lane has no marks.",
        },
      ],
    },
    {
      component: "TimingMark",
      description: "A type, not a component: the moment a step ended.",
      attributes: false,
      props: [
        {
          name: "id",
          type: "string",
          required: true,
          description:
            "Identifies the mark, and must be unique inside its lane: the step's row and bar are found by it.",
        },
        {
          name: "label",
          type: "string",
          required: true,
          description:
            "The name of the step. What doesn't fit is cut, and the row's `title` has it in full.",
        },
        {
          name: "at",
          type: "number",
          required: true,
          description:
            "When the step ended, counted from the lane's zero. Every lane needs the same unit.",
        },
        {
          name: "tone",
          type: "TimingTone",
          default: '"info"',
          description:
            "The color of the bar. The default is `info`, because a gray bar barely shows on its gray track.",
          values: [
            {
              name: "neutral",
              description: "A step that waits, such as a queue.",
            },
            { name: "info", description: "A normal step." },
            {
              name: "success",
              description: "A milestone, such as the first text received.",
            },
            { name: "warning", description: "A retry or a slow step." },
            { name: "danger", description: "The step that failed." },
          ],
        },
      ],
    },
  ],
  accessibility: [
    "Each lane is a `treegrid` named by its label and described by its `description`. The step's name is the row's header, so a screen reader repeats it for each cell.",
    'Each bar is a cell with its times in words, such as "Starts at 42 ms, lasts 222 ms". The number on the right is when the step ended.',
    "A lane has one tab stop. Up and Down move between the steps, Right goes into a step's cells, Left goes back, Home and End go to the first and last steps, and typing goes to a step by its name.",
    "The order and the numbers carry the information, and the tone only adds to it.",
  ],
}
