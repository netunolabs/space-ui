import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBrandMeta,
  IconChartBar,
  IconChevronDown,
  IconFileText,
  IconPlugConnected,
  IconRefresh,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { AgentAvatar, type AgentHue } from "./agent-avatar"
import {
  AgentHeader,
  type AgentProfile,
  type AgentStatus,
} from "./agent-header"
import { AgentMessage } from "./agent-message"
import { formatCurrency, formatPercent } from "./chat-format"
import { ChatScreen } from "./chat-screen"
import { ChatTime } from "./chat-time"
import { ConversationColumn } from "./conversation-column"
import {
  ConversationError,
  ConversationErrorAction,
} from "./conversation-error"
import { SceneBanner, SceneLineComposer } from "./fixtures/chat-scene"
import {
  ANCHOR_OFFSET,
  CONVERSATION_ANCHOR,
  NewMessagesDivider,
} from "./new-messages-divider"
import {
  chatLanding,
  SidebarAgentItem,
  type SidebarAgentStatus,
} from "./sidebar-agent-item"
import { UserMessage } from "./user-message"
import { WorkRow } from "./work-row"
import { WorkingIndicator } from "./working-indicator"

const meta = {
  title: "AI Chat/Tela/Abrir o chat pela sidebar",
  component: SidebarAgentItem,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: {
    name: "Mídia paga",
    hue: "mare",
    status: "working",
    href: "/agentes/midia",
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className="max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl ring-1 ring-border"
        style={{ width: 512, height: 384, ...parameters.frame }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SidebarAgentItem>

export default meta
type Story = StoryObj<typeof meta>

type Agent = {
  id: string
  name: string
  hue: AgentHue
  status: SidebarAgentStatus
}

const agents: Agent[] = [
  {
    id: "community",
    name: "Community manager",
    hue: "netuno",
    status: "waiting",
  },
  { id: "midia", name: "Mídia paga", hue: "mare", status: "working" },
  {
    id: "verba",
    name: "Controle de verba",
    hue: "nebulosa",
    status: "waiting",
  },
  { id: "pauta", name: "Pesquisa de pauta", hue: "saturno", status: "unread" },
  { id: "revisor", name: "Revisor de textos", hue: "aurora", status: "idle" },
  {
    id: "exportacao",
    name: "Exportação de dados",
    hue: "marte",
    status: "failed",
  },
]

const summary: Record<
  SidebarAgentStatus,
  { dot: string; opens: string; after: string }
> = {
  waiting: {
    dot: "Âmbar: aguardando sua aprovação",
    opens: "No fim, com a faixa de aprovação aberta",
    after: "O ponto fica até você responder",
  },
  working: {
    dot: "Azul pulsando: trabalhando agora",
    opens: "No fim, com “Trabalhando…” à vista",
    after: "O ponto fica enquanto ele trabalha",
  },
  unread: {
    dot: "Verde: tem novidade para ver",
    opens: "No divisor “Novas”, a 16px do topo",
    after: "O ponto verde some",
  },
  failed: {
    dot: "Vermelho: falhou e precisa de atenção",
    opens: "No erro, com o que fazer para resolver",
    after: "O ponto fica até você tentar de novo ou dispensar",
  },
  idle: {
    dot: "Sem ponto: nada novo",
    opens: "No fim, na última resposta",
    after: "Continua sem ponto",
  },
}

function Landing({ agent }: { agent: Agent }) {
  const { dot, opens, after } = summary[agent.status]
  const rows = [
    ["Ponto", dot],
    ["A conversa abre", opens],
    ["Depois de abrir", after],
    ["Foco", "Vai para o composer, não para a conversa"],
  ]
  return (
    <section
      aria-label="Onde a conversa abre"
      aria-live="polite"
      className="grid min-w-0 flex-1 content-start gap-3 border-l px-4 py-3.5"
    >
      <div className="flex items-center gap-2 font-medium">
        <AgentAvatar hue={agent.hue} size={16} />
        {agent.name}
      </div>
      <dl className="grid gap-2">
        {rows.map(([term, text]) => (
          <div key={term}>
            <dt className="text-xs font-medium text-muted-foreground">
              {term}
            </dt>
            <dd className="leading-5">{text}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-muted-foreground">
        Se você tinha rolado para cima nessa conversa durante a sessão, ela
        volta para onde você parou.
      </p>
    </section>
  )
}

function RouterLink(props: React.ComponentProps<"a">) {
  return <a data-router-link="" {...props} />
}

/* O link abre a conversa; aqui o clique só marca o agente e mostra onde ela abriria. O `render`
   faz o papel do link do roteador e recebe o `href`. */
export const Current: Story = {
  name: "Agente atual marcado na sidebar",
  parameters: { frame: { height: 340 } },
  render: function Render() {
    const [items, setItems] = React.useState(agents)
    const [currentId, setCurrentId] = React.useState("midia")
    const [opened, setOpened] = React.useState(agents[1])
    const open = (agent: Agent) => {
      setCurrentId(agent.id)
      setOpened(agent)
      if (chatLanding(agent.status).clearsDot)
        setItems((list) =>
          list.map((item) =>
            item.id === agent.id ? { ...item, status: "idle" } : item,
          ),
        )
    }
    return (
      <div className="flex h-full text-sm">
        <nav
          aria-label="Agentes"
          className="flex w-62 shrink-0 flex-col bg-sidebar px-2.5 py-1.5"
        >
          <div className="flex h-7 items-center gap-1.5 px-2 text-xs font-medium text-muted-foreground">
            <span className="flex w-4 justify-center pl-px">
              <IconChevronDown aria-hidden="true" className="size-3" />
            </span>
            Agentes
          </div>
          <ul className="flex flex-col gap-px pt-px">
            {items.map((agent) => (
              <li key={agent.id}>
                <SidebarAgentItem
                  name={agent.name}
                  hue={agent.hue}
                  status={agent.status}
                  current={agent.id === currentId}
                  href={`/agentes/${agent.id}`}
                  render={<RouterLink />}
                  onClick={(event) => {
                    event.preventDefault()
                    open(agent)
                  }}
                />
              </li>
            ))}
          </ul>
        </nav>
        <Landing agent={opened} />
      </div>
    )
  },
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: "Agentes" })
    const link = (name: string) => within(nav).getByRole("link", { name })
    const landing = canvas.getByRole("region", { name: "Onde a conversa abre" })
    await expect(within(nav).getAllByRole("link")).toHaveLength(6)
    await expect(link("Pesquisa de pauta")).toHaveAttribute(
      "href",
      "/agentes/pauta",
    )
    await expect(link("Pesquisa de pauta")).toHaveAttribute("data-router-link")
    await expect(link("Pesquisa de pauta")).toHaveAttribute(
      "data-slot",
      "sidebar-agent-item",
    )
    await expect(link("Mídia paga")).toHaveAttribute("aria-current", "page")
    await expect(link("Mídia paga")).toHaveAccessibleDescription(
      "Trabalhando agora",
    )
    await expect(link("Revisor de textos")).toHaveAccessibleDescription(
      "Nada novo",
    )
    await expect(
      link("Revisor de textos").querySelector('[data-slot="status-dot"]'),
    ).toBeNull()
    const hoveredAt = performance.now()
    await userEvent.hover(link("Controle de verba"))
    const tip = await screen.findByRole("tooltip", {}, { timeout: 2000 })
    await expect(performance.now() - hoveredAt).toBeGreaterThanOrEqual(390)
    await waitFor(() => expect(tip).toBeVisible())
    await expect(tip).toHaveTextContent("Aguardando sua aprovação")
    await expect(tip.getBoundingClientRect().left).toBeGreaterThanOrEqual(
      link("Controle de verba").getBoundingClientRect().right,
    )
    await userEvent.unhover(link("Controle de verba"))
    await userEvent.click(link("Controle de verba"))
    await expect(link("Controle de verba")).toHaveAttribute(
      "aria-current",
      "page",
    )
    await expect(link("Mídia paga")).not.toHaveAttribute("aria-current")
    await expect(
      link("Controle de verba").querySelector('[data-slot="status-dot"]'),
    ).toHaveAttribute("data-tone", "warning")
    await expect(landing).toHaveTextContent(
      "No fim, com a faixa de aprovação aberta",
    )
    await expect(chatLanding("unread").clearsDot).toBe(true)
    await expect(chatLanding("waiting").clearsDot).toBe(false)
    link("Exportação de dados").focus()
    await userEvent.keyboard("{Enter}")
    await expect(link("Exportação de dados")).toHaveAttribute(
      "aria-current",
      "page",
    )
    await expect(
      link("Exportação de dados").querySelector('[data-slot="status-dot"]'),
    ).toHaveAttribute("data-tone", "danger")
    await expect(landing).toHaveTextContent("O ponto fica até você tentar")
    await expect(window.location.pathname).not.toContain("/agentes/")
    await expect(chatLanding("failed", 320).initialScroll).toBe(320)
    await userEvent.click(link("Mídia paga"))
    await expect(landing).toHaveTextContent("Azul pulsando: trabalhando agora")
    link("Mídia paga").blur()
    await userEvent.unhover(link("Mídia paga"))
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull())
  },
}

function Say({ who, children }: { who: string; children: React.ReactNode }) {
  return <AgentMessage agentName={who}>{children}</AgentMessage>
}

const headerStatus: Record<SidebarAgentStatus, AgentStatus> = {
  idle: "idle",
  unread: "idle",
  waiting: "waiting",
  working: "working",
  failed: "failed",
}

type ChatProps = {
  status: SidebarAgentStatus
  agent: Agent & AgentProfile
  title: string
  note: string
  placeholder: string
  banner?: (open: boolean) => React.ReactNode
  saved?: number
  children: React.ReactNode | ((resolve: () => void) => React.ReactNode)
}

const onScrollSettle = fn()

/* A conversa como abre pelo clique na sidebar: posição pela cor do ponto e foco no composer.
   O quadro de 512px é o desktop estreitado, por isso `mobile={false}`. */
function OpenedChat({
  status: initial,
  agent,
  title,
  note,
  placeholder,
  banner,
  saved,
  children,
}: ChatProps) {
  const landing = chatLanding(initial, saved)
  const [status, setStatus] = React.useState(initial)
  React.useEffect(() => {
    if (landing.clearsDot) setStatus("idle")
  }, [landing.clearsDot])
  const working = initial === "working"
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-11 shrink-0 items-center gap-3 border-b bg-sidebar px-2.5">
        <SidebarAgentItem
          name={agent.name}
          hue={agent.hue}
          status={status}
          current
          href={`/agentes/${agent.id}`}
          onClick={(event) => event.preventDefault()}
          className="w-57 shrink-0"
        />
        <span className="min-w-0 truncate text-xs text-muted-foreground">
          {note}
        </span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col">
        <ChatScreen
          autoFocusComposer
          mobile={false}
          header={
            <AgentHeader
              agent={agent}
              status={headerStatus[initial]}
              title={title}
            />
          }
          banner={banner?.(landing.bannerOpen)}
          composer={
            <SceneLineComposer
              label={`Mensagem para ${agent.name}`}
              placeholder={placeholder}
              working={working}
            />
          }
        >
          <ConversationColumn
            label={`Conversa com ${agent.name}`}
            initialScroll={landing.initialScroll}
            working={working}
            onScrollSettle={onScrollSettle}
          >
            {typeof children === "function"
              ? children(() => setStatus("idle"))
              : children}
          </ConversationColumn>
        </ChatScreen>
      </div>
    </div>
  )
}

async function opened(
  canvas: { getByRole: typeof screen.getByRole },
  name: string,
) {
  const composer = canvas.getByRole("textbox", {
    name: `Mensagem para ${name}`,
  })
  await waitFor(() => expect(composer).toHaveFocus())
  const link = canvas.getByRole("link", { name })
  await expect(link).toHaveAttribute("aria-current", "page")
  const viewport = canvas.getByRole("log", { name: `Conversa com ${name}` })
  const gap = () =>
    viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight
  return { link, viewport, gap }
}

function ApprovalBanner({ defaultOpen }: { defaultOpen: boolean }) {
  const raise = formatCurrency(400, { cents: false })
  return (
    <SceneBanner
      summary={`Aumento de ${raise}/dia na campanha Natal 2026`}
      request={`Aprovar aumento de ${raise}/dia na campanha Natal 2026`}
      detail={`De ${formatCurrency(800)} para ${formatCurrency(1200)} por dia no Meta Ads, a partir de hoje`}
      defaultOpen={defaultOpen}
    />
  )
}

const verba = {
  id: "verba",
  name: "Controle de verba",
  hue: "nebulosa",
  status: "waiting",
} satisfies Agent

/* Âmbar: no fim, com o pedido aberto acima do composer; o ponto fica até a resposta. */
export const Waiting: Story = {
  name: "Âmbar: abre com a faixa de aprovação aberta",
  render: () => (
    <OpenedChat
      status="waiting"
      agent={verba}
      title="Verba de dezembro"
      note="O ponto fica até você responder"
      placeholder="Peça algo ao Controle de verba…"
      banner={(open) => <ApprovalBanner defaultOpen={open} />}
    >
      <Say who="Controle de verba">
        <p>
          Com o custo por compra em {formatCurrency(18.4)} nos últimos 7 dias,
          dá para subir a verba da campanha Natal 2026 sem perder eficiência.
        </p>
      </Say>
    </OpenedChat>
  ),
  play: async ({ canvas }) => {
    const { link, gap } = await opened(canvas, "Controle de verba")
    await waitFor(() => expect(gap()).toBeLessThanOrEqual(4))
    const toggle = canvas.getByRole("button", { name: /^Aprovação necessária/ })
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    await expect(canvas.getByRole("button", { name: "Aprovar" })).toBeVisible()
    await expect(link).toHaveAttribute("data-status", "waiting")
    await expect(link).toHaveAccessibleDescription("Aguardando sua aprovação")
    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await expect(canvas.queryByRole("button", { name: "Aprovar" })).toBeNull()
    await expect(link).toHaveAttribute("data-status", "waiting")
    await userEvent.click(toggle)
    await expect(canvas.getByRole("button", { name: "Aprovar" })).toBeVisible()
    await userEvent.click(
      canvas.getByRole("textbox", { name: "Mensagem para Controle de verba" }),
    )
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull())
  },
}

