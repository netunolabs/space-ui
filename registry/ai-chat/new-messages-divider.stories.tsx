import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconClock } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"

import { AgentHeader } from "./agent-header"
import { AgentMessage } from "./agent-message"
import { ChatScreen } from "./chat-screen"
import { ChatTime } from "./chat-time"
import { SceneLineComposer } from "./fixtures/chat-scene"
import {
  type CutoffItem,
  findNewMessagesCutoff,
  NewMessagesDivider,
  useNewMessagesCutoff,
} from "./new-messages-divider"
import { UserMessage } from "./user-message"
import { WorkRow } from "./work-row"

const LAST_SEEN = "2026-12-09T18:45:00-03:00"
const NOW = "2026-12-10T09:00:00-03:00"

type Row = CutoffItem & {
  kind: "me" | "say" | "work"
  text: string
  body?: React.ReactNode
  dim?: boolean
}

const ROWS: Row[] = [
  {
    id: "m1",
    kind: "me",
    own: true,
    createdAt: "2026-12-09T18:39:00-03:00",
    text: "Me avisa quando aparecer pauta nova para a semana",
  },
  {
    id: "m2",
    kind: "say",
    createdAt: "2026-12-09T18:40:00-03:00",
    text: "Combinado. Olho as buscas e os comentários todo dia às 8h e te trago o que aparecer.",
  },
  {
    id: "m3",
    kind: "work",
    createdAt: "2026-12-10T08:00:00-03:00",
    text: "Rotina das 8h",
  },
  {
    id: "m4",
    kind: "say",
    createdAt: "2026-12-10T08:02:00-03:00",
    text: "Encontrei 5 pautas para esta semana. A mais forte: presente de última hora, porque a busca por “presente de natal” subiu 38%.",
  },
]

const PAUTAS = [
  ["Presente de última hora.", "A busca por “presente de natal” subiu 38%."],
  ["Bastidores da embalagem.", "2,1 vezes mais salvamentos em novembro."],
  ["Rotina de verão.", "Protetor e hidratante andam juntos."],
  ["Amigo secreto até R$ 100.", "O kit menor cabe na faixa mais buscada."],
  ["Dúvidas de prazo.", "7 dos 48 comentários de ontem perguntavam do dia 24."],
]

function RowView({ row }: { row: Row }) {
  if (row.kind === "me") return <UserMessage text={row.text} />
  if (row.kind === "work")
    return (
      <WorkRow
        icon={IconClock}
        verb={row.text}
        statusText={<span className="text-sm">· hoje</span>}
      />
    )
  return (
    <>
      <AgentMessage agentName="Pesquisa de pauta" dimmed={row.dim}>
        {row.body ?? <p>{row.text}</p>}
      </AgentMessage>
      {row.id === "m2" && (
        <ChatTime
          date={row.createdAt}
          format="relative"
          now={NOW}
          className="px-2"
        />
      )}
    </>
  )
}

type TimelineProps = {
  rows: Row[]
  lastSeenAt?: string
  hasOlder?: boolean
  anchor?: boolean
  dividerRef?: React.Ref<HTMLDivElement>
}

function Timeline({
  rows,
  lastSeenAt,
  hasOlder,
  anchor,
  dividerRef,
}: TimelineProps) {
  const cutoff = useNewMessagesCutoff(rows, {
    lastSeenAt,
    hasOlder,
    conversationId: "pautas",
  })
  return (
    <div className="mx-auto flex w-full max-w-190 flex-col gap-2 p-4">
      {rows.map((row) => (
        <React.Fragment key={row.id}>
          {row.id === cutoff && (
            <NewMessagesDivider ref={dividerRef} anchor={anchor} />
          )}
          <RowView row={row} />
        </React.Fragment>
      ))}
    </div>
  )
}

const surface =
  "w-[516px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border"

const meta = {
  title: "AI Chat/Tela/Divisor de novas",
  component: NewMessagesDivider,
  tags: ["autodocs"],
} satisfies Meta<typeof NewMessagesDivider>

export default meta
type Story = StoryObj<typeof meta>

