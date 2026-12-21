import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconChartBar, IconLayoutSidebar, IconPhoto } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"
import { expect, fn, screen, spyOn, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import { sampleImages } from "../.storybook/samples"
import { AgentHeader, type AgentProfile } from "./agent-header"
import { AgentMessage } from "./agent-message"
import { formatCompact } from "./chat-format"
import { ChatScreen } from "./chat-screen"
import { ConversationColumn } from "./conversation-column"
import { sceneComposer } from "./fixtures/chat-scene"
import { ScenePostCard } from "./fixtures/scene-post-card"
import { IconAction } from "./icon-action"
import {
  SidePanel,
  type SidePanelItem,
  SidePanelLayout,
  type SidePanelLayoutProps,
  SidePanelToggle,
  useSidePanel,
} from "./side-panel"

const CAPTION =
  "A gift that's ready, with no rush: the Lumi Holiday Kit arrives within 3 business days, already wrapped. Get yours through the link in bio, as stock is limited."
const SHORT_CAPTION =
  "A gift that's ready, with no rush: the Lumi Holiday Kit arrives within 3 business days, already wrapped."

const photo = sampleImages[7]

const community: AgentProfile = { name: "Community manager", hue: "uranus" }

type Look = "closed" | "beside" | "phone" | "folded"

/* The card's "Open" opens the post side by side and focuses its tab. The conversation opens at the top to show the text and the card. */
function PostTurn() {
  const { show } = useSidePanel()
  return (
    <ConversationColumn
      label="Conversation with Community manager"
      initialScroll="top"
    >
      <AgentMessage agentName="Community manager">
        <p>The caption answers the two questions from the comments:</p>
        <ScenePostCard onOpen={show} />
      </AgentMessage>
    </ConversationColumn>
  )
}

/* Outside `folded`, the buttons stay in view even when the panel narrows the conversation. */
function Header({ look }: { look: Look }) {
  if (look === "folded")
    return (
      <AgentHeader
        agent={community}
        folded
        title="Holiday captions"
        onNewConversation={fn()}
      />
    )
  if (look === "phone")
    return (
      <AgentHeader
        agent={community}
        folded={false}
        leading={
          <IconAction
            label="Show the sidebar"
            icon={IconLayoutSidebar}
            side="bottom"
            iconClassName="size-[18px] text-muted-foreground"
          />
        }
      />
    )
  return (
    <AgentHeader
      agent={community}
      folded={false}
      title="Holiday captions"
      onNewConversation={fn()}
      onOpenHistory={look === "closed" ? fn() : undefined}
    />
  )
}

function Dots() {
  return (
    <div aria-hidden="true" className="flex justify-center gap-1">
      {[0, 1, 2, 3].map((dot) => (
        <span
          key={dot}
          className={cn(
            "size-1.5 rounded-full",
            dot === 0 ? "bg-foreground" : "bg-input",
          )}
        />
      ))}
    </div>
  )
}

function panelItems(phone: boolean): SidePanelItem[] {
  return [
    {
      value: "post",
      label: phone ? "Post" : "Holiday Kit post",
      icon: IconPhoto,
      content: (
        <>
          <img
            src={photo.src}
            alt="Slide 1 of 4 in the Holiday Kit carousel"
            className={cn(
              "aspect-4/5 w-full justify-self-center rounded-[10px] object-cover",
              phone ? "max-w-70" : "max-w-55",
            )}
          />
          <Dots />
          <p className="leading-5">{phone ? SHORT_CAPTION : CAPTION}</p>
          <p className="leading-5 text-status-info-text">
            {phone
              ? "#HolidayKit #HolidayGift"
              : "#HolidayKit #HolidayGift #LumiCosmetics"}
          </p>
        </>
      ),
    },
    {
      value: "metrics",
      label: "Metrics",
      icon: IconChartBar,
      content: (
        <p className="text-muted-foreground">
          Reach of {formatCompact(12400)} accounts
        </p>
      ),
    },
  ]
}

const onSizeChange = fn()
const onSizeCommit = fn()
const onOpenChange = fn()

type FrameProps = Omit<Partial<SidePanelLayoutProps>, "children"> & {
  look?: Look
  width?: number
  height?: number
  items?: SidePanelItem[]
}

/* The `panel` of `ChatScreen` mounts the `SidePanelLayout` and wires the `AgentHeader` button. Without a width, the frame fills the page. */
function Frame({
  look = "beside",
  width,
  height,
  items,
  ...layout
}: FrameProps) {
  const page = width === undefined
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden bg-background text-sm",
        page
          ? "h-dvh w-screen"
          : "max-w-[calc(100vw-2rem)] rounded-xl ring-1 ring-border",
      )}
      style={page ? undefined : { width, height }}
    >
      <ChatScreen
        mobile={look === "phone"}
        header={<Header look={look} />}
        composer={
          look === "phone"
            ? undefined
            : sceneComposer({
                label: "Message to the Community manager",
                placeholder: "Ask the Community manager for something…",
                agentName: "Community manager",
              })
        }
        panel={<SidePanel items={items ?? panelItems(look === "phone")} />}
        panelLayout={{
          onOpenChange,
          onSizeChange,
          onSizeCommit,
          presentation: "inline",
          ...layout,
        }}
      >
        <PostTurn />
      </ChatScreen>
    </div>
  )
}