const midia = {
  id: "midia",
  name: "Mídia paga",
  hue: "mare",
  status: "working",
} satisfies Agent

/* Azul: no fim, com a linha que trabalha à vista; o ponto pulsa enquanto ele trabalha. */
export const Working: Story = {
  name: "Azul: abre no fim com “Trabalhando…”",
  render: () => (
    <OpenedChat
      status="working"
      agent={midia}
      title="Criativos do Kit Natal"
      note="O ponto pulsa enquanto ele trabalha"
      placeholder="Peça algo à Mídia paga…"
    >
      <UserMessage text="Compara os criativos do Kit Natal e me diz qual escalar" />
      <WorkRow
        icon={IconBrandMeta}
        verb="Leu"
        object="3 campanhas no Meta Ads"
      />
      <WorkRow
        icon={IconChartBar}
        verb={{ running: "Comparando", done: "Comparou" }}
        object="6 criativos"
        status="running"
        duration={4}
      />
      <WorkingIndicator />
    </OpenedChat>
  ),
  play: async ({ canvas }) => {
    const { link, viewport, gap } = await opened(canvas, "Mídia paga")
    await waitFor(() => expect(gap()).toBeLessThanOrEqual(4))
    const row = canvas.getByText("Trabalhando…")
    await expect(row.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      viewport.getBoundingClientRect().bottom,
    )
    await expect(link).toHaveAttribute("data-status", "working")
    const dot = link.querySelector('[data-slot="status-dot"]')
    await expect(dot?.className.includes("animate-pulse")).toBe(true)
    await expect(
      canvas.getByRole("button", { name: /Mídia paga, trabalhando/ }),
    ).toBeInTheDocument()
  },
}

