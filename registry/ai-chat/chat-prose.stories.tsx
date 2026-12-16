import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconChartBar } from "@tabler/icons-react"
import * as React from "react"
import { expect, userEvent, waitFor } from "storybook/test"

import {
  ChatCard,
  ChatCardBody,
  ChatCardHeader,
  ChatCardTitle,
} from "./chat-card"
import {
  ChatProse,
  ChatProseLink,
  ChatProsePre,
  ChatProseTable,
  type ChatProseTableProps,
  textLink,
} from "./chat-prose"
import { MentionPill } from "./mention-pill"

const meta = {
  title: "AI Chat/Messages/Reply typography",
  component: ChatProse,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <article className="mx-auto w-[min(760px,calc(100vw-2rem))] px-2">
        <h4 className="sr-only">Community manager said</h4>
        <Story />
      </article>
    ),
  ],
} satisfies Meta<typeof ChatProse>

export default meta
type Story = StoryObj<typeof meta>

export const ParagraphsAndLists: Story = {
  name: "Paragraphs and lists",
  render: () => (
    <ChatProse>
      <p>
        The week closed above average. The Holiday Kit carousel drove the
        results, and the behind-the-scenes Reels brought in new followers.
      </p>
      <ul>
        <li>Reach: 48.2K (+12%)</li>
        <li>Saves: 1,320 (+31%)</li>
        <li>Comments: 284 (−4%)</li>
      </ul>
      <p>Next steps:</p>
      <ol>
        <li>Repeat the carousel format on Friday.</li>
        <li>Reply to the 18 unanswered comments.</li>
        <li>Test the unboxing Reel as an ad.</li>
      </ol>
    </ChatProse>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(6)
    const paragraph = canvas.getByText(/The week closed/)
    const style = getComputedStyle(paragraph)
    await expect(style.fontSize).toBe("14px")
    await expect(style.lineHeight).toBe("22px")
  },
}

export const Headings: Story = {
  name: "Headings h1 to h4",
  render: () => (
    <ChatProse>
      <h1>November report</h1>
      <p>Lumi Cosmetics, Instagram and Meta Ads.</p>
      <h2>Weekly summary</h2>
      <p>Reach of 48.2K, 12% above the previous week.</p>
      <h3>Best posts</h3>
      <p>The Holiday Kit carousel leads in saves.</p>
      <h4>Holiday Kit carousel</h4>
      <p>1,320 saves and 412 shares.</p>
    </ChatProse>
  ),
  play: async ({ canvas }) => {
    const h1 = canvas.getByRole("heading", { level: 1 })
    await expect(getComputedStyle(h1).fontSize).toBe("18px")
    await expect(getComputedStyle(h1).marginTop).toBe("0px")
    await expect(
      getComputedStyle(canvas.getByRole("heading", { level: 2 })).fontSize,
    ).toBe("16px")
  },
}

export const QuoteAndRule: Story = {
  name: "Quote and divider line",
  render: () => (
    <ChatProse>
      <p>The most liked comment on the carousel was this one:</p>
      <blockquote>
        <p>
          I bought the kit for my mom and it arrived in two days, already
          wrapped. Loved it!
        </p>
        <p>@carolsantos, Dec 3</p>
      </blockquote>
      <hr />
      <p>I suggest using the testimonial in a story with the question box.</p>
    </ChatProse>
  ),
  play: async ({ canvasElement }) => {
    const quote = canvasElement.querySelector("blockquote")
    await expect(getComputedStyle(quote as Element).borderLeftWidth).toBe("2px")
    await expect(canvasElement.querySelector("hr")).toBeVisible()
  },
}

