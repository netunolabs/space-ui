/* A script: where the camera looks, where the cursor goes and what it does. Times are in seconds. */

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

/** Scrolls the box `find` by `by` px. */
export type Scroll = { at: number; move: number; find: string; by: number }

export type Film = {
  duration: number
  /** The id of the painting behind the window. */
  painting: string
  shots: Shot[]
  glides: Glide[]
  acts: Act[]
  scrolls?: Scroll[]
}
