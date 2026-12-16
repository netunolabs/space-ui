import { ChatProse, ChatProseTable } from "@/components/ui/ai-chat/chat-prose"

const columns = [
  "Published",
  "Format",
  "Reach",
  "Likes",
  "Comments",
  "Saves",
  "Link clicks",
]

const rows = [
  ["Dec 1", "Carousel", "31.4K", "2,108", "164", "1,402", "388"],
  ["Dec 3", "Reels", "52.9K", "4,771", "312", "905", "214"],
  ["Dec 5", "Story with a poll", "9.8K", "—", "—", "—", "97"],
  ["Dec 8", "Carousel", "27.2K", "1,930", "141", "1,188", "301"],
]

export default function MessageMarkdownWideTable() {
  return (
    <ChatProse className="w-full max-w-xl">
      <p>The December posts so far, from oldest to newest:</p>
      <ChatProseTable wide variant="framed" label="Table: December posts">
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th key={column} align={index > 1 ? "right" : undefined}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([date, ...cells]) => (
            <tr key={date}>
              <td>{date}</td>
              {cells.map((cell, index) => (
                <td
                  key={`${date}-${columns[index + 1]}`}
                  align={index > 0 ? "right" : undefined}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </ChatProseTable>
      <p>
        The Dec 3 Reels reached more people, but the carousel is still the most
        saved.
      </p>
    </ChatProse>
  )
}
