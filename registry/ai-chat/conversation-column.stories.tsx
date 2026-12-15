import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconBrandInstagram, IconSearch } from "@tabler/icons-react"
import * as React from "react"
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { AgentMessage } from "./agent-message"
import { formatCompact, formatCurrency, formatPercent } from "./chat-format"
import { ChatProseTable } from "./chat-prose"
import { ChatScreen } from "./chat-screen"
import { ChatTime } from "./chat-time"
import {
  ConversationColumn,
  type ConversationColumnApi,
} from "./conversation-column"
import { SceneLineComposer } from "./fixtures/chat-scene"
import { withCoarsePointer, withHover } from "./fixtures/css-state"
import { ANCHOR_OFFSET, NewMessagesDivider } from "./new-messages-divider"
import { UserMessage } from "./user-message"
import { WorkRow } from "./work-row"
import { WorkingIndicator } from "./working-indicator"

const meta = {
  title: "AI Chat/Tela/Coluna da conversa",
  component: ConversationColumn,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: {
    label: "Conversa com Pesquisa de pauta",
    onPinnedChange: fn(),
    onScrollSettle: fn(),
    onLoadOlder: fn(),
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className="overflow-hidden rounded-xl ring-1 ring-border"
        style={{ width: 336, height: 250, ...parameters.frame }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ConversationColumn>

export default meta
type Story = StoryObj<typeof meta>

const ask = "Me traz pautas para a semana do Natal"
const now = new Date("2026-12-10T14:40:00-03:00")
const yesterday = "2026-12-09T18:40:00-03:00"

function Say({ children }: { children: React.ReactNode }) {
  return <AgentMessage agentName="Pesquisa de pauta">{children}</AgentMessage>
}

function Pane({
  working = false,
  children,
}: {
  working?: boolean
  children: React.ReactNode
}) {
  return (
    <ChatScreen
      composer={
        <SceneLineComposer
          label="Mensagem para a Pesquisa de pauta"
          placeholder="Peça algo…"
          working={working}
        />
      }
    >
      {children}
    </ChatScreen>
  )
}

const pautas = [
  {
    lead: "Presente de última hora.",
    text: `A busca por “presente de natal” subiu ${formatPercent(38)} nesta semana.`,
  },
  {
    lead: "Bastidores da embalagem.",
    text: "Posts de bastidores tiveram 2,1 vezes mais salvamentos em novembro.",
  },
  {
    lead: "Rotina de verão.",
    text: "Protetor e hidratante aparecem juntos em 1 de cada 4 buscas de skincare.",
  },
  {
    lead: `Amigo secreto até ${formatCurrency(100, { cents: false })}.`,
    text: "O kit menor cabe na faixa mais buscada.",
  },
]

const words = (text: string) => text.split(" ").length
const pautaWords = pautas.reduce((sum, { text }) => sum + words(text), 0)

/* O texto chega de duas em duas palavras, como uma resposta em streaming. */
function useStream(total: number, running: boolean, every = 60) {
  const [shown, setShown] = React.useState(0)
  React.useEffect(() => {
    if (!running || shown >= total) return
    const id = window.setTimeout(() => setShown((n) => n + 2), every)
    return () => window.clearTimeout(id)
  }, [running, shown, total, every])
  return Math.min(shown, total)
}

function streamed(shown: number) {
  let left = shown
  const out: typeof pautas = []
  for (const pauta of pautas) {
    if (left <= 0) break
    out.push({
      ...pauta,
      text: pauta.text.split(" ").slice(0, left).join(" "),
    })
    left -= words(pauta.text)
  }
  return out
}

function gapOf(viewport: HTMLElement) {
  return viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight
}

const jumpName = /^Ir para a mensagem mais recente/

/* Enquanto está a até 4px do fim, cada palavra nova mantém a conversa no fim. */
export const Pinned: Story = {
  name: "Presa ao fim (acompanha o texto novo)",
  render: function Render(args) {
    const shown = useStream(pautaWords, true)
    return (
      <Pane working>
        <ConversationColumn {...args} working>
          <UserMessage text={ask} />
          <WorkRow
            icon={IconSearch}
            verb="Leu"
            object="120 buscas sobre presentes de Natal"
          />
          <WorkRow
            icon={IconBrandInstagram}
            verb="Viu"
            object="18 posts de marcas parecidas"
          />
          <Say>
            <p>Separei 5 pautas, da mais forte para a mais fraca:</p>
            {shown > 0 && (
              <ol>
                {streamed(shown).map((pauta) => (
                  <li key={pauta.lead}>
                    <b>{pauta.lead}</b> {pauta.text}
                  </li>
                ))}
              </ol>
            )}
          </Say>
          <WorkingIndicator />
        </ConversationColumn>
      </Pane>
    )
  },
  play: async ({ args, canvas, canvasElement }) => {
    const viewport = canvas.getByRole("log", {
      name: "Conversa com Pesquisa de pauta",
    })
    await expect(viewport).toHaveAttribute("aria-live", "off")
    await expect(
      within(viewport).getByRole("heading", { name: "Você disse" }),
    ).toBeInTheDocument()
    const start = viewport.scrollHeight
    await waitFor(() =>
      expect(viewport.scrollHeight).toBeGreaterThan(start + 40),
    )
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    // O stream vai de 60 em 60 ms: no runner lento da CI, a frase do fim demora mais que 5 s.
    await waitFor(
      () =>
        expect(canvas.getByText(/cabe na faixa mais buscada/)).toBeVisible(),
      { timeout: 10_000 },
    )
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await expect(
      canvasElement.querySelector('[data-slot="conversation-column"]'),
    ).toHaveAttribute("data-pinned")
    await expect(args.onPinnedChange).not.toHaveBeenCalledWith(false)
    await expect(canvas.queryByRole("button", { name: jumpName })).toBeNull()
  },
}

const reply =
  "Comecei pelas buscas de ontem: presente de última hora segue em alta e a procura por kits até cem reais dobrou."

/* Rolar para cima solta: o texto novo não puxa a vista e o botão conta as linhas novas.
   Alt+End, como o botão, volta ao fim e segue o texto que chega. */
export const Detached: Story = {
  name: "Solta (pessoa rolou para cima)",
  render: function Render(args) {
    const [started, setStarted] = React.useState(false)
    const shown = useStream(words(reply), started, 150)
    return (
      <Pane working>
        <ConversationColumn
          {...args}
          working
          onPinnedChange={(pinned) => {
            args.onPinnedChange?.(pinned)
            if (!pinned) setStarted(true)
          }}
        >
          <ChatTime
            date={yesterday}
            format="relative"
            now={now}
            className="px-2"
          />
          <Say>
            <p>
              As pautas de bastidores foram as melhores de novembro: 3 dos 5
              posts com mais salvamentos mostravam a embalagem sendo montada.
            </p>
          </Say>
          <UserMessage text={ask} />
          <WorkRow
            icon={IconSearch}
            verb="Leu"
            object="120 buscas sobre presentes de Natal"
          />
          {started && (
            <WorkRow
              icon={IconBrandInstagram}
              verb="Viu"
              object="18 posts de marcas parecidas"
            />
          )}
          {shown > 0 && (
            <Say>
              <p>{reply.split(" ").slice(0, shown).join(" ")}</p>
            </Say>
          )}
          <WorkingIndicator />
        </ConversationColumn>
      </Pane>
    )
  },
  play: async ({ args, canvas }) => {
    const viewport = canvas.getByRole("log")
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await expect(canvas.queryByRole("button", { name: jumpName })).toBeNull()
    viewport.scrollTo({ top: 0 })
    await waitFor(() => expect(args.onPinnedChange).toHaveBeenCalledWith(false))
    const jump = await canvas.findByRole("button", { name: jumpName })
    await waitFor(() => expect(jump).toBeVisible())
    await waitFor(
      () =>
        expect(jump).toHaveAccessibleName(
          "Ir para a mensagem mais recente, 2 novas",
        ),
      { timeout: 5000 },
    )
    await expect(viewport.scrollTop).toBe(0)
    await expect(canvas.queryByText(/dobrou\.$/)).toBeNull()
    await userEvent.keyboard("{Alt>}{End}{/Alt}")
    await waitFor(() => expect(canvas.getByText(/dobrou\.$/)).toBeVisible(), {
      timeout: 5000,
    })
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await expect(viewport).toHaveFocus()
    await expect(args.onPinnedChange).toHaveBeenLastCalledWith(true)
    await expect(canvas.queryByRole("button", { name: jumpName })).toBeNull()
    viewport.scrollTo({ top: 0 })
    const again = await canvas.findByRole("button", {
      name: "Ir para a mensagem mais recente",
    })
    await waitFor(() => expect(again).toBeVisible())
    await userEvent.click(again)
    await waitFor(() => expect(gapOf(viewport)).toBeLessThan(1))
    await expect(viewport).toHaveFocus()
    await waitFor(() =>
      expect(canvas.queryByRole("button", { name: jumpName })).toBeNull(),
    )
    viewport.scrollTo({ top: 0 })
    await expect(
      await canvas.findByRole("button", {
        name: "Ir para a mensagem mais recente",
      }),
    ).toBeInTheDocument()
    viewport.blur()
  },
}

/* O polegar aparece quando a pessoa rola e some 600ms depois. A volta ao fim pelo
   botão ou Alt+End também avisa a parada, presa, e o app esquece a posição. */
export const Scrollbar: Story = {
  name: "Barra de rolagem visível só ao rolar",
  render: (args) => (
    <Pane>
      <ConversationColumn {...args}>
        <UserMessage text={ask} />
        <WorkRow
          icon={IconSearch}
          verb="Leu"
          object="120 buscas sobre presentes"
        />
        <Say>
          <p>
            Separei 5 pautas para a semana do Natal, da mais forte para a mais
            fraca.
          </p>
          <ol>
            {pautas.slice(0, 3).map((pauta) => (
              <li key={pauta.lead}>
                <b>{pauta.lead}</b> {pauta.text}
              </li>
            ))}
          </ol>
        </Say>
      </ConversationColumn>
    </Pane>
  ),
  play: async ({ args, canvas }) => {
    const viewport = canvas.getByRole("log")
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await new Promise((resolve) => window.setTimeout(resolve, 800))
    await expect(viewport).not.toHaveAttribute("data-scrolling")
    await expect(args.onScrollSettle).not.toHaveBeenCalled()
    await userEvent.tab()
    await expect(viewport).toHaveFocus()
    const rest = getComputedStyle(viewport).scrollbarColor
    await expect(getComputedStyle(viewport).scrollbarWidth).toBe("thin")
    await expect(rest).toMatch(
      /^(transparent|rgba\(0, 0, 0, 0\)) (transparent|rgba\(0, 0, 0, 0\))$/,
    )
    fireEvent.wheel(viewport, { deltaY: -90 })
    viewport.scrollBy({ top: -90 })
    await waitFor(() => expect(viewport).toHaveAttribute("data-scrolling"))
    const scrolling = getComputedStyle(viewport).scrollbarColor
    await expect(scrolling).not.toBe(rest)
    await expect(scrolling).toMatch(/\/ 0\.2\)/)
    await withHover(viewport, () =>
      expect(getComputedStyle(viewport).scrollbarColor).toMatch(/\/ 0\.4\)/),
    )
    await waitFor(
      () => expect(viewport).not.toHaveAttribute("data-scrolling"),
      {
        timeout: 2000,
      },
    )
    await expect(getComputedStyle(viewport).scrollbarColor).toBe(rest)
    await expect(args.onScrollSettle).toHaveBeenLastCalledWith({
      scrollTop: viewport.scrollTop,
      pinned: false,
    })
    await userEvent.click(await canvas.findByRole("button", { name: jumpName }))
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await expect(viewport).not.toHaveAttribute("data-scrolling")
    await waitFor(
      () =>
        expect(args.onScrollSettle).toHaveBeenLastCalledWith({
          scrollTop: viewport.scrollTop,
          pinned: true,
        }),
      { timeout: 2000 },
    )
    fireEvent.wheel(viewport, { deltaY: -90 })
    viewport.scrollBy({ top: -90 })
    await waitFor(
      () =>
        expect(args.onScrollSettle).toHaveBeenLastCalledWith({
          scrollTop: viewport.scrollTop,
          pinned: false,
        }),
      { timeout: 2000 },
    )
    await userEvent.click(
      canvas.getByRole("textbox", {
        name: "Mensagem para a Pesquisa de pauta",
      }),
    )
    await userEvent.keyboard("{Alt>}{End}{/Alt}")
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await waitFor(
      () =>
        expect(args.onScrollSettle).toHaveBeenLastCalledWith({
          scrollTop: viewport.scrollTop,
          pinned: true,
        }),
      { timeout: 2000 },
    )
    await new Promise((resolve) => window.setTimeout(resolve, 800))
    await expect(args.onScrollSettle).toHaveBeenCalledTimes(4)
    viewport.blur()
  },
}

const settle = () => new Promise((resolve) => window.setTimeout(resolve, 300))

function PostsRow() {
  return (
    <WorkRow
      icon={IconBrandInstagram}
      verb="Viu"
      object="18 posts de marcas parecidas"
    >
      <ul className="grid gap-0.5 text-[0.8125rem] leading-5 text-muted-foreground">
        <li>@belezaviva · kit com laço, {formatCompact(4100)} curtidas</li>
        <li>@casadeflor · bastidores, {formatCompact(2800)} salvamentos</li>
        <li>@pelefeliz · amigo secreto, {formatCompact(1900)} curtidas</li>
      </ul>
    </WorkRow>
  )
}

/* Abrir ou fechar uma linha deixa o topo dela parado, mesmo presa ao fim. End no log volta ao fim. */
export const ExpandedRow: Story = {
  name: "Linha expandida mantém a posição",
  render: (args) => (
    <Pane>
      <ConversationColumn {...args}>
        <UserMessage text={ask} />
        <WorkRow
          icon={IconSearch}
          verb="Leu"
          object="120 buscas sobre presentes"
        />
        <PostsRow />
        <Say>
          <p>Separei 5 pautas para a semana do Natal.</p>
        </Say>
      </ConversationColumn>
    </Pane>
  ),
  play: async ({ canvas }) => {
    const viewport = canvas.getByRole("log")
    const row = canvas.getByRole("button", { name: /Viu 18 posts/ })
    const top = () => row.getBoundingClientRect().top
    const before = top()
    await expect(row).toHaveAttribute("aria-expanded", "false")
    await userEvent.click(row)
    await expect(row).toHaveAttribute("aria-expanded", "true")
    await waitFor(() => expect(canvas.getByText(/@belezaviva/)).toBeVisible())
    await settle()
    await expect(Math.abs(top() - before)).toBeLessThanOrEqual(1)
    await expect(gapOf(viewport)).toBeGreaterThan(4)
    await userEvent.click(row)
    await waitFor(() => expect(canvas.queryByText(/@belezaviva/)).toBeNull())
    await expect(Math.abs(top() - before)).toBeLessThanOrEqual(1)
    row.focus()
    await userEvent.keyboard("{Enter}")
    await settle()
    await expect(Math.abs(top() - before)).toBeLessThanOrEqual(1)
    const jump = await canvas.findByRole("button", { name: jumpName })
    await waitFor(() => expect(jump).toBeVisible())
    viewport.focus()
    await userEvent.keyboard("{End}")
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await waitFor(() =>
      expect(canvas.queryByRole("button", { name: jumpName })).toBeNull(),
    )
    viewport.blur()
  },
}

function YesterdayPage() {
  return (
    <>
      <ChatTime date={yesterday} format="relative" now={now} className="px-2" />
      <Say>
        <p>
          As pautas de bastidores foram as melhores de novembro: 3 dos 5 posts
          com mais salvamentos mostravam a embalagem.
        </p>
      </Say>
    </>
  )
}

/* O carregamento aparece na linha reservada do topo e as de ontem entram sem mexer na vista.
   A página seguinte não chega: a captura mostra o carregamento. */
export const LoadingOlder: Story = {
  name: "Carregando mensagens antigas no topo",
  render: function Render(args) {
    const [loaded, setLoaded] = React.useState(false)
    const [loading, setLoading] = React.useState(false)
    const timer = React.useRef(0)
    React.useEffect(() => () => window.clearTimeout(timer.current), [])
    const load = () => {
      args.onLoadOlder?.()
      setLoading(true)
      if (loaded) return
      timer.current = window.setTimeout(() => {
        setLoaded(true)
        setLoading(false)
      }, 400)
    }
    return (
      <Pane>
        <ConversationColumn
          {...args}
          initialScroll="top"
          hasOlder
          loadingOlder={loading}
          onLoadOlder={load}
        >
          {loaded && <YesterdayPage />}
          <UserMessage text={ask} />
          <Say>
            <p>
              Separei 5 pautas para a semana do Natal, da mais forte para a mais
              fraca.
            </p>
            <ol>
              {pautas.slice(0, 3).map((pauta) => (
                <li key={pauta.lead}>
                  <b>{pauta.lead}</b> {pauta.text}
                </li>
              ))}
            </ol>
          </Say>
        </ConversationColumn>
      </Pane>
    )
  },
  play: async ({ args, canvas, canvasElement }) => {
    const viewport = canvas.getByRole("log")
    const status = canvasElement.querySelector("[data-older]") as HTMLElement
    await waitFor(() =>
      expect(status).toHaveTextContent("Carregando mensagens anteriores"),
    )
    await expect(
      within(status).getByText("Carregando mensagens anteriores"),
    ).toHaveClass("sr-only")
    await expect(args.onLoadOlder).toHaveBeenCalledTimes(1)
    const today = canvas.getByText(ask)
    const offset = () =>
      today.getBoundingClientRect().top - viewport.getBoundingClientRect().top
    const before = offset()
    await waitFor(() =>
      expect(
        canvas.getByText(/foram as melhores de novembro/),
      ).toBeInTheDocument(),
    )
    await waitFor(() =>
      expect(Math.abs(offset() - before)).toBeLessThanOrEqual(1),
    )
    await expect(viewport.scrollTop).toBeGreaterThan(0)
    await waitFor(() => expect(args.onLoadOlder).toHaveBeenCalledTimes(2))
    viewport.scrollTo({ top: 0 })
    await waitFor(() => expect(viewport.scrollTop).toBe(0))
    await expect(status).toHaveTextContent("Carregando mensagens anteriores")
    await expect(canvas.getByText("ontem, 18:40")).toBeVisible()
  },
}

/* As linhas chegam depois de montar, como num fetch: a coluna pousa no divisor quando a
   primeira aparece, sem chamar `onPinnedChange` nem `onScrollSettle`. */
export const LateLanding: Story = {
  name: "Primeira página chega depois (pousa no divisor)",
  render: function Render(args) {
    const [arrived, setArrived] = React.useState(false)
    React.useEffect(() => {
      const id = window.setTimeout(() => setArrived(true), 200)
      return () => window.clearTimeout(id)
    }, [])
    return (
      <Pane>
        <ConversationColumn {...args} initialScroll="anchor">
          {arrived && <UserMessage text={ask} />}
          {arrived && <NewMessagesDivider anchor />}
          {arrived && (
            <Say>
              <p>Separei 5 pautas para a semana do Natal.</p>
              <ol>
                {pautas.map((pauta) => (
                  <li key={pauta.lead}>
                    <b>{pauta.lead}</b> {pauta.text}
                  </li>
                ))}
              </ol>
            </Say>
          )}
        </ConversationColumn>
      </Pane>
    )
  },
  play: async ({ args, canvas }) => {
    const viewport = canvas.getByRole("log")
    const divider = await canvas.findByRole("separator", {
      name: "Mensagens novas",
    })
    const offset = () =>
      divider.getBoundingClientRect().top - viewport.getBoundingClientRect().top
    await waitFor(() =>
      expect(Math.abs(offset() - ANCHOR_OFFSET)).toBeLessThanOrEqual(1),
    )
    await expect(gapOf(viewport)).toBeGreaterThan(4)
    await new Promise((resolve) => window.setTimeout(resolve, 800))
    await expect(Math.abs(offset() - ANCHOR_OFFSET)).toBeLessThanOrEqual(1)
    await expect(args.onPinnedChange).not.toHaveBeenCalled()
    await expect(args.onScrollSettle).not.toHaveBeenCalled()
  },
}

function DayReplies() {
  return ["Segunda", "Terça", "Quarta"].map((day) => (
    <Say key={day}>
      <p>
        {day}: as pautas que mais renderam, da mais forte para a mais fraca.
      </p>
      <ol>
        {pautas.map((pauta) => (
          <li key={pauta.lead}>
            <b>{pauta.lead}</b> {pauta.text}
          </li>
        ))}
      </ol>
    </Say>
  ))
}

function LongReply() {
  return (
    <>
      <UserMessage text={ask} />
      <DayReplies />
    </>
  )
}

const frames = () =>
  new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  )

