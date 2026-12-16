/* The script: where the camera looks, where the cursor goes and what it does. Times are in seconds. */

export type Target = { find: string; text?: string; at?: [number, number] }

export type Shot = {
  at: number
  move: number
  look: Target
  /** Video pixels per interface pixel, at the start and the end of the shot. */
  zoom: [number, number]
}

export type Glide = { at: number; move: number; to: Target }

export type Act = { at: number } & (
  | { do: "click" }
  | { do: "type"; text: string }
)

export const DURATION = 31.4

const WINDOW: Target = { find: "#world" }
const COMPOSER: Target = { find: "form", at: [0.5, -0.5] }
const SEND: Target = { find: '[data-slot="send-button"]' }
const REQUEST = '[data-request="action-approval"]'
const CALENDAR = '[data-slot="content-calendar"]'

export const shots: Shot[] = [
  {
    at: 0,
    move: 0,
    look: { find: '[data-slot="empty-conversation"]', at: [0.5, 0.56] },
    zoom: [1.95, 2.35],
  },
  { at: 4.35, move: 1.2, look: WINDOW, zoom: [1.334, 1.36] },
  {
    at: 6.2,
    move: 1.2,
    look: { find: '[data-slot="work-row-title"]', at: [0.6, -1.1] },
    zoom: [4.3, 4.6],
  },
  {
    at: 8.4,
    move: 1.4,
    look: { find: '[role="log"]', at: [0.5, 0.5] },
    zoom: [1.9, 2.05],
  },
  {
    at: 12.5,
    move: 1.3,
    look: { find: '[aria-label^="Image 2 of 4"]', at: [0, 0.62] },
    zoom: [2.7, 2.9],
  },
  {
    at: 15.7,
    move: 1.2,
    look: { find: REQUEST, at: [0.5, 0.45] },
    zoom: [2.35, 2.55],
  },
  {
    at: 18.1,
    move: 1.2,
    look: { find: '[data-slot="action-receipt"]', at: [0.35, 0.5] },
    zoom: [3.3, 3.5],
  },
  { at: 19.9, move: 1.2, look: COMPOSER, zoom: [2.3, 2.45] },
  { at: 22.4, move: 1.3, look: WINDOW, zoom: [1.334, 1.36] },
  {
    at: 25.9,
    move: 1.3,
    look: { find: CALENDAR, at: [0.72, 0.4] },
    zoom: [2.9, 3],
  },
  {
    at: 27.55,
    move: 1.4,
    look: { find: CALENDAR, at: [0.4, 0.42] },
    zoom: [3.7, 3.9],
  },
  { at: 29.8, move: 1.3, look: WINDOW, zoom: [1.334, 1.34] },
]

export const glides: Glide[] = [
  { at: 0, move: 0, to: { find: "#world", at: [0.86, 1.05] } },
  { at: 0.5, move: 1.1, to: { find: "form textarea", at: [0.3, 0.45] } },
  { at: 2.2, move: 0.9, to: { find: "form", at: [0.72, 1.12] } },
  { at: 3.9, move: 0.65, to: SEND },
  { at: 5, move: 1.2, to: { find: "#world", at: [0.93, 0.9] } },
  {
    at: 12.5,
    move: 1.1,
    to: { find: 'button[aria-label="Select image 1"]' },
  },
  {
    at: 13.9,
    move: 0.55,
    to: { find: 'button[aria-label="Select image 2"]' },
  },
  {
    at: 14.8,
    move: 0.6,
    to: { find: "button", text: "Use 2 in the carousel" },
  },
  { at: 16.3, move: 1, to: { find: "button", text: "Schedule post" } },
  { at: 18, move: 1, to: { find: "#window", at: [0.86, 0.62] } },
  { at: 20.1, move: 0.8, to: { find: "form textarea", at: [0.2, 0.5] } },
  { at: 21.2, move: 0.5, to: { find: "form", at: [0.6, 1] } },
  { at: 21.9, move: 0.5, to: SEND },
  { at: 22.8, move: 1.2, to: { find: "#world", at: [0.93, 0.86] } },
  { at: 26, move: 1.2, to: { find: "button", text: "Approve all" } },
  { at: 28, move: 1.4, to: { find: "#window", at: [0.84, 0.82] } },
]

export const acts: Act[] = [
  { at: 1.7, do: "click" },
  { at: 1.95, do: "type", text: "Create the New Year's Eve post on the deck" },
  { at: 4.65, do: "click" },
  { at: 13.65, do: "click" },
  { at: 14.5, do: "click" },
  { at: 15.45, do: "click" },
  { at: 17.4, do: "click" },
  { at: 20.95, do: "click" },
  { at: 21.1, do: "type", text: "And the week's calendar" },
  { at: 22.45, do: "click" },
  { at: 27.35, do: "click" },
]
