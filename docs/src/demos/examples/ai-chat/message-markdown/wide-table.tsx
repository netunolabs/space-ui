import { ChatProse, ChatProseTable } from "@/components/ui/ai-chat/chat-prose"

const columns = [
  "Publicado",
  "Formato",
  "Alcance",
  "Curtidas",
  "Comentários",
  "Salvamentos",
  "Cliques no link",
]

const rows = [
  ["1 dez", "Carrossel", "31,4 mil", "2.108", "164", "1.402", "388"],
  ["3 dez", "Reels", "52,9 mil", "4.771", "312", "905", "214"],
  ["5 dez", "Story com enquete", "9,8 mil", "—", "—", "—", "97"],
  ["8 dez", "Carrossel", "27,2 mil", "1.930", "141", "1.188", "301"],
]

export default function MessageMarkdownWideTable() {
  return (
    <ChatProse className="w-full max-w-xl">
      <p>Os posts de dezembro até agora, do mais antigo ao mais novo:</p>
      <ChatProseTable wide variant="framed" label="Tabela: posts de dezembro">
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
        O Reels do dia 3 alcançou mais, mas o carrossel ainda é o mais salvo.
      </p>
    </ChatProse>
  )
}