/* Com o topo da linha acima da vista, abrir e fechar deixa parada a borda de baixo dela. */
export const ExpandedRowAbove: Story = {
  name: "Linha cortada no topo mantém a borda de baixo",
  render: (args) => (
    <Pane>
      <ConversationColumn {...args} initialScroll="top">
        <UserMessage text={ask} />
        <PostsRow />
        <DayReplies />
      </ConversationColumn>
    </Pane>
  ),
  play: async ({ canvas }) => {
    const viewport = canvas.getByRole("log")
    const row = canvas.getByRole("button", { name: /Viu 18 posts/ })
    const next = canvas.getByText(/^Segunda:/)
    const viewTop = () => viewport.getBoundingClientRect().top
    viewport.scrollTop += row.getBoundingClientRect().top - viewTop() + 12
    await waitFor(() =>
      expect(row.getBoundingClientRect().top).toBeLessThan(viewTop()),
    )
    await frames()
    const before = next.getBoundingClientRect().top
    row.focus({ preventScroll: true })
    await userEvent.keyboard("{Enter}")
    await expect(row).toHaveAttribute("aria-expanded", "true")
    await waitFor(() =>
      expect(canvas.getByText(/@belezaviva/)).toBeInTheDocument(),
    )
    await settle()
    await expect(
      Math.abs(next.getBoundingClientRect().top - before),
    ).toBeLessThanOrEqual(1)
    await expect(row.getBoundingClientRect().top).toBeLessThan(viewTop())
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(canvas.queryByText(/@belezaviva/)).toBeNull())
    await settle()
    await expect(
      Math.abs(next.getBoundingClientRect().top - before),
    ).toBeLessThanOrEqual(1)
    row.blur()
  },
}

