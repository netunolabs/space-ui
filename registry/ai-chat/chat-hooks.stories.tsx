import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import {
  scrollParent,
  useChange,
  useControllableState,
  useHydrated,
  useOverflow,
  useRetryFocus,
  useSyncedState,
} from "./chat-hooks"

const meta = {
  title: "AI Chat/Base/Hooks",
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const surface =
  "grid w-[min(420px,calc(100vw-2rem))] gap-3 rounded-xl p-3 text-sm ring-1 ring-border"

const SHORT = "Holiday Kit: 48.2K reach"
const LONG =
  "Holiday Kit: 48.2K reach, CPA of $12.40 and $1,234.56 spent across 3 Meta Ads campaigns"

/* The text changes in the same node: neither the box nor a child changes size, and only the MutationObserver notices. */
export const OverflowTextSwap: Story = {
  name: "useOverflow with text swapped in place",
  render: function Render() {
    const [long, setLong] = React.useState(false)
    const [box, setBox] = React.useState<HTMLParagraphElement | null>(null)
    const overflows = useOverflow(box)
    return (
      <div className={surface}>
        <p
          ref={setBox}
          data-testid="line"
          data-overflow={overflows || undefined}
          className="w-56 truncate text-foreground"
        >
          {long ? LONG : SHORT}
        </p>
        <output aria-label="Measurement" className="text-muted-foreground">
          {overflows ? "Cut off" : "Fits"}
        </output>
        <Button
          variant="raised"
          size="compact"
          className="justify-self-start"
          onClick={() => setLong((value) => !value)}
        >
          Change the text
        </Button>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const line = canvas.getByTestId("line")
    const status = canvas.getByRole("status", { name: "Measurement" })
    const swap = canvas.getByRole("button", { name: "Change the text" })
    const node = line.firstChild
    await expect(status).toHaveTextContent("Fits")
    await userEvent.click(swap)
    await expect(line.firstChild).toBe(node)
    await waitFor(() => expect(status).toHaveTextContent("Cut off"))
    await expect(line).toHaveAttribute("data-overflow")
    await userEvent.click(swap)
    await waitFor(() => expect(status).toHaveTextContent("Fits"))
    swap.blur()
  },
}

const STEPS = ["draft", "scheduled", "published"] as const

/* Runs after the render in which the value changed, with the previous value; mounting and a render without a change stay silent. */
export const Change: Story = {
  name: "useChange",
  render: function Render() {
    const [step, setStep] = React.useState(0)
    const [, setRenders] = React.useState(0)
    const [log, setLog] = React.useState<string[]>([])
    useChange(STEPS[step], (next, previous) =>
      setLog((lines) => [...lines, `${previous} → ${next}`]),
    )
    return (
      <div className={surface}>
        <p className="text-foreground">Holiday Kit post: {STEPS[step]}</p>
        <div className="flex gap-2">
          <Button
            variant="raised"
            size="compact"
            onClick={() => setStep((value) => Math.min(value + 1, 2))}
          >
            Advance
          </Button>
          <Button
            variant="quiet"
            size="compact"
            onClick={() => setRenders((count) => count + 1)}
          >
            Render again
          </Button>
        </div>
        <ul aria-label="Changes" className="grid gap-1 text-muted-foreground">
          {log.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list", { name: "Changes" })
    await expect(list.children).toHaveLength(0)
    await userEvent.click(canvas.getByRole("button", { name: "Advance" }))
    await expect(list).toHaveTextContent("draft → scheduled")
    await userEvent.click(canvas.getByRole("button", { name: "Render again" }))
    await expect(list.children).toHaveLength(1)
    await userEvent.click(canvas.getByRole("button", { name: "Advance" }))
    await expect(list.children).toHaveLength(2)
    await expect(list.children[1]).toHaveTextContent("scheduled → published")
  },
}

type Attempt = "failed" | "loading" | "ready"

/* The button disappears on click and focus would fall to the body: it goes to the preview while loading and back if it fails again. */
export const RetryFocus: Story = {
  name: "useRetryFocus",
  render: function Render() {
    const [state, setState] = React.useState<Attempt>("failed")
    const attempts = React.useRef(0)
    const section = React.useRef<HTMLElement>(null)
    const retry = React.useRef<HTMLButtonElement>(null)
    const arm = useRetryFocus(state, {
      container: section,
      target: (next) => (next === "failed" ? retry.current : section.current),
      settled: (next) => next !== "loading",
    })
    const tryAgain = () => {
      arm()
      attempts.current += 1
      setState("loading")
      const result = attempts.current === 1 ? "failed" : "ready"
      window.setTimeout(() => setState(result), 300)
    }
    return (
      <section
        ref={section}
        tabIndex={-1}
        aria-label="Preview of december-report.pdf"
        data-state={state}
        className={`${surface} outline-none focus-visible:ring-2 focus-visible:ring-ring`}
      >
        {state === "failed" && (
          <>
            <p className="text-status-danger-text">Couldn't open it.</p>
            <Button
              ref={retry}
              variant="raised"
              size="compact"
              className="justify-self-start"
              onClick={tryAgain}
            >
              Try again
            </Button>
          </>
        )}
        {state === "loading" && (
          <p className="text-muted-foreground">Opening the file</p>
        )}
        {state === "ready" && (
          <p className="text-foreground">December report, 12 pages.</p>
        )}
      </section>
    )
  },
  play: async ({ canvas }) => {
    const section = canvas.getByRole("region", {
      name: "Preview of december-report.pdf",
    })
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }))
    await waitFor(() => expect(section).toHaveFocus())
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Try again" })).toHaveFocus(),
    )
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }))
    await waitFor(() => expect(section).toHaveAttribute("data-state", "ready"))
    await expect(section).toHaveFocus()
    section.blur()
  },
}

