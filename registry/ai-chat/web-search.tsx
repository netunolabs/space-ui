"use client"

import { IconSearch, IconWorld } from "@tabler/icons-react"
import type * as React from "react"

import type { DateInput } from "./chat-format"
import { useStatusWord, verbFor, WorkRow } from "./work-row"
import { type WorkRootAttrs, workTitle } from "./work-row.helpers"

type WebSearchStatus = "running" | "done" | "error" | "stopped"

type WebSearchBase = Omit<WorkRootAttrs, "children"> & {
  status?: WebSearchStatus
  duration?: number
  startedAt?: DateInput
  now?: DateInput
}

type SearchQuery = {
  /** The searched term, shown in quotes. */
  query: string
  url?: never
}

type OpenedPage = {
  /** The opened page: the domain becomes a link and the path sits beside it. */
  url: string
  query?: never
}

type WebSearchProps = WebSearchBase & (SearchQuery | OpenedPage)

const SEARCH = {
  running: "Searching",
  done: "Searched",
  failed: "Search",
}
const OPEN = { running: "Opening", done: "Opened", failed: "Open" }

/* Plain text inside the object: the term and the path use the verb's ink, with no weight. */
const plain = "font-normal text-(--wr-verb)"

function split(url: string) {
  try {
    const { protocol, hostname, pathname, search } = new URL(url)
    if (protocol !== "http:" && protocol !== "https:") return undefined
    const path = `${pathname}${search}`
    return {
      host: hostname.replace(/^www\./, ""),
      path: path === "/" ? "" : path,
    }
  } catch {
    return undefined
  }
}

/* Only a web page becomes a link: a `javascript:` or broken address from the agent stays as text. */
function PageLink({ url }: { url: string }) {
  const page = split(url)
  if (!page) return <span className={plain}>{url}</span>
  const { host, path } = page
  return (
    <>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-xs text-inherit no-underline outline-ring hover:underline hover:underline-offset-3 focus-visible:outline-2"
      >
        {host}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      {path && <span className={plain}>{path}</span>}
    </>
  )
}

/* A search or an opened page in a static row; several in a row become a steps summary. */
function WebSearch({ status = "done", url, query, ...props }: WebSearchProps) {
  const word = useStatusWord(status)
  const verb = url === undefined ? SEARCH : OPEN
  const object: React.ReactNode =
    url === undefined ? (
      <span className={plain}>“{query}”</span>
    ) : (
      <PageLink url={url} />
    )
  const subject = url ?? `“${query}”`
  return (
    <WorkRow
      icon={url === undefined ? IconSearch : IconWorld}
      verb={verb}
      object={object}
      status={status}
      title={workTitle([verbFor(verb, status), subject], word)}
      {...props}
    />
  )
}

export type { WebSearchProps, WebSearchStatus }
export { WebSearch }