/* No toque, a barra fica escondida mesmo durante a rolagem. */
export const TouchScrollbar: Story = {
  name: "Sem barra de rolagem no toque",
  render: (args) => (
    <Pane>
      <ConversationColumn {...args}>
        <LongReply />
      </ConversationColumn>
    </Pane>
  ),
  play: async ({ canvas }) => {
    const viewport = canvas.getByRole("log")
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    fireEvent.touchStart(viewport)
    viewport.scrollBy({ top: -90 })
    await waitFor(() => expect(viewport).toHaveAttribute("data-scrolling"))
    await expect(getComputedStyle(viewport).scrollbarWidth).toBe("thin")
    await withCoarsePointer(() =>
      expect(getComputedStyle(viewport).scrollbarWidth).toBe("none"),
    )
  },
}

/* PageUp, PageDown e Home ficam com o navegador: o log focado não os segura, e a rolagem que vem deles solta o fim. */
export const Keyboard: Story = {
  name: "Teclado rola o log",
  render: (args) => (
    <Pane>
      <ConversationColumn {...args}>
        <LongReply />
      </ConversationColumn>
    </Pane>
  ),
  play: async ({ args, canvas }) => {
    const viewport = canvas.getByRole("log")
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await expect(viewport).toHaveAttribute("tabindex", "0")
    viewport.focus()
    for (const key of ["PageUp", "PageDown", "Home", "ArrowUp", " "])
      await expect(fireEvent.keyDown(viewport, { key })).toBe(true)
    await expect(
      fireEvent.keyDown(viewport, { key: "End", shiftKey: true }),
    ).toBe(true)
    viewport.scrollTo({ top: 0 })
    await waitFor(() => expect(args.onPinnedChange).toHaveBeenCalledWith(false))
    await expect(
      await canvas.findByRole("button", { name: jumpName }),
    ).toBeInTheDocument()
    await expect(fireEvent.keyDown(viewport, { key: "End" })).toBe(false)
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await waitFor(() =>
      expect(args.onPinnedChange).toHaveBeenLastCalledWith(true),
    )
    viewport.blur()
  },
}