/* When closed, the panel has zero width and `inert`, out of the accessibility tree. */
const aside = () => {
  const element = screen.queryByRole("complementary", {
    name: "Side panel",
  })
  return element?.closest("[inert]") ? null : element
}
const toggle = () => screen.getByRole("button", { name: "Side panel" })
const handle = () => screen.getByRole("separator", { name: "Side panel width" })
const tab = (name: string) => screen.getByRole("tab", { name })
const layoutRoot = () =>
  document.querySelector<HTMLElement>("[data-slot=side-panel-layout]")
const width = (element: Element | null) =>
  Math.round(element?.getBoundingClientRect().width ?? 0)
const transitions = () =>
  document.getAnimations().filter((a) => a instanceof CSSTransition)
const widthMotion = () =>
  transitions().filter(
    (t) => (t as CSSTransition).transitionProperty === "flex-basis",
  )

/* The width transition takes 200 ms; the measurement and the shot wait for it to stop. */
const settled = async (element: Element | null, expected: number) => {
  await waitFor(() => expect(transitions()).toHaveLength(0))
  await waitFor(() => expect(width(element)).toBe(expected))
}

const postOpen = () =>
  screen.getByRole("button", { name: "Open the post in the panel" })

async function openFromPost() {
  await userEvent.click(postOpen())
}

const meta = {
  title: "AI Chat/Screen/Side panel",
  component: SidePanelLayout,
  tags: ["autodocs"],
  args: { children: null },
} satisfies Meta<typeof SidePanelLayout>

export default meta
type Story = StoryObj<typeof meta>

/* Closed, the conversation takes everything; the button at the top opens and closes, and the width animates for 200 ms. */
export const Closed: Story = {
  name: "Closed",
  render: () => <Frame look="closed" width={1040} height={400} />,
  play: async () => {
    await expect(aside()).toBeNull()
    await expect(toggle()).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(toggle())
    await waitFor(() => expect(aside()).toBeVisible())
    const [motion] = widthMotion()
    await expect(motion?.effect?.getComputedTiming().duration).toBe(200)
    await expect(toggle()).toHaveAttribute("aria-pressed", "true")
    await expect(toggle()).toHaveAttribute("aria-controls", aside()?.id)
    await expect(onOpenChange).toHaveBeenLastCalledWith(true)
    await userEvent.click(toggle())
    await waitFor(() => expect(aside()).toBeNull())
    await expect(onOpenChange).toHaveBeenLastCalledWith(false)
    toggle().blur()
  },
}

