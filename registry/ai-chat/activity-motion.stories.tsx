import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconChartBar,
  IconFileSpreadsheet,
  IconPhoto,
  IconSparkles,
  IconWorld,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import {
  ShineIcon,
  ShineText,
  Skeleton,
  Spinner,
  SweepBar,
} from "./activity-motion"
import { AgentAvatar } from "./agent-avatar"
import { ElapsedTime } from "./chat-time"
import { withReducedMotion } from "./fixtures/css-state"
import { IconBox } from "./icon-box"
import { StatusDot } from "./status-dot"

const meta = {
  title: "AI Chat/States/Activity motion",
  component: ShineText,
  tags: ["autodocs"],
  args: { children: "Checking metrics on Meta Ads" },
} satisfies Meta<typeof ShineText>

export default meta
type Story = StoryObj<typeof meta>

function Surface({ children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className="grid min-h-28 w-[330px] max-w-full content-start gap-2.5 rounded-xl px-2 py-3 text-sm text-muted-foreground ring-1 ring-border"
      {...props}
    >
      {children}
    </div>
  )
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-7 items-center gap-2 px-2">{children}</div>
}

function Caption({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-2 text-xs leading-4 text-faint-foreground">{children}</p>
  )
}

const animationOf = (element: Element | null | undefined) =>
  element ? getComputedStyle(element).animationName : "none"

function useStartedAgo(seconds: number) {
  const [startedAt] = React.useState(() => Date.now() - seconds * 1000)
  return startedAt
}

export const TextShine: Story = {
  name: "Shine on text",
  render: function Render() {
    const row = useStartedAgo(4)
    const turn = useStartedAgo(72)
    return (
      <Surface>
        <Row>
          <IconBox icon={IconChartBar} />
          <ShineText>Checking metrics on Meta Ads</ShineText>
          <ElapsedTime startedAt={row} className="text-faint-foreground" />
        </Row>
        <Row>
          <ShineText>
            Working for <ElapsedTime startedAt={turn} />
          </ShineText>
        </Row>
        <Caption>Work rows and the turn summary.</Caption>
      </Surface>
    )
  },
  play: async ({ canvasElement }) => {
    const shine = canvasElement.querySelector("[data-slot=shine-text]")
    await expect(animationOf(shine)).toBe("shine")
    await expect(getComputedStyle(shine as Element).color).toBe(
      "rgba(0, 0, 0, 0)",
    )
  },
}

export const IconShine: Story = {
  name: "Shine on an icon",
  render: () => (
    <Surface>
      <Row>
        <IconBox tone="inherit">
          <ShineIcon icon={IconSparkles} />
        </IconBox>
        <ShineText>Thinking</ShineText>
      </Row>
      <Row>
        <IconBox tone="inherit">
          <ShineIcon icon={IconWorld} />
        </IconBox>
        <ShineText>Researching holiday skincare trends</ShineText>
      </Row>
      <Caption>The same gradient, as a mask over the icon.</Caption>
    </Surface>
  ),
  play: async ({ canvasElement }) => {
    const icon = canvasElement.querySelector("[data-slot=shine-icon]")
    await expect(animationOf(icon)).toBe("shine-mask")
    await expect(icon).toHaveAttribute("aria-hidden", "true")
  },
}

export const Spin: Story = {
  name: "Spin (spinner)",
  render: function Render() {
    const startedAt = useStartedAgo(12)
    return (
      <Surface>
        <Row>
          <IconBox>
            <Spinner />
          </IconBox>
          <span>Generating a 15 s video for Reels</span>
          <ElapsedTime
            startedAt={startedAt}
            className="text-faint-foreground"
          />
        </Row>
        <div className="px-2">
          <Button variant="outline" size="sm" disabled>
            <Spinner className="size-3.5" />
            Exporting report
          </Button>
        </div>
        <Caption>Where shining text doesn't fit: buttons and notices.</Caption>
      </Surface>
    )
  },
  play: async ({ canvasElement }) => {
    for (const spinner of canvasElement.querySelectorAll("[data-slot=spinner]"))
      await expect(animationOf(spinner)).toBe("spin")
  },
}

export const Pulse: Story = {
  name: "Pulse (skeleton and status dot)",
  render: () => (
    <Surface>
      <div
        className="grid gap-2 px-2"
        role="img"
        aria-label="Loading the reply"
      >
        <Skeleton className="w-[92%]" />
        <Skeleton />
        <Skeleton className="w-[70%]" />
      </div>
      <div className="mx-2 flex h-8 items-center gap-2 rounded-lg bg-sidebar-accent pr-2.5 pl-2 text-foreground">
        <AgentAvatar hue="tide" />
        <span className="min-w-0 flex-1 truncate font-medium">Paid media</span>
        <StatusDot pulse />
        <span className="sr-only">Working</span>
      </div>
    </Surface>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      animationOf(canvasElement.querySelector("[data-slot=skeleton]")),
    ).toBe("pulse")
    await expect(
      animationOf(canvasElement.querySelector("[data-slot=status-dot]")),
    ).toBe("pulse")
  },
}

