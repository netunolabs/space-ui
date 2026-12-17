import { IconExternalLink } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { CopyButton } from "./copy-button"

const SOURCE = "/llms.txt"

/* llms.txt links are relative to the site; a pasted prompt leaves the site, so they become absolute. */
const absolute = (text: string, origin: string) =>
  text.replaceAll("](/", `](${origin}/`)

/* The prompt stops before the component list, which stays in llms.txt for the agent to read. */
function promptFor(text: string, origin: string) {
  const guide = text.split("\n## Components")[0].trim()
  return [
    "Help me build my app with SPACE UI.",
    "",
    absolute(guide, origin),
    "",
    "## Components",
    "",
    `Read ${origin}${SOURCE} for every component, with its page and its install name.`,
  ].join("\n")
}

type PromptState =
  | { status: "loading" }
  | { status: "ready"; prompt: string }
  | { status: "failed" }

function usePrompt(): PromptState {
  const [state, setState] = useState<PromptState>({ status: "loading" })
  useEffect(() => {
    const controller = new AbortController()
    fetch(SOURCE, { signal: controller.signal })
      .then((response) =>
        response.ok
          ? response.text()
          : Promise.reject(new Error(String(response.status))),
      )
      .then((text) =>
        setState({
          status: "ready",
          prompt: promptFor(text, window.location.origin),
        }),
      )
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: "failed" })
      })
    return () => controller.abort()
  }, [])
  return state
}

const placeholders = {
  loading: "Loading the prompt…",
  failed: "The prompt didn't load. Open llms.txt above and copy it from there.",
}

export function AgentPrompt() {
  const state = usePrompt()
  const prompt = state.status === "ready" ? state.prompt : undefined
  return (
    <section
      aria-label="Prompt for AI agents"
      className="mx-auto max-w-[56rem]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-4">
        <a
          href={SOURCE}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md font-mono text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          llms.txt
          <IconExternalLink aria-hidden="true" className="size-3.5" />
        </a>
        {prompt && <CopyButton text={prompt} label="Copy prompt" showLabel />}
      </div>
      <p className="mt-6 text-[15px] leading-relaxed text-muted-foreground">
        Copy the prompt and paste it into your AI agent. It tells the agent how
        to set up SPACE UI and which components exist.
      </p>
      <pre
        aria-busy={state.status === "loading"}
        className="mt-6 font-mono text-[13px] leading-[1.8] wrap-anywhere whitespace-pre-wrap text-foreground/90"
      >
        {state.status === "ready" ? state.prompt : placeholders[state.status]}
      </pre>
    </section>
  )
}
