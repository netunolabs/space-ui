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
  title: "AI Chat/Mensagens/Tipografia das respostas",
  component: ChatProse,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <article className="mx-auto w-[min(760px,calc(100vw-2rem))] px-2">
        <h4 className="sr-only">Community manager disse</h4>
        <Story />
      </article>
    ),
  ],
} satisfies Meta<typeof ChatProse>

export default meta
type Story = StoryObj<typeof meta>

export const ParagraphsAndLists: Story = {
  name: "Parágrafos e listas",
  render: () => (
    <ChatProse>
      <p>
        A semana fechou acima da média. O carrossel do Kit Natal puxou o
        resultado, e os Reels de bastidores trouxeram seguidores novos.
      </p>
      <ul>
        <li>Alcance: 48,2 mil (+12%)</li>
        <li>Salvamentos: 1.320 (+31%)</li>
        <li>Comentários: 284 (−4%)</li>
      </ul>
      <p>Próximos passos:</p>
      <ol>
        <li>Repetir o formato de carrossel na sexta.</li>
        <li>Responder os 18 comentários sem resposta.</li>
        <li>Testar o Reels de unboxing como anúncio.</li>
      </ol>
    </ChatProse>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(6)
    const paragraph = canvas.getByText(/A semana fechou/)
    const style = getComputedStyle(paragraph)
    await expect(style.fontSize).toBe("14px")
    await expect(style.lineHeight).toBe("22px")
  },
}