const pauta = {
  id: "pauta",
  name: "Pesquisa de pauta",
  hue: "saturno",
  status: "unread",
} satisfies Agent

/* Verde: o divisor "Novas" a 16px do topo, e o ponto some assim que a conversa aparece. */
export const Unread: Story = {
  name: "Verde: abre no divisor “Novas” e o ponto some",
  render: () => (
    <OpenedChat
      status="unread"
      agent={pauta}
      title="Pautas da semana"
      note="O ponto verde some ao abrir"
      placeholder="Peça algo à Pesquisa de pauta…"
    >
      <Say who="Pesquisa de pauta">
        <p className="text-muted-foreground">
          Combinado. Olho as buscas e os comentários todo dia às 8h e te trago o
          que aparecer.
        </p>
      </Say>
      <ChatTime
        date="2026-12-09T18:40:00-03:00"
        format="relative"
        now={new Date("2026-12-10T14:40:00-03:00")}
        className="px-2"
      />
      <NewMessagesDivider anchor />
      <Say who="Pesquisa de pauta">
        <p>Encontrei 5 pautas para esta semana:</p>
        <ol>
          <li>
            <b>Presente de última hora.</b> A busca por “presente de natal”
            subiu {formatPercent(38)} nesta semana.
          </li>
          <li>
            <b>Bastidores da embalagem.</b> Posts de bastidores tiveram 2,1
            vezes mais salvamentos em novembro.
          </li>
          <li>
            <b>Rotina de verão.</b> Protetor e hidratante andam juntos nas
            buscas.
          </li>
          <li>
            <b>Amigo secreto até {formatCurrency(100, { cents: false })}.</b> O
            kit menor cabe na faixa mais buscada.
          </li>
          <li>
            <b>Dúvidas de prazo.</b> 7 dos 48 comentários de ontem perguntavam
            se chega antes do dia 24.
          </li>
        </ol>
      </Say>
    </OpenedChat>
  ),
  play: async ({ canvas }) => {
    onScrollSettle.mockClear()
    const { link, viewport } = await opened(canvas, "Pesquisa de pauta")
    const divider = canvas.getByRole("separator", { name: "Mensagens novas" })
    const offset = () =>
      divider.getBoundingClientRect().top - viewport.getBoundingClientRect().top
    await waitFor(() =>
      expect(Math.abs(offset() - ANCHOR_OFFSET)).toBeLessThanOrEqual(1),
    )
    await waitFor(() => expect(link).toHaveAttribute("data-status", "idle"))
    await expect(link.querySelector('[data-slot="status-dot"]')).toBeNull()
    await expect(link).toHaveAccessibleDescription("Nada novo")
    await new Promise((resolve) => window.setTimeout(resolve, 800))
    await expect(onScrollSettle).not.toHaveBeenCalled()
    await expect(Math.abs(offset() - ANCHOR_OFFSET)).toBeLessThanOrEqual(1)
  },
}

