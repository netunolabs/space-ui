import type { Film, Target } from "../script"

const WINDOW: Target = { find: "#world" }
const ITEM = '[data-slot="sidebar-item"]'
const COMPOSER: Target = { find: "form textarea", at: [0.3, 0.4] }
const ACCOUNT = '[data-slot="menu-trigger"]'

export const app: Film = {
  duration: 22.1,
  painting: "white-terraces",
  shots: [
    {
      at: 0,
      move: 0,
      look: { find: ITEM, text: "Customer feedback", at: [0.75, 0.5] },
      zoom: [2.5, 2.7],
    },
    { at: 2.6, move: 1.2, look: WINDOW, zoom: [1.36, 1.4] },
    {
      at: 4.9,
      move: 1.1,
      look: { find: "#window", at: [0.5, 0.34] },
      zoom: [2, 2.15],
    },
    { at: 7.9, move: 1.2, look: WINDOW, zoom: [1.36, 1.4] },
    {
      at: 9.3,
      move: 1.2,
      look: { find: "form", at: [0.5, -0.4] },
      zoom: [2.1, 2.25],
    },
    {
      at: 13.1,
      move: 1.2,
      look: { find: "#window", at: [0.6, 0.3] },
      zoom: [2, 2.15],
    },
    {
      at: 16,
      move: 1.3,
      look: { find: ACCOUNT, at: [4.4, -3.2] },
      zoom: [2.3, 2.4],
    },
    { at: 19.4, move: 1.3, look: WINDOW, zoom: [1.334, 1.36] },
  ],
  glides: [
    { at: 0, move: 0, to: { find: "#window", at: [0.42, 0.72] } },
    { at: 0.5, move: 1.1, to: { find: ITEM, text: "Customer feedback" } },
    {
      at: 3,
      move: 1.1,
      to: { find: '[data-slot="sidebar-action"]', text: "Search" },
    },
    { at: 6, move: 0.9, to: { find: "[role=option]", text: "Research agent" } },
    { at: 8.6, move: 1.2, to: COMPOSER },
    { at: 10.7, move: 0.8, to: { find: "form", at: [0.6, 1.1] } },
    {
      at: 12,
      move: 0.6,
      to: { find: '[data-slot="tooltip-trigger"][aria-label="Send"]' },
    },
    { at: 16.1, move: 1.2, to: { find: ACCOUNT } },
    {
      at: 17.9,
      move: 0.8,
      to: { find: "[role=menuitemradio]", text: "Acme Studio" },
    },
    { at: 19.8, move: 1.2, to: { find: "#window", at: [0.62, 0.66] } },
  ],
  acts: [
    { at: 1.7, do: "click" },
    { at: 4.2, do: "click" },
    { at: 5.2, do: "type", text: "research" },
    { at: 7.1, do: "click" },
    { at: 9.9, do: "click" },
    { at: 10.2, do: "type", text: "Send me the summary on Friday" },
    { at: 12.7, do: "click" },
    { at: 17.4, do: "click" },
    { at: 18.9, do: "click" },
  ],
}