/* Media and cards still on their way: the band sweeps over the recessed background, without pulsing. */
export const Shimmer: Story = {
  name: "Shimmer (media skeleton)",
  render: () => (
    <Surface>
      <div
        className="grid grid-cols-4 gap-1.5 px-2"
        role="img"
        aria-label="Generating 4 images"
      >
        {[0, 1, 2, 3].map((index) => (
          <Skeleton
            key={index}
            variant="shimmer"
            className="aspect-4/5 h-auto rounded-lg"
          />
        ))}
      </div>
      <div
        className="grid gap-2 px-2"
        role="img"
        aria-label="Opening the file preview"
      >
        <Skeleton variant="shimmer" className="w-[80%]" />
        <Skeleton variant="shimmer" className="w-[55%]" />
      </div>
      <Caption>Generated images, file previews and cards.</Caption>
    </Surface>
  ),
  play: async ({ canvasElement }) => {
    const skeletons = canvasElement.querySelectorAll<HTMLElement>(
      "[data-slot=skeleton]",
    )
    await expect(skeletons).toHaveLength(6)
    for (const skeleton of skeletons) {
      await expect(skeleton).toHaveAttribute("data-variant", "shimmer")
      await expect(skeleton).toHaveClass("bg-surface-recessed")
      await expect(animationOf(skeleton)).toBe("none")
      await expect(getComputedStyle(skeleton).overflow).toBe("hidden")
      await expect(animationOf(skeleton.firstElementChild)).toBe("shimmer")
    }
  },
}

export const Sweep: Story = {
  name: "Sweep (indeterminate bar)",
  render: () => (
    <Surface>
      <div className="grid gap-2 px-2">
        <div className="flex min-h-7 items-center gap-2">
          <IconBox icon={IconPhoto} />
          <span>Sending 3 images</span>
          <span className="text-faint-foreground tabular-nums">4.8 MB</span>
        </div>
        <SweepBar label="Sending 3 images" />
      </div>
      <div className="grid gap-2 px-2">
        <div className="flex min-h-7 items-center gap-2">
          <IconBox icon={IconFileSpreadsheet} />
          <span>Exporting Holiday Kit data</span>
        </div>
        <SweepBar label="Exporting Holiday Kit data" />
      </div>
    </Surface>
  ),
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", { name: "Sending 3 images" })
    await expect(bar).not.toHaveAttribute("aria-valuenow")
    await expect(animationOf(bar.firstElementChild)).toBe("sweep")
  },
}

/* `data-motion="reduce"` does the same as `prefers-reduced-motion`: everything still, either way. */
export const Reduced: Story = {
  name: "Reduced motion (still)",
  render: () => (
    <Surface data-motion="reduce">
      <Row>
        <IconBox icon={IconChartBar} />
        <ShineText>Checking metrics on Meta Ads</ShineText>
      </Row>
      <Row>
        <IconBox tone="inherit">
          <ShineIcon icon={IconSparkles} />
        </IconBox>
        <ShineText>Thinking</ShineText>
      </Row>
      <Row>
        <IconBox>
          <Spinner />
        </IconBox>
        <span>Generating a 15 s video</span>
      </Row>
      <div className="mx-2 flex h-8 items-center gap-2 rounded-lg bg-sidebar-accent pr-2.5 pl-2 text-foreground">
        <AgentAvatar hue="tide" />
        <span className="min-w-0 flex-1 truncate font-medium">Paid media</span>
        <StatusDot pulse />
        <span className="sr-only">Working</span>
      </div>
      <div className="px-2">
        <SweepBar label="Sending 3 images" />
      </div>
      <div
        className="grid gap-2 px-2"
        role="img"
        aria-label="Generating the cover"
      >
        <Skeleton />
        <Skeleton variant="shimmer" className="h-10" />
      </div>
    </Surface>
  ),
  play: async ({ canvasElement }) => {
    const animated = canvasElement.querySelectorAll(
      "[data-slot=shine-text], [data-slot=shine-icon], [data-slot=spinner], [data-slot=status-dot], [data-slot=sweep-bar] > span, [data-slot=skeleton], [data-slot=skeleton-shimmer]",
    )
    await expect(animated.length).toBe(9)
    for (const element of animated)
      await expect(animationOf(element)).toBe("none")
    const shine = canvasElement.querySelector("[data-slot=shine-text]")
    await expect(getComputedStyle(shine as Element).color).not.toBe(
      "rgba(0, 0, 0, 0)",
    )
    const bar = canvasElement.querySelector("[data-slot=sweep-bar]")
    const fill = bar?.firstElementChild?.getBoundingClientRect().width ?? 0
    await expect(fill).toBe((bar?.getBoundingClientRect().width ?? 0) / 2)
    const surface = canvasElement.querySelector("[data-motion]") as HTMLElement
    surface.removeAttribute("data-motion")
    await expect(animationOf(shine)).toBe("shine")
    await withReducedMotion(async () => {
      for (const element of animated)
        await expect(animationOf(element)).toBe("none")
    })
    await expect(animationOf(shine)).toBe("shine")
    surface.setAttribute("data-motion", "reduce")
  },
}