const exportacao = {
  id: "exportacao",
  name: "Exportação de dados",
  hue: "marte",
  status: "failed",
} satisfies Agent

/* As duas ações entram num fragmento no `action`, na mesma linha; "Tentar de novo" apaga o ponto. */
function FailedChat() {
  return (
    <OpenedChat
      status="failed"
      agent={exportacao}
      title="Relatório de novembro"
      note="O ponto fica até resolver"
      placeholder="Peça algo à Exportação de dados…"
    >
      {(resolve) => (
        <>
          <UserMessage text="Exporta as métricas de outubro numa planilha" />
          <Say who="Exportação de dados">
            <p>
              Pronto: a planilha de outubro tem uma aba por campanha e o total
              do mês na primeira, com gasto, alcance e compras.
            </p>
          </Say>
          <UserMessage text="Exporta as métricas de novembro numa planilha" />
          <WorkRow
            icon={IconBrandMeta}
            verb="Leu"
            object="3 campanhas no Meta Ads"
          />
          <ConversationError
            {...{ [CONVERSATION_ANCHOR]: "" }}
            severity="blocking"
            title="Não consegui ler o Google Ads: o acesso expirou"
            description="A exportação parou no Google Ads. O que já li do Meta Ads está guardado."
            action={
              <>
                <ConversationErrorAction icon={IconPlugConnected}>
                  Reconectar Google Ads
                </ConversationErrorAction>
                <ConversationErrorAction icon={IconRefresh} onClick={resolve}>
                  Tentar de novo
                </ConversationErrorAction>
              </>
            }
          />
        </>
      )}
    </OpenedChat>
  )
}