export const Headings: Story = {
  name: "Títulos h1 a h4",
  render: () => (
    <ChatProse>
      <h1>Relatório de novembro</h1>
      <p>Lumi Cosméticos, Instagram e Meta Ads.</p>
      <h2>Resumo da semana</h2>
      <p>Alcance de 48,2 mil, 12% acima da semana anterior.</p>
      <h3>Melhores posts</h3>
      <p>O carrossel do Kit Natal lidera em salvamentos.</p>
      <h4>Carrossel do Kit Natal</h4>
      <p>1.320 salvamentos e 412 compartilhamentos.</p>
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
  name: "Citação e linha divisória",
  render: () => (
    <ChatProse>
      <p>O comentário com mais curtidas no carrossel foi este:</p>
      <blockquote>
        <p>
          Comprei o kit para a minha mãe e chegou em dois dias, já embrulhado.
          Amei!
        </p>
        <p>@carolsantos, 3 dez</p>
      </blockquote>
      <hr />
      <p>Sugiro usar o depoimento num story com a caixinha de perguntas.</p>
    </ChatProse>
  ),
  play: async ({ canvasElement }) => {
    const quote = canvasElement.querySelector("blockquote")
    await expect(getComputedStyle(quote as Element).borderLeftWidth).toBe("2px")
    await expect(canvasElement.querySelector("hr")).toBeVisible()
  },
}

/* O externo abre numa aba nova com o ícone; um item do app (campanha, post) vira a pílula de menção, sem o estilo do link. */
export const Links: Story = {
  name: "Link externo e link interno",
  render: () => (
    <ChatProse>
      <p>
        Os dados de busca vêm do{" "}
        <ChatProseLink href="https://trends.google.com/">
          Google Trends
        </ChatProseLink>
        . O calendário completo está na{" "}
        <ChatProseLink href="#calendario">aba Conteúdo</ChatProseLink>.
      </p>
      <p>
        A campanha{" "}
        <MentionPill
          kind="campaign"
          label="Natal 2026"
          status="active"
          href="#campanha-natal-2026"
        />{" "}
        puxou o resultado, com o{" "}
        <MentionPill
          kind="post"
          platform="instagram"
          label="Carrossel Kit Natal"
          href="#post-carrossel"
        />{" "}
        na frente.
      </p>
    </ChatProse>
  ),
  play: async ({ canvas }) => {
    const external = canvas.getByRole("link", { name: /Google Trends/ })
    await expect(external).toHaveAttribute("target", "_blank")
    await expect(external).toHaveAttribute("rel", "noopener noreferrer")
    await expect(external).toHaveAccessibleName(
      "Google Trends (abre numa aba nova)",
    )
    const internal = canvas.getByRole("link", { name: "aba Conteúdo" })
    await expect(internal).not.toHaveAttribute("target")
    await expect(getComputedStyle(internal).textDecorationLine).toBe(
      "underline",
    )
    const pill = canvas.getByRole("link", {
      description: "Campanha: Natal 2026 · ativa",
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

/* O link do modelo com `javascript:` ou `data:` vira texto; o externo segura o `rel` mesmo se o markdown mandar outro. */
export const UnsafeLinks: Story = {
  name: "Link inseguro vindo do modelo",
  render: () => (
    <ChatProse>
      <p>
        Veja o <ChatProseLink href={scriptUrl}>relatório</ChatProseLink>, a{" "}
        <ChatProseLink href="data:text/html,oi">planilha</ChatProseLink> e o{" "}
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
    for (const text of ["relatório", "planilha"]) {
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

/* Com o `textLink` do recibo ou o sublinhado no hover do bloco de métricas, o link inseguro também não parece link. */
export const UnsafeTextLink: Story = {
  name: "Link inseguro com estilo de link",
  render: () => (
    <p className="flex gap-4">
      <ChatProseLink href={scriptUrl} className={textLink}>
        Ver post
      </ChatProseLink>
      <ChatProseLink
        href="data:text/html,oi"
        className={`${textLink} no-underline hover:underline`}
      >
        Abrir no Gerenciador
      </ChatProseLink>
    </p>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryAllByRole("link")).toHaveLength(0)
    for (const text of ["Ver post", "Abrir no Gerenciador"]) {
      const plain = canvas.getByText(text)
      await expect(getComputedStyle(plain).textDecorationLine).toBe("none")
      await userEvent.hover(plain)
      await expect(getComputedStyle(plain).textDecorationLine).toBe("none")
    }
  },
}

/* `//host` e `/\host` saem do app sem dizer http e abrem numa aba nova; o mailto: abre o e-mail na mesma aba. */
export const SchemelessLinks: Story = {
  name: "Link sem protocolo para outro site",
  render: () => (
    <ChatProse>
      <p>
        Compare o{" "}
        <ChatProseLink href="//trends.google.com/">Trends</ChatProseLink>, o{" "}
        <ChatProseLink href={"/\\trends.google.com/explore"}>
          Explorar
        </ChatProseLink>{" "}
        e escreva para o{" "}
        <ChatProseLink href="mailto:contato@exemplo.com">
          atendimento
        </ChatProseLink>
        .
      </p>
    </ChatProse>
  ),
  play: async ({ canvas }) => {
    for (const name of ["Trends", "Explorar"]) {
      const link = canvas.getByRole("link", { name: new RegExp(name) })
      await expect(link).toHaveAttribute("target", "_blank")
      await expect(link).toHaveAttribute("rel", "noopener noreferrer")
      await expect(link).toHaveAccessibleName(`${name} (abre numa aba nova)`)
    }
    const mail = canvas.getByRole("link", { name: "atendimento" })
    await expect(mail).not.toHaveAttribute("target")
  },
}

export const InlineCode: Story = {
  name: "Código inline (hashtag, UTM)",
  render: () => (
    <ChatProse>
      <p>
        Use a hashtag <code>#presentedenatal</code> em todas as peças e marque{" "}
        <code>@lumicosmeticos</code> no primeiro comentário.
      </p>
      <p>
        No link da bio, use <code>utm_campaign=kit_natal_2026</code> com{" "}
        <code>utm_source=instagram</code> e <code>utm_medium=bio</code>.
      </p>
    </ChatProse>
  ),
  play: async ({ canvas }) => {
    const code = canvas.getByText("#presentedenatal")
    await expect(getComputedStyle(code).fontSize).toBe("12.5px")
  },
}

const LONG_LINK =
  "https://example.com/kit-natal?utm_source=instagram&utm_medium=bio&utm_campaign=kit_natal_2026&utm_content=carrossel_capa_4x5"

/* O bloco que cabe fica fora do Tab; o da linha longa rola e vira região com foco. */
export const CodeBlock: Story = {
  name: "Bloco de código",
  render: () => (
    <ChatProse>
      <p>O cupom e o link com os parâmetros ficam assim:</p>
      <ChatProsePre>
        <code>NATAL15</code>
      </ChatProsePre>
      <ChatProsePre label="Código: link com UTM">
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
    const region = canvas.getByRole("region", { name: "Código: link com UTM" })
    await expect(region).toBe(long)
    await userEvent.tab()
    await expect(region).toHaveFocus()
    region.blur()
  },
}

const preRef = React.createRef<HTMLPreElement>()

/* Com o ref do app no `pre`, o bloco que rola ainda vira região com foco. */
export const CodeBlockWithRef: Story = {
  name: "Bloco de código, com o ref do app",
  render: () => (
    <ChatProse>
      <ChatProsePre ref={preRef} label="Código: link com UTM">
        <code>{LONG_LINK}</code>
      </ChatProsePre>
    </ChatProse>
  ),
  play: async ({ canvas }) => {
    const region = await canvas.findByRole("region", {
      name: "Código: link com UTM",
    })
    await expect(preRef.current).toBe(region)
    await expect(region).toHaveAttribute("tabindex", "0")
  },
}

const posts = [
  { post: "Carrossel do Kit Natal", reach: "21,4 mil", saves: "1.320" },
  { post: "Reels de bastidores", reach: "15,9 mil", saves: "412" },
  { post: "Post do frete grátis", reach: "4,1 mil", saves: "96" },
]

function PostsTable({ variant }: Pick<ChatProseTableProps, "variant">) {
  return (
    <ChatProse>
      <p>Os três posts da semana:</p>
      <ChatProseTable variant={variant}>
        <thead>
          <tr>
            <th>Post</th>
            <th align="right">Alcance</th>
            <th align="right">Salvamentos</th>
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

/* Uma tabela que cabe não vira região nem ganha parada de Tab; o nome é opcional. */
export const NarrowTable: Story = {
  name: "Tabela estreita",
  render: () => <PostsTable />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("region")).not.toBeInTheDocument()
    const box = canvasElement.querySelector("[data-chat-prose=table]")
    await expect(box).not.toHaveAttribute("tabindex")
    await expect(box).not.toHaveAttribute("data-overflow")
    await expect(canvas.getByRole("table")).toBeVisible()
    await expect(getComputedStyle(canvas.getByText("1.320")).textAlign).toBe(
      "right",
    )
  },
}

/* `framed`: moldura de 10px, só a divisória entre as linhas, 13px e a largura toda da coluna. */
export const FramedTable: Story = {
  name: "Tabela emoldurada",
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
      canvas.getByRole("cell", { name: "Reels de bastidores" }),
    )
    await expect(cell.borderTopWidth).toBe("1px")
    await expect(cell.borderLeftWidth).toBe("0px")
    await expect(cell.borderBottomWidth).toBe("0px")
    await expect(cell.whiteSpace).toBe("nowrap")
  },
}

/* A medida acompanha a coluna: estreitada, a tabela vira região com parada de Tab; de volta à largura, deixa de ser. */
export const TableThatStartsScrolling: Story = {
  name: "Tabela que passa a rolar",
  render: NarrowTable.render,
  play: async ({ canvas, canvasElement }) => {
    const column = canvasElement.querySelector<HTMLElement>(
      "[data-slot=chat-prose]",
    )
    await expect(canvas.queryByRole("region")).not.toBeInTheDocument()
    column?.style.setProperty("width", "160px")
    const region = await canvas.findByRole("region", { name: "Tabela" })
    await expect(region).toHaveAttribute("tabindex", "0")
    column?.style.removeProperty("width")
    await waitFor(() =>
      expect(canvas.queryByRole("region")).not.toBeInTheDocument(),
    )
  },
}

const columns = [
  "Data",
  "Formato",
  "Alcance",
  "Impressões",
  "Curtidas",
  "Comentários",
  "Salvamentos",
  "Compart.",
  "Cliques no link",
  "Engajamento",
]

const wideRows = [
  [
    "Carrossel do Kit Natal",
    "qui, 3 dez",
    "Carrossel",
    "21,4 mil",
    "34,8 mil",
    "2.184",
    "96",
    "1.320",
    "412",
    "638",
    "9,2%",
  ],
  [
    "Reels de bastidores",
    "sáb, 5 dez",
    "Reels",
    "15,9 mil",
    "22,1 mil",
    "1.402",
    "58",
    "412",
    "233",
    "201",
    "6,8%",
  ],
  [
    "Post do frete grátis",
    "seg, 7 dez",
    "Imagem",
    "4,1 mil",
    "5,6 mil",
    "318",
    "12",
    "96",
    "41",
    "187",
    "4,3%",
  ],
  [
    "Story com enquete",
    "ter, 8 dez",
    "Story",
    "6,8 mil",
    "7,2 mil",
    "0",
    "0",
    "0",
    "12",
    "88",
    "1,9%",
  ],
]

/* A coluna dá `--chat-breakout`: a tabela sai dela até 1000px, centrada. Se ainda não cabe,
   vira região que rola e recebe o foco. */
export const WideTable: Story = {
  name: "Tabela larga com rolagem",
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
      <p>Desempenho por post, de 3 a 8 dez:</p>
      <ChatProseTable
        label="Tabela: desempenho por post, role para o lado"
        wide
      >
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
    const region = canvas.getByRole("region", { name: /desempenho por post/ })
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

/* Fora da prosa, o `textLink` dá o sublinhado discreto a um <button> e a um <a>: acende no hover, e o foco do teclado ganha anel. */
export const TextLinkOutsideProse: Story = {
  name: "Link de texto fora da prosa",
  render: () => (
    <p className="text-[13px] text-muted-foreground">
      A imagem 3 parou no filtro de segurança.{" "}
      <button type="button" className={textLink}>
        Editar pedido
      </button>{" "}
      ou{" "}
      <a href="#politica" className={textLink}>
        ver a política de imagens
      </a>
    </p>
  ),
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", { name: "Editar pedido" })
    const link = canvas.getByRole("link", { name: "ver a política de imagens" })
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

/* Um componente do kit dentro da resposta (tem `data-slot`) fica com o próprio estilo. */
export const KitComponentsInside: Story = {
  name: "Componentes dentro da resposta",
  render: () => (
    <ChatProse>
      <p>Separei o desempenho da semana:</p>
      <ChatCard>
        <ChatCardHeader icon={IconChartBar}>
          <ChatCardTitle>Desempenho do Kit Natal</ChatCardTitle>
        </ChatCardHeader>
        <ChatCardBody>
          <p>Alcance de 48,2 mil, 12% acima da semana anterior.</p>
          <a href="#posts">Ver os posts</a>
          <ul>
            <li>Carrossel do Kit Natal</li>
          </ul>
        </ChatCardBody>
      </ChatCard>
      <div
        data-slot="copy-block"
        className="my-3 rounded-xl ring-1 ring-border"
      >
        <pre className="px-3 py-2">
          <code>utm_campaign=kit_natal_2026</code>
        </pre>
      </div>
      <p>Quer que eu repita o formato na sexta?</p>
    </ChatProse>
  ),
  play: async ({ canvas, canvasElement }) => {
    const outside = canvas.getByText("Separei o desempenho da semana:")
    await expect(getComputedStyle(outside).marginBottom).toBe("8px")
    const inside = canvas.getByText(/Alcance de 48,2 mil/)
    await expect(getComputedStyle(inside).marginBottom).toBe("0px")
    const link = canvas.getByRole("link", { name: "Ver os posts" })
    await expect(getComputedStyle(link).textDecorationLine).toBe("none")
    const item = canvas.getByRole("listitem")
    await expect(getComputedStyle(item).listStyleType).toBe("none")
    const pre = canvasElement.querySelector("pre") as HTMLElement
    await expect(getComputedStyle(pre).marginTop).toBe("0px")
    await expect(getComputedStyle(pre).backgroundColor).toBe("rgba(0, 0, 0, 0)")
    const code = canvas.getByText("utm_campaign=kit_natal_2026")
    await expect(getComputedStyle(code).paddingLeft).toBe("0px")
  },
}
