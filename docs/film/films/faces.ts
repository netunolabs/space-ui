import type { Film, Target } from "../script"

const WINDOW: Target = { find: "#world" }
const AGENTS = '[aria-label="Agents"]'
const STATE = '[data-slot="segmented-control-item"]'
const PREVIEW: Target = { find: STATE, text: "Working", at: [0.6, 0.9] }
const option = (label: string) =>
  `[data-slot="face-option"][aria-label="${label}"]`

export const faces: Film = {
  duration: 19.8,
  painting: "pink-terraces",
  shots: [
    {
      at: 0,
      move: 0,
      look: { find: AGENTS, at: [1.25, 0.42] },
      zoom: [2.3, 2.5],
    },
    { at: 3, move: 1.3, look: PREVIEW, zoom: [2.6, 2.8] },
    { at: 8.4, move: 1.3, look: WINDOW, zoom: [1.36, 1.4] },
    {
      at: 11.4,
      move: 1.2,
      look: { find: option("Suggestion 4"), at: [1, 0.3] },
      zoom: [2.05, 2.2],
    },
    { at: 15.5, move: 1.3, look: WINDOW, zoom: [1.334, 1.36] },
  ],
  glides: [
    { at: 0, move: 0, to: { find: "#window", at: [0.5, 0.7] } },
    { at: 0.9, move: 1.1, to: { find: `${AGENTS} button`, text: "Reports" } },
    { at: 3.2, move: 1.1, to: { find: STATE, text: "Thinking" } },
    { at: 5.2, move: 0.7, to: { find: STATE, text: "Waiting for you" } },
    { at: 6.8, move: 0.6, to: { find: STATE, text: "Done" } },
    { at: 8.7, move: 1.1, to: { find: option("Pattern: Visors") } },
    { at: 11.4, move: 1, to: { find: "button", text: "Shuffle" } },
    { at: 13.8, move: 0.9, to: { find: option("Suggestion 3") } },
    { at: 15.9, move: 1.1, to: { find: "button", text: "Save face" } },
    { at: 17.9, move: 1.1, to: { find: "#window", at: [0.66, 0.66] } },
  ],
  acts: [
    { at: 2.15, do: "click" },
    { at: 4.4, do: "click" },
    { at: 6, do: "click" },
    { at: 7.5, do: "click" },
    { at: 9.95, do: "click" },
    { at: 12.5, do: "click" },
    { at: 13.2, do: "click" },
    { at: 14.8, do: "click" },
    { at: 17.1, do: "click" },
  ],
}