/* Antes do primeiro item que chegou depois da visita: a linha de trabalho das 8h. */
export const BeforeFirstUnseen: Story = {
  name: "Visível antes do primeiro item não visto",
  render: () => (
    <div className={surface}>
      <Timeline rows={ROWS} lastSeenAt={LAST_SEEN} />
    </div>
  ),
  play: async ({ canvas }) => {
    const divider = canvas.getByRole("separator", { name: "Mensagens novas" })
    await expect(divider).toHaveTextContent("Novas")
    await expect(canvas.getAllByRole("separator")).toHaveLength(1)
    await expect(divider.nextElementSibling).toHaveTextContent("Rotina das 8h")
    await expect(divider.offsetHeight).toBe(24)
  },
}

/* A pessoa já viu tudo: nada é novo e o divisor não aparece. */
export const NothingNew: Story = {
  name: "Sem novidades (não aparece)",
  render: () => (
    <div className={surface}>
      <Timeline rows={ROWS} lastSeenAt="2026-12-10T08:30:00-03:00" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Rotina das 8h")).toBeVisible()
    await expect(canvas.queryByRole("separator")).toBeNull()
  },
}

const LIST_REPLY = (
  <>
    <p>Encontrei 5 pautas para esta semana:</p>
    <ol>
      {PAUTAS.map(([title, text]) => (
        <li key={title}>
          <b>{title}</b> {text}
        </li>
      ))}
    </ol>
  </>
)

const gapOf = (divider: Element, scroller: Element) =>
  Math.round(
    divider.getBoundingClientRect().top - scroller.getBoundingClientRect().top,
  )

/* Cresce o conteúdo acima do divisor, como uma imagem que termina de carregar. */
function growAbove(scroller: HTMLElement) {
  const block = document.createElement("div")
  block.style.height = "120px"
  scroller.firstElementChild?.prepend(block)
  return block
}

/* Um bloco novo direto na caixa que rola, acima da conversa, como o aviso de mensagens anteriores. */
function insertAbove(scroller: HTMLElement) {
  const block = document.createElement("div")
  block.style.height = "120px"
  scroller.prepend(block)
  return block
}

const frames = () =>
  new Promise((done) =>
    requestAnimationFrame(() => requestAnimationFrame(done)),
  )

const landedDivider = React.createRef<HTMLDivElement>()

/* Ao abrir, o divisor fica 16px abaixo do topo e continua lá quando o conteúdo cresce ou ganha um bloco, até a pessoa rolar. O ref de quem usa não tira o pouso. */
export const OpensAtDivider: Story = {
  name: "Conversa abre parada nele",
  render: () => (
    <div className={cn(surface, "h-[360px]")}>
      <ChatScreen
        mobile={false}
        header={
          <AgentHeader
            agent={{ name: "Pesquisa de pauta", hue: "saturno" }}
            title="Pautas da semana"
          />
        }
        composer={
          <SceneLineComposer
            label="Mensagem para a Pesquisa de pauta"
            placeholder="Peça algo à Pesquisa de pauta…"
          />
        }
      >
        <div
          className="min-h-0 flex-1 overflow-y-auto [overflow-anchor:none]"
          data-testid="scroller"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a caixa que rola precisa do foco para rolar pelo teclado.
          tabIndex={0}
          role="log"
          aria-label="Conversa com Pesquisa de pauta"
        >
          <Timeline
            rows={[
              ROWS[0],
              { ...ROWS[1], dim: true },
              ROWS[2],
              { ...ROWS[3], body: LIST_REPLY },
            ]}
            lastSeenAt={LAST_SEEN}
            anchor
            dividerRef={landedDivider}
          />
        </div>
      </ChatScreen>
    </div>
  ),
  play: async ({ canvas }) => {
    const scroller = canvas.getByTestId("scroller")
    const divider = canvas.getByRole("separator", { name: "Mensagens novas" })
    await expect(landedDivider.current).toBe(divider)
    await waitFor(() => expect(scroller.scrollTop).toBeGreaterThan(0))
    await waitFor(() => expect(gapOf(divider, scroller)).toBe(16))
    const image = growAbove(scroller)
    await waitFor(() => expect(gapOf(divider, scroller)).toBe(16))
    const notice = insertAbove(scroller)
    await waitFor(() => expect(gapOf(divider, scroller)).toBe(16))
    notice.remove()
    await waitFor(() => expect(gapOf(divider, scroller)).toBe(16))
    scroller.focus()
    await userEvent.keyboard("{ArrowUp}")
    scroller.scrollTop = 0
    const before = gapOf(divider, scroller)
    const late = growAbove(scroller)
    await frames()
    await expect(gapOf(divider, scroller)).toBeGreaterThanOrEqual(before + 120)
    image.remove()
    late.remove()
    scroller.scrollTop += gapOf(divider, scroller) - 16
    await expect(gapOf(divider, scroller)).toBe(16)
    scroller.blur()
  },
}