/* Vermelho: rola até o erro, com a saída à vista; reconectar não apaga o ponto, que fica até tentar de novo ou dispensar. */
export const Failed: Story = {
  name: "Vermelho: abre no erro e o ponto fica até resolver",
  render: () => <FailedChat />,
  play: async ({ canvas }) => {
    const { link, viewport } = await opened(canvas, "Exportação de dados")
    const error = canvas.getByText(/Não consegui ler o Google Ads/)
    const box = viewport.getBoundingClientRect()
    await waitFor(() => expect(viewport.scrollTop).toBeGreaterThan(0))
    await expect(
      canvas.getByText(/a planilha de outubro/).getBoundingClientRect().top,
    ).toBeLessThan(box.top)
    await expect(error.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      box.top,
    )
    const reconnect = canvas.getByRole("button", {
      name: "Reconectar Google Ads",
    })
    const retry = canvas.getByRole("button", { name: "Tentar de novo" })
    await expect(reconnect).toBeVisible()
    await expect(retry.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      box.bottom,
    )
    await expect(
      Math.abs(
        retry.getBoundingClientRect().top -
          reconnect.getBoundingClientRect().top,
      ),
    ).toBeLessThanOrEqual(1)
    await expect(link).toHaveAttribute("data-status", "failed")
    await expect(link).toHaveAccessibleDescription(
      "Falhou e precisa de atenção",
    )
    await expect(
      canvas.getByRole("button", { name: /Exportação de dados, falhou/ }),
    ).toBeInTheDocument()
    await userEvent.click(reconnect)
    await expect(link).toHaveAttribute("data-status", "failed")
    reconnect.blur()
  },
}