const columnApi = React.createRef<ConversationColumnApi>()

/* `scrollToBottom({ focus: false })` volta ao fim sem tirar o foco do composer; sem opções, foca o log. */
export const ScrollWithoutFocus: Story = {
  name: "Volta ao fim sem mover o foco",
  render: (args) => (
    <Pane>
      <ConversationColumn {...args} apiRef={columnApi}>
        <LongReply />
      </ConversationColumn>
    </Pane>
  ),
  play: async ({ canvas }) => {
    const viewport = canvas.getByRole("log")
    const field = canvas.getByRole("textbox", {
      name: "Mensagem para a Pesquisa de pauta",
    })
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    viewport.scrollTo({ top: 0 })
    await canvas.findByRole("button", { name: jumpName })
    field.focus()
    columnApi.current?.scrollToBottom({ focus: false })
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await expect(field).toHaveFocus()
    viewport.scrollTo({ top: 0 })
    await canvas.findByRole("button", { name: jumpName })
    columnApi.current?.scrollToBottom()
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await expect(viewport).toHaveFocus()
    viewport.blur()
  },
}

/* Só pede as antigas a até max(600px, 3 alturas da vista) do topo: aqui a vista é baixa e vale 600px. */
export const OlderLimit: Story = {
  name: "Limite para pedir as antigas",
  render: (args) => (
    <Pane>
      <ConversationColumn {...args} hasOlder>
        <LongReply />
      </ConversationColumn>
    </Pane>
  ),
  play: async ({ args, canvas }) => {
    const viewport = canvas.getByRole("log")
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    const limit = Math.max(600, viewport.clientHeight * 3)
    await expect(limit).toBe(600)
    await expect(viewport.scrollTop).toBeGreaterThan(limit + 40)
    viewport.scrollTo({ top: limit + 20 })
    await new Promise((resolve) => window.setTimeout(resolve, 300))
    await expect(args.onLoadOlder).not.toHaveBeenCalled()
    viewport.scrollTo({ top: limit - 20 })
    await waitFor(() => expect(args.onLoadOlder).toHaveBeenCalledTimes(1))
  },
}