/* Half the width; arrows move 16 px and Esc closes. The button at the top stays pressed and the panel's X closes. */
export const OpenBeside: Story = {
  name: "Open side by side (50%)",
  render: () => <Frame width={960} height={480} defaultOpen />,
  play: async () => {
    const panel = aside()
    await expect(panel).toBeVisible()
    await settled(panel, 480)
    await expect(toggle()).toHaveAttribute("aria-pressed", "true")
    await expect(toggle().closest("[data-slot=agent-header]")).not.toBeNull()
    await expect(
      screen.getByRole("button", { name: "Close panel" }),
    ).toBeVisible()
    await expect(handle()).toHaveAttribute(
      "aria-valuetext",
      "Panel at 50% of the width",
    )
    handle().focus()
    await userEvent.keyboard("{ArrowLeft}")
    await settled(panel, 496)
    await userEvent.keyboard("{ArrowRight}")
    await settled(panel, 480)
    await userEvent.click(tab("Metrics"))
    await expect(tab("Metrics")).toHaveAttribute("aria-selected", "true")
    await userEvent.keyboard("{ArrowLeft}")
    await expect(tab("Holiday Kit post")).toHaveAttribute(
      "aria-selected",
      "true",
    )
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(aside()).toBeNull())
    await expect(toggle()).toHaveFocus()
    await openFromPost()
    await waitFor(() => expect(aside()).toBeVisible())
    await waitFor(() => expect(tab("Holiday Kit post")).toHaveFocus())
    await settled(aside(), 480)
    tab("Holiday Kit post").blur()
  },
}

/* Home goes to the 320 px minimum and End to the maximum; dragging changes the width and the line lights up under the pointer. */
export const Resizing: Story = {
  name: "Resizing",
  render: () => <Frame width={720} height={300} defaultOpen />,
  play: async () => {
    const panel = aside()
    await settled(panel, 360)
    handle().focus()
    await userEvent.keyboard("{Home}")
    await settled(panel, 320)
    await expect(handle()).toHaveAttribute(
      "aria-valuetext",
      "Panel at 44% of the width",
    )
    await userEvent.keyboard("{End}")
    await settled(panel, 400)
    await expect(onSizeChange).toHaveBeenCalled()
    onSizeCommit.mockClear()
    const box = handle().getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    await userEvent.pointer([
      { keys: "[MouseLeft>]", target: handle(), coords: { x, y } },
      { target: handle(), coords: { x: x + 40, y } },
      { keys: "[/MouseLeft]", target: handle(), coords: { x: x + 40, y } },
    ])
    await settled(panel, 360)
    await expect(onSizeCommit).toHaveBeenCalledTimes(1)
    handle().blur()
    const moved = handle().getBoundingClientRect()
    await userEvent.pointer({
      target: handle(),
      coords: { x: moved.left + moved.width / 2, y },
    })
    await waitFor(() => expect(handle()).toHaveAttribute("data-hovering"))
  },
}

const content = () =>
  document.querySelector<HTMLElement>("aside[data-slot=side-panel]")
const closeButton = () => screen.getByRole("button", { name: "Close panel" })

/* The content has the panel's width, with no sideways scroll: the X and the line ends stay in view. */
async function fitsPanel() {
  const box = content()?.parentElement ?? null
  await expect(width(content())).toBe(width(box))
  await expect(box?.scrollLeft).toBe(0)
  await expect(closeButton().getBoundingClientRect().right).toBeLessThanOrEqual(
    box?.getBoundingClientRect().right ?? 0,
  )
}

/* In a 560 px layout the conversation gets 320 px and the panel the rest: the content follows the panel. */
export const NarrowLayout: Story = {
  name: "Narrow layout",
  render: () => <Frame width={560} height={360} />,
  play: async () => {
    await openFromPost()
    await waitFor(() => expect(tab("Holiday Kit post")).toHaveFocus())
    await settled(aside(), 240)
    await fitsPanel()
    tab("Holiday Kit post").blur()
  },
}

