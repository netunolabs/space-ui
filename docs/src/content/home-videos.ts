import type { Kit } from "./types"

/* The films of `just film`, one per module: `public/home/<kit>.mp4` and its poster. */
export const videoOf = (kit: Kit) => `/home/${kit}.mp4`
export const posterOf = (kit: Kit) => `/home/${kit}.jpg`

export const videoAlt: Record<Kit, string> = {
  general:
    "A person picks the networks and the format of a post, finishes the caption, chooses another date and schedules it",
  app: "A person opens a conversation, searches for another one, writes to an agent, gets its answer and switches workspace",
  "ai-chat":
    "A person asks an agent for a post, picks two of the generated photos, approves the schedule and then approves a whole week of posts",
  faces:
    "A person picks an agent, sees its face think, wait and finish, changes the pattern, shuffles the suggestions and saves the new face",
}