const PAGE = 40

/* Cresce direto no DOM a cada quadro, como uma resposta chegando: muda de tamanho antes de o app renderizar o `loadingOlder`. */
function GrowingReply() {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    let frame = 0
    let height = 0
    const grow = () => {
      if (ref.current && height < 600)
        ref.current.style.height = `${++height}px`
      frame = requestAnimationFrame(grow)
    }
    frame = requestAnimationFrame(grow)
    return () => cancelAnimationFrame(frame)
  }, [])
  return <div ref={ref} />
}

type OlderPagesProps = React.ComponentProps<typeof ConversationColumn> & {
  trackLoading?: boolean
  growing?: boolean
}

function OlderPages({
  trackLoading = true,
  growing = false,
  onLoadOlder,
  ...args
}: OlderPagesProps) {
  const [pages, setPages] = React.useState(1)
  const [loading, setLoading] = React.useState(false)
  const timers = React.useRef<number[]>([])
  React.useEffect(
    () => () => {
      for (const timer of timers.current) window.clearTimeout(timer)
    },
    [],
  )
  const load = () => {
    onLoadOlder?.()
    setLoading(true)
    timers.current.push(
      window.setTimeout(() => {
        setPages((count) => count + 1)
        setLoading(false)
      }, 300),
    )
  }
  const first = PAGE * (3 - pages)
  return (
    <Pane>
      <ConversationColumn
        {...args}
        hasOlder={pages < 3}
        loadingOlder={trackLoading && loading}
        onLoadOlder={load}
      >
        {Array.from({ length: PAGE * pages }, (_, index) => (
          <p key={first + index} className="py-1">
            Dia {first + index + 1}: respostas aos comentários do Kit Natal.
          </p>
        ))}
        {growing && <GrowingReply />}
      </ConversationColumn>
    </Pane>
  )
}

