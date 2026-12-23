import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconRepeat } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"
import { expect, fn, userEvent } from "storybook/test"

import { OrbFace } from "@/components/ui/faces/orb-face"

import { ChatProse } from "./chat-prose"
import { IconBox } from "./icon-box"
import { copyCleanText, MentionPill } from "./mention-pill"

const meta = {
  title: "AI Chat/Messages/Mention pill",
  component: MentionPill,
  tags: ["autodocs"],
  args: {
    kind: "campaign",
    label: "Holiday 2026",
    status: "active",
    href: "#campaign-holiday-2026",
    onClick: fn(),
    onOpen: fn(),
  },
  argTypes: {
    kind: {
      control: "select",
      options: ["agent", "campaign", "post", "file", "person", "conversation"],
    },
    status: {
      control: "select",
      options: ["active", "problem", "paused", "ended"],
    },
  },
} satisfies Meta<typeof MentionPill>

export default meta
type Story = StoryObj<typeof meta>

function Reply({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("w-[min(500px,calc(100vw-2rem))] p-4", className)}>
      <ChatProse className="px-2" onCopy={copyCleanText}>
        <p>{children}</p>
      </ChatProse>
    </div>
  )
}

/* The story's link doesn't leave the page: the click only reaches the `onClick` from the args. */
const stay =
  (spy?: React.MouseEventHandler<HTMLElement>) =>
  (event: React.MouseEvent<HTMLElement>) => {
    event.preventDefault()
    spy?.(event)
  }

function selectContents(node: Node) {
  const range = document.createRange()
  range.selectNodeContents(node)
  const selection = document.getSelection()
  selection?.removeAllRanges()
  selection?.addRange(range)
  return selection
}

/* The catalog example in the person's bubble. Copying the sentence takes the serialized mentions. */
export const InSentence: Story = {
  name: "In a person's sentence (the example)",
  render: (args) => (
    <div className="flex w-[min(792px,calc(100vw-2rem))] justify-end p-4">
      <div
        data-testid="bubble"
        onCopy={copyCleanText}
        className="max-w-[min(560px,85%)] rounded-2xl bg-surface-recessed px-3.5 py-2.5 text-sm leading-[22px]"
      >
        Compare{" "}
        <MentionPill
          kind="campaign"
          label="Holiday 2026"
          status="active"
          href="#campaign-holiday-2026"
          onClick={stay(args.onClick)}
        />{" "}
        with{" "}
        <MentionPill
          kind="campaign"
          label="Black Friday 2026"
          status="ended"
          href="#black-friday-2026-campaign"
          onClick={stay(args.onClick)}
        />{" "}
        and follow{" "}
        <span className="whitespace-nowrap">
          <MentionPill
            kind="file"
            label="brand-guide-2026.pdf"
            onOpen={args.onOpen}
          />
          .
        </span>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const bubble = canvas.getByTestId("bubble")
    const selection = selectContents(bubble)
    const clipboard = new DataTransfer()
    bubble.dispatchEvent(
      new ClipboardEvent("copy", {
        clipboardData: clipboard,
        bubbles: true,
        cancelable: true,
      }),
    )
    await expect(clipboard.getData("text/plain")).toBe(
      "Compare @campaign:Holiday 2026 with @campaign:Black Friday 2026 and follow @file:brand-guide-2026.pdf.",
    )
    selection?.removeAllRanges()
    await expect(
      canvas.getByRole("link", {
        description: "Campaign: Black Friday 2026 · ended",
      }),
    ).toBeVisible()
  },
}

export const LineBreak: Story = {
  name: "A line break in the copied text",
  render: () => (
    <Reply>
      First line
      <br />
      second line
    </Reply>
  ),
  play: async ({ canvas }) => {
    const text = canvas.getByText(/First line/)
    const selection = selectContents(text)
    const clipboard = new DataTransfer()
    text.dispatchEvent(
      new ClipboardEvent("copy", {
        clipboardData: clipboard,
        bubbles: true,
        cancelable: true,
      }),
    )
    await expect(clipboard.getData("text/plain")).toBe(
      "First line\nsecond line",
    )
    selection?.removeAllRanges()
  },
}

