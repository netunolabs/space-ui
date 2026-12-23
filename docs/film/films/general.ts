import type { Film, Target } from "../script"

const WINDOW: Target = { find: "#world" }
const FORMAT = '[data-slot="segmented-control-item"]'
const FORM = "form, .overflow-y-auto"

export const general: Film = {
  duration: 19.6,
  painting: "calm-sea",
  shots: [
    {
      at: 0,
      move: 0,
      look: { find: '[data-slot="textarea"]', at: [0.34, -1.1] },
      zoom: [2.5, 2.7],
    },
    {
      at: 3.7,
      move: 1.2,
      look: { find: '[data-slot="textarea"]', at: [0.5, 0.7] },
      zoom: [2.25, 2.4],
    },
    { at: 7.4, move: 1.2, look: WINDOW, zoom: [1.42, 1.45] },
    {
      at: 9.1,
      move: 1.1,
      look: { find: '[data-slot="date-picker-trigger"]', at: [-5, -3] },
      zoom: [2, 2.15],
    },
    { at: 12.9, move: 1.2, look: WINDOW, zoom: [1.36, 1.4] },
    {
      at: 14.6,
      move: 1.1,
      look: { find: "#window", at: [0.5, 0.5] },
      zoom: [2.1, 2.2],
    },
    { at: 16.5, move: 1.2, look: WINDOW, zoom: [1.334, 1.36] },
  ],
  glides: [
    { at: 0, move: 0, to: { find: "#window", at: [0.7, 0.62] } },
    { at: 0.4, move: 1, to: { find: "[role=option]", text: "Facebook" } },
    { at: 2, move: 0.8, to: { find: FORMAT, text: "Reel" } },
    {
      at: 3.7,
      move: 1,
      to: { find: '[data-slot="textarea"]', at: [0.6, 0.72] },
    },
    {
      at: 5.4,
      move: 0.9,
      to: { find: '[data-slot="textarea"]', at: [0.8, 1.7] },
    },
    { at: 7.7, move: 1, to: { find: "#window", at: [0.6, 0.6] } },
    { at: 9.1, move: 1, to: { find: '[data-slot="date-picker-trigger"]' } },
    {
      at: 10.9,
      move: 0.8,
      to: { find: "table button, [role=gridcell]", text: "22" },
    },
    {
      at: 13,
      move: 1,
      to: { find: '[data-slot="alert-dialog-trigger"]' },
    },
    {
      at: 14.8,
      move: 0.9,
      to: {
        find: '[data-slot="alert-dialog-footer"] button',
        text: "Schedule",
      },
    },
    { at: 16.8, move: 1.2, to: { find: "#window", at: [0.72, 0.6] } },
  ],
  acts: [
    { at: 1.5, do: "click" },
    { at: 2.95, do: "click" },
    { at: 4.8, do: "click" },
    { at: 5.1, do: "type", text: " Only 40 kits left." },
    { at: 10.25, do: "click" },
    { at: 11.9, do: "click" },
    { at: 14.15, do: "click" },
    { at: 15.85, do: "click" },
  ],
  scrolls: [{ at: 7.7, move: 1.2, find: FORM, by: 200 }],
}