/* An external link opens in a new tab with the icon; an app item (campaign, post) becomes the mention pill, without the link style. */
export const Links: Story = {
  name: "External link and internal link",
  render: () => (
    <ChatProse>
      <p>
        The search data comes from{" "}
        <ChatProseLink href="https://trends.google.com/">
          Google Trends
        </ChatProseLink>
        . The full calendar is in the{" "}
        <ChatProseLink href="#calendar">Content tab</ChatProseLink>.
      </p>
      <p>
        The campaign{" "}
        <MentionPill
          kind="campaign"
          label="Holiday 2026"
          status="active"
          href="#campaign-holiday-2026"
        />{" "}
        drove the results, with the{" "}
        <MentionPill
          kind="post"
          platform="instagram"
          label="Holiday Kit carousel"
          href="#carousel-post"
        />{" "}
        in the lead.
      </p>
    </ChatProse>
  ),
  play: async ({ canvas }) => {
    const external = canvas.getByRole("link", { name: /Google Trends/ })
    await expect(external).toHaveAttribute("target", "_blank")
    await expect(external).toHaveAttribute("rel", "noopener noreferrer")
    await expect(external).toHaveAccessibleName(
      "Google Trends (opens in a new tab)",
    )
    const internal = canvas.getByRole("link", { name: "Content tab" })
    await expect(internal).not.toHaveAttribute("target")
    await expect(getComputedStyle(internal).textDecorationLine).toBe(
      "underline",
    )
    const pill = canvas.getByRole("link", {
      description: "Campaign: Holiday 2026 · active",
    })
    await expect(getComputedStyle(pill).textDecorationLine).toBe("none")
    await expect(getComputedStyle(pill).borderTopLeftRadius).not.toBe("0px")
    await expect(pill.getBoundingClientRect().height).toBe(22)
    await userEvent.tab()
    await expect(external).toHaveFocus()
    external.blur()
  },
}

const scriptUrl = "javascript:alert(1)"

/* A model link with `javascript:` or `data:` becomes text; the external one keeps its `rel` even if the markdown sends another. */
export const UnsafeLinks: Story = {
  name: "Unsafe link from the model",
  render: () => (
    <ChatProse>
      <p>
        See the <ChatProseLink href={scriptUrl}>report</ChatProseLink>, the{" "}
        <ChatProseLink href="data:text/html,oi">spreadsheet</ChatProseLink> and
        the{" "}
        <ChatProseLink
          href="https://trends.google.com/"
          target="_self"
          rel="opener"
        >
          Google Trends
        </ChatProseLink>
        .
      </p>
    </ChatProse>
  ),
  play: async ({ canvas }) => {
    for (const text of ["report", "spreadsheet"]) {
      const plain = canvas.getByText(text)
      await expect(plain.tagName).toBe("SPAN")
      await expect(getComputedStyle(plain).textDecorationLine).toBe("none")
    }
    await expect(canvas.getAllByRole("link")).toHaveLength(1)
    const external = canvas.getByRole("link", { name: /Google Trends/ })
    await expect(external).toHaveAttribute("target", "_blank")
    await expect(external).toHaveAttribute("rel", "noopener noreferrer")
  },
}

/* With the receipt's `textLink` or the metrics block's hover underline, an unsafe link doesn't look like a link either. */
export const UnsafeTextLink: Story = {
  name: "Unsafe link with the link style",
  render: () => (
    <p className="flex gap-4">
      <ChatProseLink href={scriptUrl} className={textLink}>
        View post
      </ChatProseLink>
      <ChatProseLink
        href="data:text/html,oi"
        className={`${textLink} no-underline hover:underline`}
      >
        Open in Ads Manager
      </ChatProseLink>
    </p>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryAllByRole("link")).toHaveLength(0)
    for (const text of ["View post", "Open in Ads Manager"]) {
      const plain = canvas.getByText(text)
      await expect(getComputedStyle(plain).textDecorationLine).toBe("none")
      await userEvent.hover(plain)
      await expect(getComputedStyle(plain).textDecorationLine).toBe("none")
    }
  },
}

/* `//host` and `/\host` leave the app without saying http and open in a new tab; mailto: opens the email in the same tab. */
export const SchemelessLinks: Story = {
  name: "Link without a protocol to another site",
  render: () => (
    <ChatProse>
      <p>
        Compare the{" "}
        <ChatProseLink href="//trends.google.com/">Trends</ChatProseLink>, the{" "}
        <ChatProseLink href={"/\\trends.google.com/explore"}>
          Explore
        </ChatProseLink>{" "}
        and write to{" "}
        <ChatProseLink href="mailto:contact@example.com">support</ChatProseLink>
        .
      </p>
    </ChatProse>
  ),
  play: async ({ canvas }) => {
    for (const name of ["Trends", "Explore"]) {
      const link = canvas.getByRole("link", { name: new RegExp(name) })
      await expect(link).toHaveAttribute("target", "_blank")
      await expect(link).toHaveAttribute("rel", "noopener noreferrer")
      await expect(link).toHaveAccessibleName(`${name} (opens in a new tab)`)
    }
    const mail = canvas.getByRole("link", { name: "support" })
    await expect(mail).not.toHaveAttribute("target")
  },
}

