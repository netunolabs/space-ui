"use client"

import { IconSearch, IconWorld } from "@tabler/icons-react"
import type * as React from "react"

import type { DateInput } from "./chat-format"
import { STATUS_WORDS, verbFor, WorkRow } from "./work-row"
import { type WorkRootAttrs, workTitle } from "./work-row.helpers"

type WebSearchStatus = "running" | "done" | "error" | "stopped"

type WebSearchBase = Omit<WorkRootAttrs, "children"> & {
  status?: WebSearchStatus
  duration?: number
  startedAt?: DateInput
  now?: DateInput
}

type SearchQuery = {
  /** O termo pesquisado, mostrado entre aspas. */
  query: string
  url?: never
}

type OpenedPage = {
  /** A página aberta: o domínio vira link e o caminho fica ao lado. */
  url: string
  query?: never
}

type WebSearchProps = WebSearchBase & (SearchQuery | OpenedPage)

const SEARCH = {
  running: "Pesquisando",
  done: "Pesquisou",
  failed: "Pesquisar",
}
const OPEN = { running: "Abrindo", done: "Abriu", failed: "Abrir" }

/* O texto comum dentro do objeto: o termo e o caminho ficam na tinta do verbo, sem peso. */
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

/* Só uma página da web vira link: o `javascript:` ou o endereço quebrado que vem do agente fica como texto. */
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
        <span className="sr-only"> (abre numa aba nova)</span>
      </a>
      {path && <span className={plain}>{path}</span>}
    </>
  )
}

/* Uma pesquisa ou uma página aberta numa linha estática; várias seguidas viram um resumo de etapas. */
function WebSearch({ status = "done", url, query, ...props }: WebSearchProps) {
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
      title={workTitle([verbFor(verb, status), subject], STATUS_WORDS[status])}
      {...props}
    />
  )
}

export type { WebSearchProps, WebSearchStatus }
export { WebSearch }
