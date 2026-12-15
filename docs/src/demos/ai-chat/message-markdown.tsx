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
  { label: "Alcance", value: formatCompact(48_200), change: 12 },
  { label: "Salvamentos", value: formatNumber(1_826), change: 31 },
  { label: "Comentários", value: formatNumber(284), change: -4 },
]

const posts = [
  { name: "Carrossel Kit Natal", reach: 26_100, saves: 1_320 },
  { name: "Reels de bastidores", reach: 14_800, saves: 410 },
  { name: "Story com cupom", reach: 7_300, saves: 96 },
]

const BIO_LINK =
  "https://example.com/kit-natal?utm_source=instagram&utm_medium=bio&utm_campaign=kit_natal_2026"

export default function MessageMarkdownDemo() {
  return (
    <ChatProse className="w-full max-w-xl">
      <h2>Resumo da semana</h2>
      <ul>
        {totals.map((total) => (
          <li key={total.label}>
            {total.label}: {total.value} (
            {formatPercent(total.change, { signed: true })})
          </li>
        ))}
      </ul>
      <p>O comentário mais curtido do carrossel foi este:</p>
      <blockquote>
        <p>
          Comprei o kit para a minha mãe e chegou em dois dias, já embrulhado.
          Amei!
        </p>
        <p>@carolsantos, {formatDate("2026-12-03")}</p>
      </blockquote>
      <ChatProseTable label="Tabela: desempenho por post">
        <thead>
          <tr>
            <th>Post</th>
            <th align="right">Alcance</th>
            <th align="right">Salvamentos</th>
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
        Na sexta, repito o carrossel com <code>#presentedenatal</code>. Os
        números vêm do{" "}
        <ChatProseLink href="https://business.facebook.com/">
          Meta Business Suite
        </ChatProseLink>
        .
      </p>
      <p>O link da bio fica com estes parâmetros:</p>
      <ChatProsePre label="Código: link da bio com UTM">
        <code>{BIO_LINK}</code>
      </ChatProsePre>
    </ChatProse>
  )
}