export const InlineCode: Story = {
  name: "Inline code (hashtag, UTM)",
  render: () => (
    <ChatProse>
      <p>
        Use the hashtag <code>#holidaygift</code> on every piece and tag{" "}
        <code>@lumicosmetics</code> in the first comment.
      </p>
      <p>
        In the bio link, use <code>utm_campaign=holiday_kit_2026</code> with{" "}
        <code>utm_source=instagram</code> and <code>utm_medium=bio</code>.
      </p>
    </ChatProse>
  ),
  play: async ({ canvas }) => {
    const code = canvas.getByText("#holidaygift")
    await expect(getComputedStyle(code).fontSize).toBe("12.5px")
  },
}

const LONG_LINK =
  "https://example.com/holiday-kit?utm_source=instagram&utm_medium=bio&utm_campaign=holiday_kit_2026&utm_content=carousel_cover_4x5"

/* A block that fits stays out of the Tab order; the one with a long line scrolls and becomes a focusable region. */
export const CodeBlock: Story = {
  name: "Code block",
  render: () => (
    <ChatProse>
      <p>The coupon and the link with its parameters look like this:</p>
      <ChatProsePre>
        <code>HOLIDAY15</code>
      </ChatProsePre>
      <ChatProsePre label="Code: link with UTM">
        <code>{LONG_LINK}</code>
      </ChatProsePre>
    </ChatProse>
  ),
  play: async ({ canvas, canvasElement }) => {
    const [short, long] = Array.from(
      canvasElement.querySelectorAll<HTMLElement>("[data-chat-prose=pre]"),
    )
    await waitFor(() => expect(long).toHaveAttribute("data-overflow"))
    await expect(short).not.toHaveAttribute("tabindex")
    await expect(short).not.toHaveAttribute("role")
    const region = canvas.getByRole("region", { name: "Code: link with UTM" })
    await expect(region).toBe(long)
    await userEvent.tab()
    await expect(region).toHaveFocus()
    region.blur()
  },
}

const preRef = React.createRef<HTMLPreElement>()

/* With the app's ref on the `pre`, a block that scrolls still becomes a focusable region. */
export const CodeBlockWithRef: Story = {
  name: "Code block, with the app's ref",
  render: () => (
    <ChatProse>
      <ChatProsePre ref={preRef} label="Code: link with UTM">
        <code>{LONG_LINK}</code>
      </ChatProsePre>
    </ChatProse>
  ),
  play: async ({ canvas }) => {
    const region = await canvas.findByRole("region", {
      name: "Code: link with UTM",
    })
    await expect(preRef.current).toBe(region)
    await expect(region).toHaveAttribute("tabindex", "0")
  },
}

const posts = [
  { post: "Holiday Kit carousel", reach: "21.4K", saves: "1,320" },
  { post: "Behind-the-scenes Reel", reach: "15.9K", saves: "412" },
  { post: "Free shipping post", reach: "4.1K", saves: "96" },
]

function PostsTable({ variant }: Pick<ChatProseTableProps, "variant">) {
  return (
    <ChatProse>
      <p>The three posts of the week:</p>
      <ChatProseTable variant={variant}>
        <thead>
          <tr>
            <th>Post</th>
            <th align="right">Reach</th>
            <th align="right">Saves</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((row) => (
            <tr key={row.post}>
              <td>{row.post}</td>
              <td align="right">{row.reach}</td>
              <td align="right">{row.saves}</td>
            </tr>
          ))}
        </tbody>
      </ChatProseTable>
    </ChatProse>
  )
}

/* A table that fits doesn't become a region or get a Tab stop; the name is optional. */
export const NarrowTable: Story = {
  name: "Narrow table",
  render: () => <PostsTable />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("region")).not.toBeInTheDocument()
    const box = canvasElement.querySelector("[data-chat-prose=table]")
    await expect(box).not.toHaveAttribute("tabindex")
    await expect(box).not.toHaveAttribute("data-overflow")
    await expect(canvas.getByRole("table")).toBeVisible()
    await expect(getComputedStyle(canvas.getByText("1,320")).textAlign).toBe(
      "right",
    )
  },
}