/* A página que chega empurra a vista para longe do topo: a coluna compensa antes de medir e não pede outra. */
export const OlderOnePage: Story = {
  name: "Uma página antiga por vez",
  render: (args) => <OlderPages {...args} />,
  play: async ({ args, canvas }) => {
    const viewport = canvas.getByRole("log")
    const limit = () => Math.max(600, viewport.clientHeight * 3)
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await expect(viewport.scrollTop).toBeGreaterThan(limit())
    await new Promise((resolve) => window.setTimeout(resolve, 300))
    await expect(args.onLoadOlder).not.toHaveBeenCalled()
    viewport.scrollTo({ top: 40 })
    await waitFor(() => expect(args.onLoadOlder).toHaveBeenCalledTimes(1))
    await waitFor(() => expect(canvas.getByText(/^Dia 41:/)).toBeVisible())
    await new Promise((resolve) => window.setTimeout(resolve, 500))
    await expect(viewport.scrollTop).toBeGreaterThan(limit())
    await expect(args.onLoadOlder).toHaveBeenCalledTimes(1)
  },
}

async function playOlderWhileGrowing({
  args,
  canvas,
}: {
  args: { onLoadOlder?: () => void }
  canvas: ReturnType<typeof within>
}) {
  const viewport = canvas.getByRole("log")
  const limit = () => Math.max(600, viewport.clientHeight * 3)
  await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
  viewport.scrollTo({ top: 40 })
  await waitFor(() => expect(canvas.getByText(/^Dia 41:/)).toBeVisible())
  await new Promise((resolve) => window.setTimeout(resolve, 500))
  await expect(args.onLoadOlder).toHaveBeenCalledTimes(1)
  await expect(canvas.queryByText(/^Dia 1:/)).toBeNull()
  await expect(viewport.scrollTop).toBeGreaterThan(limit())
  viewport.scrollTo({ top: 40 })
  await waitFor(() => expect(args.onLoadOlder).toHaveBeenCalledTimes(2))
}

