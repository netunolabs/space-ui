import {
  formatCompact,
  formatDate,
  formatNumber,
  formatPercent,
} from "@/components/ui/ai-chat/chat-format"
import {
  ChatProse,
  ChatProseLink,
  ChatProsePre,
  ChatProseTable,
} from "@/components/ui/ai-chat/chat-prose"

const totals = [
  { label: "Reach", value: formatCompact(48_200), change: 12 },
  { label: "Saves", value: formatNumber(1_826), change: 31 },
  { label: "Comments", value: formatNumber(284), change: -4 },
]

const posts = [
  { name: "Holiday Kit carousel", reach: 26_100, saves: 1_320 },
  { name: "Behind-the-scenes Reel", reach: 14_800, saves: 410 },
  { name: "Story with a coupon", reach: 7_300, saves: 96 },
]

const BIO_LINK =
  "https://example.com/holiday-kit?utm_source=instagram&utm_medium=bio&utm_campaign=holiday_kit_2026"

export default function MessageMarkdownDemo() {
  return (
    <ChatProse className="w-full max-w-xl">
      <h2>Weekly summary</h2>
      <ul>
        {totals.map((total) => (
          <li key={total.label}>
            {total.label}: {total.value} (
            {formatPercent(total.change, { signed: true })})
          </li>
        ))}
      </ul>
      <p>The most liked comment on the carousel was this one:</p>
      <blockquote>
        <p>
          I bought the kit for my mom and it arrived in two days, already
          wrapped. Loved it!
        </p>
        <p>@carolsantos, {formatDate("2026-12-03")}</p>
      </blockquote>
      <ChatProseTable label="Table: performance by post">
        <thead>
          <tr>
            <th>Post</th>
            <th align="right">Reach</th>
            <th align="right">Saves</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.name}>
              <td>{post.name}</td>
              <td align="right">{formatCompact(post.reach)}</td>
              <td align="right">{formatNumber(post.saves)}</td>
            </tr>
          ))}
        </tbody>
      </ChatProseTable>
      <p>
        On Friday, I'll repeat the carousel with <code>#holidaygift</code>. The
        numbers come from{" "}
        <ChatProseLink href="https://business.facebook.com/">
          Meta Business Suite
        </ChatProseLink>
        .
      </p>
      <p>The bio link has these parameters:</p>
      <ChatProsePre label="Code: bio link with UTM">
        <code>{BIO_LINK}</code>
      </ChatProsePre>
    </ChatProse>
  )
}