/* With a 240 px `minSize`, Home takes the panel to 240 px; closing, the content keeps its width and the edge clips it. */
export const SmallMinSize: Story = {
  name: "Small minSize",
  render: () => <Frame width={960} height={360} defaultOpen minSize="240px" />,
  play: async () => {
    handle().focus()
    await userEvent.keyboard("{Home}")
    await settled(aside(), 240)
    await fitsPanel()
    const panel = content()
    const box = panel?.parentElement ?? null
    await userEvent.click(closeButton())
    await waitFor(() => {
      expect(width(box)).toBeLessThan(240)
      expect(width(box)).toBeGreaterThan(0)
      expect(width(panel)).toBe(240)
    })
    await settled(box, 0)
    await waitFor(() => expect(panel?.style.width).toBe(""))
    await expect(toggle()).toHaveFocus()
    toggle().blur()
  },
}

/* On a 360 px phone, "auto" becomes a drawer from the right, with a dimmed background; Esc closes. */
export const MobileDrawer: Story = {
  name: "Drawer on a phone",
  parameters: {
    layout: "fullscreen",
    viewport: {
      options: {
        phone: {
          name: "Phone",
          styles: { width: "360px", height: "560px" },
          type: "mobile",
        },
      },
    },
  },
  globals: { viewport: { value: "phone", isRotated: false } },
  render: () => <Frame look="phone" defaultOpen presentation="auto" />,
  play: async () => {
    const drawer = await screen.findByRole("dialog", { name: "Side panel" })
    await expect(layoutRoot()).toHaveAttribute("data-presentation", "drawer")
    await expect(drawer).toHaveAttribute("data-slot", "side-panel")
    await waitFor(() => expect(drawer).toBeVisible())
    const backdrop = document.querySelector(".bg-backdrop")
    await expect(getComputedStyle(backdrop as Element).backgroundColor).toMatch(
      /^rgba\((0|10), (0|10), (0|10), 0\.(3|55)\)$/,
    )
    await userEvent.click(tab("Metrics"))
    await expect(screen.getByText("Reach of 12.4K accounts")).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(toggle()).toHaveFocus())
    await userEvent.click(toggle())
    const reopened = await screen.findByRole("dialog", {
      name: "Side panel",
    })
    await expect(toggle()).toHaveAttribute("aria-controls", reopened.id)
    await waitFor(() => expect(document.getAnimations()).toHaveLength(0))
    await waitFor(() =>
      expect(Math.round(reopened.getBoundingClientRect().right)).toBe(
        window.innerWidth,
      ),
    )
    await expect(width(reopened)).toBe(306)
    await expect(tab("Post")).toHaveAttribute("aria-selected", "true")
    await expect(tab("Post")).toHaveFocus()
    tab("Post").blur()
  },
}

/* With nothing open, the panel shows only the title, the X and a dashed empty state; opened from the card, it focuses the X and Esc returns to the card. */
export const Empty: Story = {
  name: "Empty",
  render: () => <Frame width={720} height={300} defaultOpen items={[]} />,
  play: async () => {
    await expect(aside()).toBeVisible()
    await expect(screen.getByText("Nothing open here")).toBeVisible()
    const close = () => screen.getByRole("button", { name: "Close panel" })
    await userEvent.click(close())
    await waitFor(() => expect(aside()).toBeNull())
    await expect(toggle()).toHaveFocus()
    await openFromPost()
    await waitFor(() => expect(close()).toHaveFocus())
    await expect(close()).toHaveAttribute("data-slot", "icon-action")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(aside()).toBeNull())
    await expect(postOpen()).toHaveFocus()
    await userEvent.click(toggle())
    await waitFor(() => expect(aside()).toBeVisible())
    await settled(aside(), 360)
    toggle().blur()
    const log = screen.getByRole("log")
    log.scrollTo({ top: 0 })
    await waitFor(() => expect(log.scrollTop).toBe(0))
  },
}