/* A resposta embaixo cresce no mesmo quadro da rolagem: a trava só cai quando a página chega, e a rolagem pede uma só. */
export const OlderWhileGrowing: Story = {
  name: "Uma página antiga com a resposta crescendo",
  render: (args) => <OlderPages {...args} growing />,
  play: playOlderWhileGrowing,
}

/* Sem `loadingOlder`, a trava cai quando a página aparece acima da âncora. */
export const OlderWithoutLoading: Story = {
  name: "Uma página antiga sem loadingOlder",
  render: (args) => <OlderPages {...args} growing trackLoading={false} />,
  play: playOlderWhileGrowing,
}

const narrowTable = {
  label: "Pautas da semana",
  head: ["Pauta", "Alcance", "CTR"],
  rows: [
    ["Presente de última hora", "48,2 mil", "2,4%"],
    ["Bastidores da embalagem", "31,7 mil", "1,9%"],
  ],
}

const wideTable = {
  label: "Desempenho por pauta",
  head: [
    "Pauta",
    "Formato",
    "Alcance",
    "Impressões",
    "Cliques",
    "CTR",
    "Salvamentos",
    "Custo por compra",
  ],
  rows: [
    [
      "Presente de última hora",
      "Carrossel",
      "48,2 mil",
      "61,4 mil",
      "1.932",
      "2,4%",
      "1.320",
      "R$ 18,40",
    ],
    [
      "Bastidores da embalagem",
      "Reels",
      "31,7 mil",
      "40,2 mil",
      "1.204",
      "1,9%",
      "2.870",
      "R$ 22,10",
    ],
  ],
}