/* `framed`: 10px frame, only the divider between rows, 13px and the full width of the column. */
export const FramedTable: Story = {
  name: "Framed table",
  render: () => <PostsTable variant="framed" />,
  play: async ({ canvas, canvasElement }) => {
    const box = canvasElement.querySelector(
      "[data-chat-prose=table]",
    ) as HTMLElement
    await expect(box).toHaveAttribute("data-variant", "framed")
    await expect(getComputedStyle(box).borderTopLeftRadius).toBe("10px")
    await expect(getComputedStyle(box).boxShadow).not.toBe("none")
    const table = canvas.getByRole("table")
    await expect(table.getBoundingClientRect().width).toBeCloseTo(
      box.getBoundingClientRect().width,
      0,
    )
    await expect(getComputedStyle(table).fontSize).toBe("13px")
    const head = getComputedStyle(
      canvas.getByRole("columnheader", { name: "Post" }),
    )
    await expect(head.borderTopWidth).toBe("0px")
    await expect(head.borderLeftWidth).toBe("0px")
    await expect(head.paddingLeft).toBe("12px")
    const cell = getComputedStyle(
      canvas.getByRole("cell", { name: "Behind-the-scenes Reel" }),
    )
    await expect(cell.borderTopWidth).toBe("1px")
    await expect(cell.borderLeftWidth).toBe("0px")
    await expect(cell.borderBottomWidth).toBe("0px")
    await expect(cell.whiteSpace).toBe("nowrap")
  },
}

/* The measure follows the column: narrowed, the table becomes a region with a Tab stop; back at full width, it stops being one. */
export const TableThatStartsScrolling: Story = {
  name: "Table that starts scrolling",
  render: NarrowTable.render,
  play: async ({ canvas, canvasElement }) => {
    const column = canvasElement.querySelector<HTMLElement>(
      "[data-slot=chat-prose]",
    )
    await expect(canvas.queryByRole("region")).not.toBeInTheDocument()
    column?.style.setProperty("width", "160px")
    const region = await canvas.findByRole("region", { name: "Table" })
    await expect(region).toHaveAttribute("tabindex", "0")
    column?.style.removeProperty("width")
    await waitFor(() =>
      expect(canvas.queryByRole("region")).not.toBeInTheDocument(),
    )
  },
}

const columns = [
  "Date",
  "Format",
  "Reach",
  "Impressions",
  "Likes",
  "Comments",
  "Saves",
  "Shares",
  "Link clicks",
  "Engagement rate",
]

const wideRows = [
  [
    "Holiday Kit carousel with the velvet pouch",
    "Thu, Dec 3",
    "Carousel",
    "21.4K",
    "34.8K",
    "2,184",
    "96",
    "1,320",
    "412",
    "638",
    "9.2%",
  ],
  [
    "Behind-the-scenes Reel",
    "Sat, Dec 5",
    "Reels",
    "15.9K",
    "22.1K",
    "1,402",
    "58",
    "412",
    "233",
    "201",
    "6.8%",
  ],
  [
    "Free shipping post",
    "Mon, Dec 7",
    "Image",
    "4.1K",
    "5.6K",
    "318",
    "12",
    "96",
    "41",
    "187",
    "4.3%",
  ],
  [
    "Story with a poll",
    "Tue, Dec 8",
    "Story",
    "6.8K",
    "7.2K",
    "0",
    "0",
    "0",
    "12",
    "88",
    "1.9%",
  ],
]

/* The column sets `--chat-breakout`: the table leaves it up to 1000px, centered. If it still
   doesn't fit, it becomes a scrolling, focusable region. */