/* With reduced motion (the app's `data-motion` or the system preference), opening and closing don't animate the width. */
export const ReducedMotion: Story = {
  name: "No animation with reduced motion",
  render: () => (
    <div data-motion="reduce">
      <Frame width={720} height={300} />
    </div>
  ),
  play: async () => {
    await userEvent.click(toggle())
    await waitFor(() => expect(aside()).toBeVisible())
    await expect(widthMotion()).toHaveLength(0)
    await expect(width(aside())).toBe(360)
    await userEvent.click(toggle())
    await expect(widthMotion()).toHaveLength(0)
    await waitFor(() => expect(aside()).toBeNull())
    toggle().blur()
  },
}

/* Rotating the tablet swaps the drawer for the panel side by side: the composer draft is still there. */
export const SwitchPresentation: Story = {
  name: "Switches between drawer and side by side without losing the draft",
  render: function Render() {
    const [drawer, setDrawer] = React.useState(false)
    return (
      <div className="grid justify-items-start gap-3">
        <Button
          variant="raised"
          size="compact"
          onClick={() => setDrawer(!drawer)}
        >
          {drawer ? "Show side by side" : "Show as a drawer"}
        </Button>
        <Frame
          width={720}
          height={480}
          presentation={drawer ? "drawer" : "inline"}
        />
      </div>
    )
  },
  play: async () => {
    const draft = screen.getByRole("textbox", {
      name: "Message to the Community manager",
    })
    await userEvent.type(draft, "Draft of the answer")
    await userEvent.click(
      screen.getByRole("button", { name: "Show as a drawer" }),
    )
    await expect(layoutRoot()).toHaveAttribute("data-presentation", "drawer")
    await expect(
      screen.getByRole("textbox", {
        name: "Message to the Community manager",
      }),
    ).toBe(draft)
    await userEvent.click(toggle())
    const sheet = await screen.findByRole("dialog", { name: "Side panel" })
    await expect(width(sheet)).toBe(420)
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await userEvent.click(
      screen.getByRole("button", { name: "Show side by side" }),
    )
    await expect(layoutRoot()).toHaveAttribute("data-presentation", "inline")
    await expect(
      screen.getByRole("textbox", {
        name: "Message to the Community manager",
      }),
    ).toBe(draft)
    await expect(draft).toHaveValue("Draft of the answer")
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

const more = () => screen.getByRole("button", { name: "More options" })

async function panelItem() {
  await userEvent.click(more())
  return screen.findByRole("menuitemcheckbox", { name: "Side panel" })
}

/* Folded, the panel button becomes a checkable item in ⋯, and ⋯ gets the focus when the panel or drawer closes. */
export const FoldedHeader: Story = {
  name: "Folded header opens from the ⋯ menu",
  render: function Render() {
    const [drawer, setDrawer] = React.useState(false)
    return (
      <div className="grid justify-items-start gap-3">
        <Button
          variant="raised"
          size="compact"
          onClick={() => setDrawer(!drawer)}
        >
          {drawer ? "Show side by side" : "Show as a drawer"}
        </Button>
        <Frame
          look="folded"
          width={720}
          height={300}
          presentation={drawer ? "drawer" : "inline"}
        />
      </div>
    )
  },
  play: async () => {
    await expect(
      document.querySelector("[data-slot=agent-header]"),
    ).toHaveAttribute("data-folded")
    await expect(
      screen.queryByRole("button", { name: "Side panel" }),
    ).toBeNull()
    const closed = await panelItem()
    await expect(closed).toHaveAttribute("aria-checked", "false")
    await userEvent.click(closed)
    await waitFor(() => expect(aside()).toBeVisible())
    await expect(onOpenChange).toHaveBeenLastCalledWith(true)
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await userEvent.click(screen.getByRole("button", { name: "Close panel" }))
    await waitFor(() => expect(aside()).toBeNull())
    await expect(more()).toHaveFocus()
    await userEvent.click(await panelItem())
    await waitFor(() => expect(aside()).toBeVisible())
    const open = await panelItem()
    await expect(open).toHaveAttribute("aria-checked", "true")
    await userEvent.click(open)
    await waitFor(() => expect(aside()).toBeNull())
    await expect(onOpenChange).toHaveBeenLastCalledWith(false)
    await userEvent.click(
      screen.getByRole("button", { name: "Show as a drawer" }),
    )
    await userEvent.click(await panelItem())
    const sheet = await screen.findByRole("dialog", { name: "Side panel" })
    await waitFor(() => expect(sheet).toBeVisible())
    await waitFor(() =>
      expect(sheet.contains(document.activeElement)).toBe(true),
    )
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(more()).toHaveFocus())
    more().blur()
  },
}

const ownToggle = React.createRef<HTMLButtonElement>()

/* In a custom header, the consumer's ref gets the button, and closing with the X still returns the focus to it. */
export const ToggleWithRef: Story = {
  name: "Button in a custom header, with a ref",
  render: () => (
    <div className="flex h-[300px] w-[720px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <SidePanelLayout
        presentation="inline"
        defaultOpen
        panel={<SidePanel items={[]} />}
      >
        <div className="flex h-12 items-center justify-end border-b px-3">
          <SidePanelToggle ref={ownToggle} />
        </div>
      </SidePanelLayout>
    </div>
  ),
  play: async () => {
    await expect(ownToggle.current).toBe(toggle())
    await userEvent.click(screen.getByRole("button", { name: "Close panel" }))
    await waitFor(() => expect(aside()).toBeNull())
    await expect(toggle()).toHaveFocus()
    toggle().blur()
  },
}

/* Opens with show() and leaves the page once the panel is open, as a card can when the conversation changes. */
function OpenOnce() {
  const { open, show } = useSidePanel()
  const [clicked, setClicked] = React.useState(false)
  const [gone, setGone] = React.useState(false)
  React.useEffect(() => {
    if (open && clicked) setGone(true)
  }, [open, clicked])
  if (gone) return null
  return (
    <Button
      variant="raised"
      onClick={() => {
        setClicked(true)
        show()
      }}
    >
      Open once
    </Button>
  )
}

function OpenerDrawer() {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="flex h-[300px] w-[720px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <SidePanelLayout
        presentation="drawer"
        open={open}
        onOpenChange={setOpen}
        panel={<SidePanel items={[]} />}
      >
        <div className="flex h-12 items-center justify-end border-b px-3">
          <SidePanelToggle />
        </div>
        <div className="flex gap-2 p-3">
          <Button variant="raised" onClick={() => setOpen(true)}>
            Inspect the turn
          </Button>
          <OpenOnce />
        </div>
      </SidePanelLayout>
    </div>
  )
}