/* The agent's avatar in front; Enter and Space lead to it. */
export const Agent: Story = {
  name: "Agent",
  render: (args) => (
    <Reply>
      I asked the{" "}
      <MentionPill
        kind="agent"
        label="Copy editor"
        hue="aurora"
        href="#agent-reviewer"
        onClick={stay(args.onClick)}
      />{" "}
      to check the captions before scheduling, and the{" "}
      <MentionPill
        kind="agent"
        label="Budget control"
        hue="nebula"
        href="#agent-budget"
        onClick={stay(args.onClick)}
      />{" "}
      confirms the budget.
    </Reply>
  ),
  play: async ({ args, canvas }) => {
    const reviewer = canvas.getByRole("link", {
      description: "Agent: Copy editor",
    })
    await expect(reviewer).toHaveAttribute("title", "Agent: Copy editor")
    await expect(
      reviewer.querySelector("[data-slot=agent-avatar]"),
    ).toHaveAttribute("data-hue", "aurora")
    await userEvent.tab()
    await expect(reviewer).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onClick).toHaveBeenCalledTimes(1)
    await userEvent.tab()
    await userEvent.keyboard(" ")
    await expect(args.onClick).toHaveBeenCalledTimes(2)
    await expect(reviewer.getBoundingClientRect().height).toBe(22)
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* The dot only shows when it says something: active in green, with a problem in red. */
export const Campaign: Story = {
  name: "Campaign (with status dot)",
  render: (args) => (
    <Reply>
      <MentionPill
        kind="campaign"
        label="Holiday 2026"
        status="active"
        href="#holiday"
        onClick={stay(args.onClick)}
      />{" "}
      is active,{" "}
      <MentionPill
        kind="campaign"
        label="Black Friday 2026"
        status="problem"
        href="#black-friday"
        onClick={stay(args.onClick)}
      />{" "}
      had a payment problem and{" "}
      <MentionPill
        kind="campaign"
        label="Mother's Day 2026"
        status="paused"
        href="#mothers-day"
        onClick={stay(args.onClick)}
      />{" "}
      is paused.
    </Reply>
  ),
  play: async ({ canvas }) => {
    const active = canvas.getByRole("link", {
      description: "Campaign: Holiday 2026 · active",
    })
    const problem = canvas.getByRole("link", {
      description: "Campaign: Black Friday 2026 · has a problem",
    })
    const paused = canvas.getByRole("link", {
      description: "Campaign: Mother's Day 2026 · paused",
    })
    await expect(
      active.querySelector("[data-slot=status-dot]"),
    ).toHaveAttribute("data-tone", "success")
    await expect(
      problem.querySelector("[data-slot=status-dot]"),
    ).toHaveAttribute("data-tone", "danger")
    await expect(paused.querySelector("[data-slot=status-dot]")).toBeNull()
  },
}

export const Post: Story = {
  name: "Post",
  render: (args) => (
    <Reply>
      The{" "}
      <MentionPill
        kind="post"
        platform="instagram"
        label="Holiday Kit carousel"
        href="#carousel-post"
        onClick={stay(args.onClick)}
      />{" "}
      and the{" "}
      <MentionPill
        kind="post"
        platform="tiktok"
        label="Kit unboxing"
        href="#post-unboxing"
        onClick={stay(args.onClick)}
      />{" "}
      brought more clicks than the{" "}
      <span className="whitespace-nowrap">
        <MentionPill
          kind="post"
          platform="linkedin"
          label="2026 recap"
          href="#post-recap"
          onClick={stay(args.onClick)}
        />
        .
      </span>
    </Reply>
  ),
  play: async ({ canvas }) => {
    for (const name of [
      "Post on Instagram: Holiday Kit carousel",
      "Post on TikTok: Kit unboxing",
      "Post on LinkedIn: 2026 recap",
    ])
      await expect(
        canvas.getByRole("link", { description: name }),
      ).toBeVisible()
  },
}

/* A file opens in the preview, it doesn't navigate: it is a button. An image gets the photo icon. */
export const BrandFile: Story = {
  name: "Brand file",
  render: (args) => (
    <Reply>
      I followed{" "}
      <MentionPill
        kind="file"
        label="brand-guide-2026.pdf"
        onOpen={args.onOpen}
      />{" "}
      and used{" "}
      <MentionPill kind="file" label="holiday-kit-1.jpg" onOpen={args.onOpen} />{" "}
      as the cover.
    </Reply>
  ),
  play: async ({ args, canvas }) => {
    const guide = canvas.getByRole("button", {
      description: "Brand file: brand-guide-2026.pdf",
    })
    await userEvent.click(guide)
    await expect(args.onOpen).toHaveBeenCalledTimes(1)
    const cover = canvas.getByRole("button", {
      description: "Brand file: holiday-kit-1.jpg",
    })
    cover.focus()
    await userEvent.keyboard(" ")
    await userEvent.keyboard("{Enter}")
    await expect(args.onOpen).toHaveBeenCalledTimes(3)
    cover.blur()
  },
}

export const PersonAndConversation: Story = {
  name: "Person and conversation",
  render: (args) => (
    <Reply>
      A{" "}
      <MentionPill
        kind="person"
        label="Marina Alves"
        href="#person-marina"
        onClick={stay(args.onClick)}
      />{" "}
      approved the text in the conversation{" "}
      <span className="whitespace-nowrap">
        <MentionPill
          kind="conversation"
          label="Holiday Kit captions"
          href="#captions-conversation"
          onClick={stay(args.onClick)}
        />
        .
      </span>
    </Reply>
  ),
  play: async ({ canvas }) => {
    const person = canvas.getByRole("link", {
      description: "Person: Marina Alves",
    })
    await expect(
      person.querySelector("[data-slot=person-avatar]"),
    ).toHaveTextContent(/^M$/)
    await expect(
      canvas.getByRole("link", {
        description: "Conversation: Holiday Kit captions",
      }),
    ).toBeVisible()
  },
}

/* Tab goes from pill to pill, and keyboard focus gets the brand ring. */
export const KeyboardFocus: Story = {
  name: "Keyboard focus",
  render: (args) => (
    <Reply>
      The budget is in{" "}
      <MentionPill
        kind="campaign"
        label="Holiday 2026"
        status="active"
        href="#holiday"
        onClick={stay(args.onClick)}
      />{" "}
      and the post in{" "}
      <span className="whitespace-nowrap">
        <MentionPill
          kind="post"
          platform="instagram"
          label="Holiday Kit carousel"
          href="#carousel"
          onClick={stay(args.onClick)}
        />
        .
      </span>
    </Reply>
  ),
  play: async ({ canvas }) => {
    const campaign = canvas.getByRole("link", {
      description: "Campaign: Holiday 2026 · active",
    })
    const post = canvas.getByRole("link", {
      description: "Post on Instagram: Holiday Kit carousel",
    })
    await userEvent.tab()
    await expect(campaign).toHaveFocus()
    await userEvent.tab()
    await expect(post).toHaveFocus()
    const ring = getComputedStyle(post)
    await expect(ring.outlineStyle).toBe("solid")
    await expect(ring.outlineWidth).toBe("2px")
    await expect(ring.outlineOffset).toBe("2px")
  },
}

/* The editor selects the pill under the cursor and gives it focus; Backspace deletes the whole mention. */
function MentionEditor() {
  const [mentioned, setMentioned] = React.useState(true)
  const field = React.useRef<HTMLDivElement>(null)
  return (
    <div className="w-[min(500px,calc(100vw-2rem))] p-4">
      <div
        ref={field}
        data-testid="editor"
        tabIndex={-1}
        className="rounded-xl bg-background px-3.5 py-3 text-sm leading-[22px] shadow-composer outline-none"
      >
        Compare{" "}
        {mentioned && (
          <MentionPill
            kind="campaign"
            label="Holiday 2026"
            status="active"
            selected
            onRemove={() => {
              setMentioned(false)
              field.current?.focus()
            }}
          />
        )}
        <span
          aria-hidden="true"
          className="mx-px inline-block h-[18px] w-[1.5px] bg-foreground align-[-4px]"
        />{" "}
        with Black Friday
      </div>
    </div>
  )
}

/* The color the token gives a loose element, to compare with the pill's. */
function tokenColor(
  className: string,
  property: "backgroundColor" | "borderTopColor",
) {
  const probe = document.createElement("span")
  probe.className = className
  document.body.append(probe)
  const color = getComputedStyle(probe)[property]
  probe.remove()
  return color
}

export const InEditor: Story = {
  name: "In the editor (selected)",
  render: () => <MentionEditor />,
  play: async ({ canvas }) => {
    const pill = canvas.getByTitle("Campaign: Holiday 2026 · active")
    await expect(pill).toHaveAttribute("data-selected")
    await expect(pill.tagName).toBe("SPAN")
    await expect(pill).toHaveAttribute("data-mention", "@campaign:Holiday 2026")
    await expect(pill).toHaveTextContent("Holiday 2026 · active")
    const look = getComputedStyle(pill)
    await expect(look.backgroundColor).toBe(
      tokenColor("bg-state-active", "backgroundColor"),
    )
    await expect(look.borderTopColor).toBe(
      tokenColor("border border-input", "borderTopColor"),
    )
    await expect(pill).toHaveAttribute("tabindex", "-1")
  },
}

/* With the pill selected and focused, Backspace removes the whole mention and focus goes back to the editor. */
export const BackspaceRemoves: Story = {
  name: "In the editor, Backspace deletes the whole mention",
  render: () => <MentionEditor />,
  play: async ({ canvas }) => {
    const pill = canvas.getByTitle("Campaign: Holiday 2026 · active")
    pill.focus()
    await userEvent.keyboard("{ArrowLeft}")
    await expect(pill).toBeInTheDocument()
    await userEvent.keyboard("{Backspace}")
    await expect(
      canvas.queryByTitle("Campaign: Holiday 2026 · active"),
    ).toBeNull()
    const editor = canvas.getByTestId("editor")
    await expect(editor).toHaveTextContent("Compare with Black Friday")
    await expect(editor).toHaveFocus()
    editor.blur()
  },
}

/* In a preview (routine header, card), the pill only shows: no focus and no hover. */
export const Static: Story = {
  name: "Not interactive",
  render: () => (
    <div className="w-[min(500px,calc(100vw-2rem))] p-4">
      <div className="flex h-7 items-center gap-1.5 px-2 text-sm">
        <IconBox icon={IconRepeat} />
        <span className="text-muted-foreground">
          Weekly routine · Mon, 09:00
        </span>
        <MentionPill kind="agent" label="Topic research" hue="saturn" />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const pill = canvas.getByTitle("Agent: Topic research")
    await expect(pill.tagName).toBe("SPAN")
    await expect(pill).not.toHaveAttribute("tabindex")
    await expect(canvas.queryByRole("link")).toBeNull()
  },
}

/* Deleted item: struck through, no link, with the notice in the `title`. */
export const Removed: Story = {
  name: "Removed item",
  render: (args) => (
    <Reply>
      The post{" "}
      <MentionPill
        kind="post"
        platform="instagram"
        label="Black Friday Story"
        href="#story-black-friday"
        onClick={stay(args.onClick)}
        removed
      />{" "}
      went offline on the 30th.
    </Reply>
  ),
  play: async ({ canvas }) => {
    const pill = canvas.getByTitle("No longer exists")
    await expect(pill).toHaveTextContent(
      "Black Friday Story (no longer exists)",
    )
    await expect(getComputedStyle(pill).textDecorationLine).toBe("line-through")
    await expect(canvas.queryByRole("link")).toBeNull()
  },
}

/* `leading` takes the place of the initials, the planet or the icon. */
export const WithFace: Story = {
  name: "With a face",
  args: {
    kind: "person",
    label: "Ana Ribeiro",
    status: undefined,
    href: undefined,
    leading: (
      <OrbFace
        recipe={{
          v: 1,
          style: "orbs",
          look: "free",
          color: "tide",
          second: "uranus",
          third: "saturn",
          seed: 4,
        }}
        size={14}
      />
    ),
  },
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector("[data-slot=face]"),
    ).toBeInTheDocument()
    await expect(
      canvasElement.querySelector("[data-slot=person-avatar]"),
    ).toBeNull()
  },
}