/* The ancestor that scrolls vertically, skipping those that only clip (overflow-hidden); outside a scrolling box, it is the page. */
export const ScrollParent: Story = {
  name: "scrollParent",
  render: function Render() {
    const inner = React.useRef<HTMLSpanElement>(null)
    const loose = React.useRef<HTMLSpanElement>(null)
    const [found, setFound] = React.useState({ inner: "", loose: "" })
    React.useLayoutEffect(() => {
      const name = (node: Element | null) =>
        scrollParent(node)?.dataset.name ?? "the page"
      setFound({ inner: name(inner.current), loose: name(loose.current) })
    }, [])
    return (
      <div className={surface}>
        <section
          // biome-ignore lint/a11y/noNoninteractiveTabindex: the scroll box needs the focus to scroll by keyboard.
          tabIndex={0}
          aria-label="Conversation with scrolling"
          data-name="the conversation"
          className="h-24 overflow-y-auto rounded-lg p-2 ring-1 ring-border ring-inset"
        >
          <div className="overflow-hidden">
            <p className="h-40 text-muted-foreground">
              <span ref={inner}>New messages divider</span>
            </p>
          </div>
        </section>
        <span ref={loose} className="text-muted-foreground">
          Footer outside the conversation
        </span>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 text-muted-foreground">
          <dt>Divider</dt>
          <dd data-testid="inner">{found.inner}</dd>
          <dt>Footer</dt>
          <dd data-testid="loose">{found.loose}</dd>
        </dl>
      </div>
    )
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("inner")).toHaveTextContent(
      "the conversation",
    )
    await expect(canvas.getByTestId("loose")).toHaveTextContent("the page")
    await expect(scrollParent(null)).toBeNull()
  },
}

type Post = { id: string; caption: string; date: string }

const START: Post[] = [
  { id: "kit", caption: "Holiday Kit", date: "Thu, Dec 10" },
  { id: "serum", caption: "Serum C", date: "Fri, Dec 11" },
]

const NO_REMOVALS: string[] = []

/* With `key`, the local copy only returns to the prop when the key changes: new captions keep removals, a new day undoes them. */
function PlannedPosts({ posts }: { posts: Post[] }) {
  const signature = posts.map((post) => `${post.id} ${post.date}`).join("|")
  const [removed, setRemoved] = useSyncedState(NO_REMOVALS, {
    key: signature,
  })
  const shown = posts.filter((post) => !removed.includes(post.id))
  return (
    <ul aria-label="Planned posts" className="grid gap-1">
      {shown.map((post) => (
        <li key={post.id} className="flex items-center gap-2 text-foreground">
          {post.caption} · {post.date}
          <Button
            variant="quiet"
            size="compact"
            className="ml-auto"
            onClick={() => setRemoved((ids) => [...ids, post.id])}
          >
            Remove {post.caption}
          </Button>
        </li>
      ))}
    </ul>
  )
}