const drawerClosed = () =>
  waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())

/* Closing returns the focus to what opened the panel, also when the app opens it through `open`; once that is gone, to the toggle. */
export const FocusReturnsToOpener: Story = {
  name: "Closing returns the focus to what opened it",
  render: () => <OpenerDrawer />,
  play: async () => {
    const inspect = () =>
      screen.getByRole("button", { name: "Inspect the turn" })
    await userEvent.click(inspect())
    const sheet = await screen.findByRole("dialog", { name: "Side panel" })
    await waitFor(() =>
      expect(sheet.contains(document.activeElement)).toBe(true),
    )
    await userEvent.keyboard("{Escape}")
    await drawerClosed()
    await waitFor(() => expect(inspect()).toHaveFocus())
    await userEvent.click(inspect())
    await userEvent.click(
      await screen.findByRole("button", { name: "Close panel" }),
    )
    await drawerClosed()
    await waitFor(() => expect(inspect()).toHaveFocus())
    await userEvent.click(screen.getByRole("button", { name: "Open once" }))
    await screen.findByRole("dialog", { name: "Side panel" })
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: "Open once" })).toBeNull(),
    )
    await userEvent.keyboard("{Escape}")
    await drawerClosed()
    await waitFor(() => expect(toggle()).toHaveFocus())
    toggle().blur()
  },
}