function BreakoutTable({ table }: { table: typeof narrowTable }) {
  return (
    <ChatProseTable wide label={table.label}>
      <thead>
        <tr>
          {table.head.map((head) => (
            <th key={head}>{head}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.rows.map((row) => (
          <tr key={row[0]}>
            {row.map((cell) => (
              <td key={cell}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </ChatProseTable>
  )
}

/* A tabela que cabe fica alinhada à coluna de 760px; a que não cabe cresce centrada até
   min(1000px, largura da vista − 2rem). */
export const Breakout: Story = {
  name: "Tabela larga sai da coluna",
  parameters: { frame: { width: 960, height: 420 } },
  render: (args) => (
    <Pane>
      <ConversationColumn {...args} initialScroll="top">
        <Say>
          <p>As duas pautas mais fortes da semana:</p>
          <BreakoutTable table={narrowTable} />
          <p>E o desempenho completo de cada uma:</p>
          <BreakoutTable table={wideTable} />
        </Say>
      </ConversationColumn>
    </Pane>
  ),
  play: async ({ canvas, canvasElement }) => {
    const viewport = canvas.getByRole("log")
    const list = canvasElement.querySelector<HTMLElement>(
      '[data-slot="conversation-list"]',
    )
    const tables = canvasElement.querySelectorAll("table")
    const text = canvas.getByText("As duas pautas mais fortes da semana:")
    if (!list || tables.length !== 2) throw new Error("a coluna não renderizou")
    const column = text.getBoundingClientRect()
    const area = viewport.getBoundingClientRect()
    const [narrow, wide] = [...tables].map((table) =>
      table.getBoundingClientRect(),
    )
    await expect(list.getBoundingClientRect().width).toBeLessThanOrEqual(760)
    await expect(narrow.width).toBeLessThan(column.width)
    await expect(Math.abs(narrow.left - column.left)).toBeLessThanOrEqual(1)
    await expect(wide.width).toBeGreaterThan(760)
    await expect(wide.width).toBeLessThanOrEqual(
      Math.min(1000, viewport.clientWidth - 32) + 1,
    )
    await expect(wide.left).toBeGreaterThanOrEqual(area.left + 15)
    await expect(
      Math.abs(wide.left + wide.width / 2 - (column.left + column.width / 2)),
    ).toBeLessThanOrEqual(1)
    await expect(canvasElement.querySelector("[data-overflow]")).toBeNull()
  },
}