export const WideTable: Story = {
  name: "Wide table with scrolling",
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div
        className="py-4"
        style={
          { "--chat-breakout": "calc(100vw - 2rem)" } as React.CSSProperties
        }
      >
        <Story />
      </div>
    ),
  ],
  render: () => (
    <ChatProse>
      <p>Performance by post, Dec 3 to 8:</p>
      <ChatProseTable label="Table: performance by post, scroll sideways" wide>
        <thead>
          <tr>
            <th>Post</th>
            {columns.map((column, index) => (
              <th key={column} align={index > 1 ? "right" : undefined}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {wideRows.map(([post, ...cells]) => (
            <tr key={post}>
              <td>{post}</td>
              {cells.map((cell, index) => (
                <td
                  key={columns[index]}
                  align={index > 1 ? "right" : undefined}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </ChatProseTable>
    </ChatProse>
  ),
  play: async ({ canvas, canvasElement }) => {
    const region = canvas.getByRole("region", { name: /performance by post/ })
    await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth)
    const column = canvasElement.querySelector("[data-slot=chat-prose]")
    const columnBox = (column as HTMLElement).getBoundingClientRect()
    const box = region.getBoundingClientRect()
    await expect(box.width).toBeCloseTo(
      Math.min(1000, window.innerWidth - 32),
      0,
    )
    await expect(box.left + box.width / 2).toBeCloseTo(
      columnBox.left + columnBox.width / 2,
      0,
    )
    await userEvent.tab()
    await expect(region).toHaveFocus()
    region.blur()
  },
}

/* Outside prose, `textLink` gives a quiet underline to a <button> and an <a>: it lights up on hover, and keyboard focus gets a ring. */
export const TextLinkOutsideProse: Story = {
  name: "Text link outside prose",
  render: () => (
    <p className="text-[13px] text-muted-foreground">
      Image 3 was stopped by the safety filter.{" "}
      <button type="button" className={textLink}>
        Edit request
      </button>{" "}
      or{" "}
      <a href="#policy" className={textLink}>
        see the image policy
      </a>
    </p>
  ),
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", { name: "Edit request" })
    const link = canvas.getByRole("link", { name: "see the image policy" })
    const probe = document.createElement("span")
    probe.className = "decoration-input"
    canvasElement.append(probe)
    const quiet = getComputedStyle(probe).textDecorationColor
    probe.remove()
    for (const element of [button, link]) {
      const look = getComputedStyle(element)
      await expect(look.textDecorationLine).toBe("underline")
      await expect(look.textUnderlineOffset).toBe("3px")
      await expect(look.textDecorationColor).toBe(quiet)
    }
    await expect(button).toHaveClass("hover:decoration-current")
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(getComputedStyle(button).boxShadow).not.toBe("none")
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(getComputedStyle(link).boxShadow).not.toBe("none")
    link.blur()
  },
}

/* A kit component inside the reply (it has `data-slot`) keeps its own style. */
export const KitComponentsInside: Story = {
  name: "Components inside the reply",
  render: () => (
    <ChatProse>
      <p>Here is the week's performance:</p>
      <ChatCard>
        <ChatCardHeader icon={IconChartBar}>
          <ChatCardTitle>Holiday Kit performance</ChatCardTitle>
        </ChatCardHeader>
        <ChatCardBody>
          <p>Reach of 48.2K, 12% above the previous week.</p>
          <a href="#posts">View the posts</a>
          <ul>
            <li>Holiday Kit carousel</li>
          </ul>
        </ChatCardBody>
      </ChatCard>
      <div
        data-slot="copy-block"
        className="my-3 rounded-xl ring-1 ring-border"
      >
        <pre className="px-3 py-2">
          <code>utm_campaign=holiday_kit_2026</code>
        </pre>
      </div>
      <p>Want me to repeat the format on Friday?</p>
    </ChatProse>
  ),
  play: async ({ canvas, canvasElement }) => {
    const outside = canvas.getByText("Here is the week's performance:")
    await expect(getComputedStyle(outside).marginBottom).toBe("8px")
    const inside = canvas.getByText(/Reach of 48\.2K/)
    await expect(getComputedStyle(inside).marginBottom).toBe("0px")
    const link = canvas.getByRole("link", { name: "View the posts" })
    await expect(getComputedStyle(link).textDecorationLine).toBe("none")
    const item = canvas.getByRole("listitem")
    await expect(getComputedStyle(item).listStyleType).toBe("none")
    const pre = canvasElement.querySelector("pre") as HTMLElement
    await expect(getComputedStyle(pre).marginTop).toBe("0px")
    await expect(getComputedStyle(pre).backgroundColor).toBe("rgba(0, 0, 0, 0)")
    const code = canvas.getByText("utm_campaign=holiday_kit_2026")
    await expect(getComputedStyle(code).paddingLeft).toBe("0px")
  },
}
