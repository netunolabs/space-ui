import type { Film } from "../script"
import { chat } from "./ai-chat"
import { app } from "./app"
import { faces } from "./faces"
import { general } from "./general"

export type FilmName = "general" | "app" | "ai-chat" | "faces"

export const films: Record<FilmName, Film> = {
  general,
  app,
  "ai-chat": chat,
  faces,
}

/* The stage and the product read the film from the address: `?film=app`. */
export function filmName(): FilmName {
  const asked = new URLSearchParams(window.location.search).get("film") ?? ""
  if (Object.hasOwn(films, asked)) return asked as FilmName
  throw new Error(`No film "${asked}": use ${Object.keys(films).join(", ")}.`)
}