/* O corte vale a visita inteira: uma mensagem que chega depois não move o divisor. */
export const FrozenOnArrival: Story = {
  name: "Fica no lugar quando chega mensagem nova",
  render: function Render() {
    const [rows, setRows] = React.useState(ROWS)
    const arrive = () =>
      setRows((current) => [
        ...current,
        {
          id: `m${current.length + 1}`,
          kind: "say",
          createdAt: "2026-12-10T09:12:00-03:00",
          text: "Mais uma: o Kit Natal voltou ao estoque.",
        },
      ])
    return (
      <div className="flex flex-col items-start gap-3">
        <div className={surface}>
          <Timeline rows={rows} lastSeenAt={LAST_SEEN} />
        </div>
        <Button variant="raised" size="compact" onClick={arrive}>
          Chegar mensagem nova
        </Button>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const divider = canvas.getByRole("separator", { name: "Mensagens novas" })
    await userEvent.click(
      canvas.getByRole("button", { name: "Chegar mensagem nova" }),
    )
    await canvas.findByText("Mais uma: o Kit Natal voltou ao estoque.")
    await expect(canvas.getAllByRole("separator")).toHaveLength(1)
    await expect(canvas.getByRole("separator")).toBe(divider)
    await expect(divider.nextElementSibling).toHaveTextContent("Rotina das 8h")
    canvas.getByRole("button", { name: "Chegar mensagem nova" }).blur()
  },
}

const OWN_AFTER: Row = {
  id: "m2b",
  kind: "me",
  own: true,
  createdAt: "2026-12-10T07:50:00-03:00",
  text: "Achou alguma coisa?",
}

/* A mensagem da própria pessoa nunca abre as novas, e um corte numa página não carregada não aparece. */
export const SkipsOwnAndUnloaded: Story = {
  name: "Pula as mensagens da pessoa e as páginas não carregadas",
  render: () => (
    <div className="grid gap-4">
      <section
        aria-label="Mensagem da pessoa depois da visita"
        className={surface}
      >
        <Timeline
          rows={[...ROWS.slice(0, 2), OWN_AFTER, ...ROWS.slice(2)]}
          lastSeenAt={LAST_SEEN}
        />
      </section>
      <section aria-label="Corte numa página não carregada" className={surface}>
        <Timeline rows={ROWS.slice(2)} lastSeenAt={LAST_SEEN} hasOlder />
      </section>
    </div>
  ),
  play: async ({ canvas }) => {
    const own = within(
      canvas.getByRole("region", {
        name: "Mensagem da pessoa depois da visita",
      }),
    )
    const divider = own.getByRole("separator", { name: "Mensagens novas" })
    const bubble = own.getByText("Achou alguma coisa?")
    await expect(
      bubble.compareDocumentPosition(divider) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    await expect(divider.nextElementSibling).toHaveTextContent("Rotina das 8h")
    const unloaded = within(
      canvas.getByRole("region", { name: "Corte numa página não carregada" }),
    )
    await expect(unloaded.getByText("Rotina das 8h")).toBeVisible()
    await expect(unloaded.queryByRole("separator")).toBeNull()
    await expect(
      findNewMessagesCutoff([OWN_AFTER, ...ROWS.slice(2)], {
        lastSeenAt: LAST_SEEN,
      }),
    ).toBe("m3")
    await expect(
      findNewMessagesCutoff(ROWS.slice(2), {
        lastSeenAt: LAST_SEEN,
        hasOlder: true,
      }),
    ).toBeNull()
  },
}