const logItems: SidePanelItem[] = [
  {
    value: "log",
    label: "Run log",
    content: (
      <pre className="bg-surface-recessed px-4 py-3 font-mono text-xs leading-5">
        {
          "12:01 Read the 3 latest posts\n12:02 Drafted the caption\n12:02 Checked the link in bio"
        }
      </pre>
    ),
  },
]

/* `p-0` lets a log run edge to edge; the focus ring is an outline drawn inside, over the log's background, where the panel's edges can't clip it. */
export const ContentPadding: Story = {
  name: "Content padding and focus ring",
  render: () => (
    <div className="flex h-[300px] w-[720px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <SidePanelLayout
        presentation="inline"
        defaultOpen
        panel={<SidePanel items={logItems} contentClassName="p-0" />}
      >
        <div className="flex h-12 items-center justify-end border-b px-3">
          <SidePanelToggle />
        </div>
      </SidePanelLayout>
    </div>
  ),
  play: async () => {
    const panel = screen.getByRole("tabpanel", { name: "Run log" })
    await expect(getComputedStyle(panel).padding).toBe("0px")
    await expect(getComputedStyle(panel).rowGap).toBe("12px")
    const log = panel.querySelector("pre") as HTMLElement
    await expect(log.getBoundingClientRect().top).toBe(
      panel.getBoundingClientRect().top,
    )
    closeButton().focus()
    await userEvent.tab()
    await expect(panel).toHaveFocus()
    const ring = getComputedStyle(panel)
    await expect(ring.outlineStyle).toBe("solid")
    await expect(ring.outlineWidth).toBe("2px")
    await expect(ring.outlineOffset).toBe("-2px")
    panel.blur()
  },
}

function TabButtons({ onPick }: { onPick: (tab: string) => void }) {
  const { show } = useSidePanel()
  const openAt = (tab: string) => {
    onPick(tab)
    show()
  }
  return (
    <div className="flex gap-2 p-3">
      <Button variant="raised" onClick={() => openAt("metrics")}>
        View the metrics
      </Button>
      <Button variant="raised" onClick={() => openAt("post")}>
        View the post
      </Button>
    </div>
  )
}

function ControlledTabs() {
  const [tab, setTab] = React.useState("post")
  return (
    <div className="flex h-[360px] w-[900px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <SidePanelLayout
        presentation="inline"
        panel={
          <SidePanel
            items={panelItems(false)}
            value={tab}
            onValueChange={setTab}
          />
        }
      >
        <TabButtons onPick={setTab} />
      </SidePanelLayout>
    </div>
  )
}

let consoleWarn: ReturnType<typeof spyOn> | undefined

/* The controlled tab takes no `defaultValue`, and `show()` with the panel open focuses the tab that was just chosen. */
export const ControlledTab: Story = {
  name: "Controlled tab opened by show()",
  render: () => <ControlledTabs />,
  beforeEach: () => {
    consoleWarn = spyOn(console, "warn")
    return () => consoleWarn?.mockRestore()
  },
  play: async () => {
    await userEvent.click(
      screen.getByRole("button", { name: "View the metrics" }),
    )
    await waitFor(() => expect(aside()).not.toBeNull())
    await waitFor(() => expect(tab("Metrics")).toHaveFocus())
    await userEvent.click(screen.getByRole("button", { name: "View the post" }))
    await waitFor(() => expect(tab("Holiday Kit post")).toHaveFocus())
    await expect(tab("Holiday Kit post")).toHaveAttribute(
      "aria-selected",
      "true",
    )
    const doubled = (consoleWarn?.mock.calls ?? []).filter(([message]) =>
      String(message).includes("`value` and `defaultValue`"),
    )
    await expect(doubled).toHaveLength(0)
    tab("Holiday Kit post").blur()
  },
}