const setHidden = (hidden: boolean) => {
  if (hidden)
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => true,
    })
  else Reflect.deleteProperty(document, "hidden")
  document.dispatchEvent(new Event("visibilitychange"))
}

/* Out of view or with the tab hidden, the shine and the pulse freeze; scrolling to the row brings them back. */
export const Offscreen: Story = {
  name: "Off screen (paused)",
  render: function Render() {
    const target = React.useRef<HTMLDivElement>(null)
    const [paused, setPaused] = React.useState(true)
    React.useEffect(() => {
      const shine = target.current?.querySelector("[data-slot=shine-text]")
      if (!shine) return
      const sync = () => setPaused(shine.hasAttribute("data-paused"))
      const watch = new MutationObserver(sync)
      watch.observe(shine, {
        attributes: true,
        attributeFilter: ["data-paused"],
      })
      sync()
      return () => watch.disconnect()
    }, [])
    return (
      <Surface>
        <section
          // biome-ignore lint/a11y/noNoninteractiveTabindex: the scroll box needs the focus to scroll by keyboard.
          tabIndex={0}
          aria-label="Scroll box: scroll to bring the work row into view"
          data-testid="scroller"
          className="mx-2 h-28 overflow-y-auto rounded-lg py-2 ring-1 ring-border ring-inset outline-ring focus-visible:outline-2"
        >
          <p className="h-30 px-2 text-xs text-faint-foreground">
            Scroll down. The work row is out of view and its shine is still.
          </p>
          <div ref={target}>
            <Row>
              <IconBox tone="inherit">
                <ShineIcon icon={IconChartBar} />
              </IconBox>
              <ShineText>Checking metrics on Meta Ads</ShineText>
              <StatusDot pulse className="ml-auto" />
            </Row>
          </div>
          <div className="h-15" />
        </section>
        <p
          className="flex items-center gap-1.5 px-2 text-xs"
          aria-live="polite"
        >
          <StatusDot tone={paused ? "warning" : "success"} />
          {paused
            ? "Out of view: the shine is paused"
            : "In view: the shine is running"}
        </p>
      </Surface>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const shine = canvasElement.querySelector("[data-slot=shine-text]")
    await waitFor(() => expect(shine).toHaveAttribute("data-paused"))
    await expect(getComputedStyle(shine as Element).animationPlayState).toBe(
      "paused",
    )
    const scroller = canvas.getByTestId("scroller")
    const pulse = scroller.querySelector("[data-slot=status-dot]")
    await waitFor(() => expect(pulse).toHaveAttribute("data-paused"))
    await expect(getComputedStyle(pulse as Element).animationPlayState).toBe(
      "paused",
    )
    scroller.scrollTop = scroller.scrollHeight
    await waitFor(() => expect(shine).not.toHaveAttribute("data-paused"))
    await waitFor(() => expect(pulse).not.toHaveAttribute("data-paused"))
    await expect(
      await canvas.findByText("In view: the shine is running"),
    ).toBeVisible()
    setHidden(true)
    await waitFor(() => expect(shine).toHaveAttribute("data-paused"))
    await waitFor(() => expect(pulse).toHaveAttribute("data-paused"))
    setHidden(false)
    await waitFor(() => expect(shine).not.toHaveAttribute("data-paused"))
    await waitFor(() => expect(pulse).not.toHaveAttribute("data-paused"))
    scroller.scrollTop = 0
    await waitFor(() => expect(shine).toHaveAttribute("data-paused"))
  },
}

/* The message highlight after a jump fades in 1.6 s; with `shots.settle: false`, the screenshot keeps the frame the story stopped on. */
export const Flash: Story = {
  name: "Passing highlight",
  parameters: { shots: { settle: false } },
  render: function Render() {
    const [lit, setLit] = React.useState(false)
    return (
      <Surface>
        <Row>
          <Button variant="raised" size="compact" onClick={() => setLit(true)}>
            Go to the request
          </Button>
        </Row>
        <p
          data-testid="target"
          className={`mx-2 rounded-lg px-2 py-1.5 text-foreground ${lit ? "animate-flash reduced-motion:animate-none" : ""}`}
        >
          Approve the Holiday Kit budget
        </p>
      </Surface>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Go to the request" }),
    )
    const target = canvas.getByTestId("target")
    await expect(animationOf(target)).toBe("flash")
    const [flash] = target.getAnimations()
    flash.pause()
    flash.currentTime = 300
    const probe = document.createElement("span")
    probe.className = "bg-accent"
    canvasElement.append(probe)
    const accent = getComputedStyle(probe).backgroundColor
    probe.remove()
    await expect(getComputedStyle(target).backgroundColor).toBe(accent)
    await expect(flash.playState).toBe("paused")
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}