export const SyncedStateKey: Story = {
  name: "useSyncedState with a key",
  render: function Render() {
    const [posts, setPosts] = React.useState(START)
    return (
      <div className={surface}>
        <PlannedPosts posts={posts} />
        <div className="flex flex-wrap gap-2">
          <Button
            variant="raised"
            size="compact"
            onClick={() =>
              setPosts((list) =>
                list.map((post) => ({ ...post, caption: `${post.caption}!` })),
              )
            }
          >
            Change the captions
          </Button>
          <Button
            variant="raised"
            size="compact"
            onClick={() =>
              setPosts((list) =>
                list.map((post) =>
                  post.id === "serum" ? { ...post, date: "Sat, Dec 12" } : post,
                ),
              )
            }
          >
            Change the Serum's day
          </Button>
        </div>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list", { name: "Planned posts" })
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove Holiday Kit" }),
    )
    await expect(list.children).toHaveLength(1)
    await userEvent.click(
      canvas.getByRole("button", { name: "Change the captions" }),
    )
    await expect(list.children).toHaveLength(1)
    await expect(list).toHaveTextContent("Serum C!")
    await userEvent.click(
      canvas.getByRole("button", { name: "Change the Serum's day" }),
    )
    await expect(list.children).toHaveLength(2)
    await expect(list).toHaveTextContent("Holiday Kit!")
    await expect(list).toHaveTextContent("Sat, Dec 12")
  },
}

type CreativesProps = { value?: number; onChange?: (next: number) => void }

/* The "+2" is two function updates in the same click, like two taps that arrive together. */
function Creatives({ value, onChange }: CreativesProps) {
  const [count, setCount] = useControllableState({
    value,
    defaultValue: 1,
    onChange,
  })
  const addTwo = () => {
    setCount((was) => was + 1)
    setCount((was) => was + 1)
  }
  return (
    <div className={surface}>
      <p className="text-foreground">
        Creatives per ad set:{" "}
        <output aria-label="Creatives" className="tabular-nums">
          {count}
        </output>
      </p>
      <Button
        variant="raised"
        size="compact"
        className="justify-self-start"
        onClick={addTwo}
      >
        Add 2 creatives
      </Button>
    </div>
  )
}

/* When controlled, the second update in the same tick reads the value the first one requested, and the app gets 2 and then 3. */
export const ControllableSameTick: Story = {
  name: "useControllableState, controlled, two changes in the same tick",
  render: function Render() {
    const [count, setCount] = React.useState(1)
    return <Creatives value={count} onChange={setCount} />
  },
  play: async ({ canvas }) => {
    const output = canvas.getByRole("status", { name: "Creatives" })
    await userEvent.click(
      canvas.getByRole("button", { name: "Add 2 creatives" }),
    )
    await expect(output).toHaveTextContent("3")
    await userEvent.click(
      canvas.getByRole("button", { name: "Add 2 creatives" }),
    )
    await expect(output).toHaveTextContent("5")
  },
}

const refused = fn()

/* The app refuses and doesn't even render again: on the next click, the count starts from the value it shows, not the refused one. */
export const ControllableRefused: Story = {
  name: "useControllableState with the value refused by the app",
  render: () => <Creatives value={1} onChange={refused} />,
  play: async ({ canvas }) => {
    refused.mockClear()
    const output = canvas.getByRole("status", { name: "Creatives" })
    const add = canvas.getByRole("button", { name: "Add 2 creatives" })
    await userEvent.click(add)
    await expect(refused.mock.calls).toEqual([[2], [3]])
    await userEvent.click(add)
    await expect(refused.mock.calls).toEqual([[2], [3], [2], [3]])
    await expect(output).toHaveTextContent("1")
  },
}

function Where({ testId }: { testId?: string }) {
  return <span data-testid={testId}>{useHydrated() ? "client" : "server"}</span>
}

/* `false` in the server HTML and in the hydration render, with no mismatch; after mounting, and in a client-only render, `true`. */
export const Hydrated: Story = {
  name: "useHydrated",
  render: () => (
    <div className={surface}>
      <p className="text-foreground">
        Mounted on the client: <Where testId="client" />
      </p>
      <p data-testid="ssr" className="text-muted-foreground" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("client")).toHaveTextContent("client")
    const host = canvas.getByTestId("ssr")
    host.innerHTML = renderToString(<Where />)
    await expect(host).toHaveTextContent("server")
    const errors: unknown[] = []
    const root = hydrateRoot(host, <Where />, {
      onRecoverableError: (error) => errors.push(error),
    })
    try {
      await waitFor(() => expect(host).toHaveTextContent("client"))
      await expect(errors).toEqual([])
    } finally {
      root.unmount()
    }
  },
}