/* "Tentar de novo" resolve: o ponto vermelho sai da sidebar. */
export const FailedRetry: Story = {
  name: "Vermelho: tentar de novo apaga o ponto",
  render: () => <FailedChat />,
  play: async ({ canvas }) => {
    const { link } = await opened(canvas, "Exportação de dados")
    await expect(link).toHaveAttribute("data-status", "failed")
    const retry = canvas.getByRole("button", { name: "Tentar de novo" })
    await userEvent.click(retry)
    await expect(link).toHaveAttribute("data-status", "idle")
    await expect(link.querySelector('[data-slot="status-dot"]')).toBeNull()
    await expect(link).toHaveAccessibleDescription("Nada novo")
    retry.blur()
  },
}

const revisor = {
  id: "revisor",
  name: "Revisor de textos",
  hue: "aurora",
  status: "idle",
} satisfies Agent

function RevisorTurns() {
  return (
    <>
      <UserMessage text="Tem algum erro no texto do e-mail de Natal?" />
      <Say who="Revisor de textos">
        <p>
          Dois: “pra” no assunto e uma vírgula antes do “e” no segundo
          parágrafo. Já deixei corrigido.
        </p>
      </Say>
      <UserMessage text="Revisa a legenda do carrossel do Kit Natal" />
      <WorkRow icon={IconFileText} verb="Revisou" object="1 legenda" />
      <Say who="Revisor de textos">
        <p>
          Troquei “à partir” por “a partir” e tirei uma hashtag repetida. O
          resto está ok.
        </p>
      </Say>
    </>
  )
}

/* Sem ponto: no fim, na última resposta. */
export const Idle: Story = {
  name: "Sem ponto: abre no fim",
  render: () => (
    <OpenedChat
      status="idle"
      agent={revisor}
      title="Legenda do carrossel"
      note="Nada novo"
      placeholder="Peça algo ao Revisor de textos…"
    >
      <RevisorTurns />
    </OpenedChat>
  ),
  play: async ({ canvas }) => {
    const { link, gap } = await opened(canvas, "Revisor de textos")
    await waitFor(() => expect(gap()).toBeLessThanOrEqual(4))
    await expect(link).toHaveAttribute("data-status", "idle")
    await expect(link.querySelector('[data-slot="status-dot"]')).toBeNull()
    await expect(link).toHaveAccessibleDescription("Nada novo")
    await expect(
      canvas.getByText(/tirei uma hashtag repetida/).getBoundingClientRect()
        .bottom,
    ).toBeLessThanOrEqual(
      canvas.getByRole("log").getBoundingClientRect().bottom,
    )
  },
}

const SAVED_SCROLL = 80

/* Rolada para cima nesta sessão, a conversa volta para onde parou, seja qual for a cor do ponto. */
export const SavedPosition: Story = {
  name: "Volta para onde você parou",
  render: () => (
    <OpenedChat
      status="idle"
      agent={revisor}
      title="Legenda do carrossel"
      note="Rolada para cima antes"
      placeholder="Peça algo ao Revisor de textos…"
      saved={SAVED_SCROLL}
    >
      <UserMessage text="Revisa o roteiro do Reels de bastidores" />
      <Say who="Revisor de textos">
        <p>
          Cortei duas frases repetidas e troquei “a gente vamos” por “a gente
          vai”. O roteiro ficou com 38 segundos.
        </p>
      </Say>
      <RevisorTurns />
    </OpenedChat>
  ),
  play: async ({ canvas }) => {
    await expect(chatLanding("unread", SAVED_SCROLL).initialScroll).toBe(
      SAVED_SCROLL,
    )
    const { viewport, gap } = await opened(canvas, "Revisor de textos")
    await expect(
      viewport.scrollHeight - viewport.clientHeight - SAVED_SCROLL,
    ).toBeGreaterThan(40)
    await waitFor(() =>
      expect(Math.abs(viewport.scrollTop - SAVED_SCROLL)).toBeLessThanOrEqual(
        1,
      ),
    )
    await new Promise((resolve) => window.setTimeout(resolve, 400))
    await expect(
      Math.abs(viewport.scrollTop - SAVED_SCROLL),
    ).toBeLessThanOrEqual(1)
    await expect(gap()).toBeGreaterThan(4)
  },
}
