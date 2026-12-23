import type { Film, Target } from "../script"

const WINDOW: Target = { find: "#world" }
const SEND: Target = { find: '[data-slot="send-button"]' }

export const chat: Film = {
  duration: 20,
  painting: "twilight",
  shots: [
    {
      at: 0,
      move: 0,
      look: { find: '[data-slot="empty-conversation"]', at: [0.32, 0.56] },
      zoom: [1.9, 2],
    },
    { at: 3.85, move: 1.2, look: WINDOW, zoom: [1.36, 1.4] },
    {
      at: 5.4,
      move: 1.2,
      look: { find: '[data-slot="work-row-title"]', at: [0.9, 0.5] },
      zoom: [2.5, 2.7],
    },
    {
      at: 7.6,
      move: 1.3,
      look: { find: '[role="log"]', at: [0.5, 0.5] },
      zoom: [1.8, 1.95],
    },
    {
      at: 11.4,
      move: 1.2,
      look: { find: '[aria-label^="Image 2 of 4"]', at: [0.4, 0.6] },
      zoom: [2.3, 2.45],
    },
    {
      at: 14.7,
      move: 1.2,
      look: { find: '[data-request="action-approval"]', at: [0.5, 0.45] },
      zoom: [2.1, 2.25],
    },
    { at: 16.9, move: 1.2, look: WINDOW, zoom: [1.334, 1.36] },
  ],
  glides: [
    { at: 0, move: 0, to: { find: "#window", at: [0.62, 0.8] } },
    { at: 0.2, move: 0.7, to: { find: "form textarea", at: [0.3, 0.45] } },
    { at: 1.4, move: 0.8, to: { find: "form", at: [0.6, 1.1] } },
    { at: 2.95, move: 0.65, to: SEND },
    { at: 4.1, move: 1.2, to: { find: "#window", at: [0.86, 0.7] } },
    {
      at: 11.5,
      move: 1.1,
      to: { find: 'button[aria-label="Select image 1"]' },
    },
    {
      at: 12.9,
      move: 0.55,
      to: { find: 'button[aria-label="Select image 2"]' },
    },
    {
      at: 13.8,
      move: 0.6,
      to: { find: "button", text: "Use 2 in the carousel" },
    },
    { at: 15.3, move: 1, to: { find: "button", text: "Schedule post" } },
    { at: 17.1, move: 1.2, to: { find: "#window", at: [0.72, 0.6] } },
  ],
  acts: [
    { at: 1, do: "click" },
    {
      at: 1.2,
      do: "type",
      text: "Create the New Year's Eve post on the deck",
    },
    { at: 3.7, do: "click" },
    { at: 12.65, do: "click" },
    { at: 13.5, do: "click" },
    { at: 14.45, do: "click" },
    { at: 16.4, do: "click" },
  ],
}
