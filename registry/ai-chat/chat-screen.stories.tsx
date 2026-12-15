import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBrain,
  IconBrandMeta,
  IconCalendarEvent,
  IconChartBar,
  IconLayoutSidebar,
  IconMessageCircle,
  IconPencil,
  IconPhoto,
} from "@tabler/icons-react"
import { createRef } from "react"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { AgentHeader, type AgentProfile } from "./agent-header"
import { AgentMessage } from "./agent-message"
import { formatCurrency, formatPercent } from "./chat-format"
import { ChatScreen } from "./chat-screen"
import { Composer } from "./composer"
import { ConversationColumn } from "./conversation-column"
import {
  EmptyConversation,
  type EmptyConversationSuggestion,
} from "./empty-conversation"
import {
  SceneBanner,
  SceneComposer,
  ScenePanelMetrics,
  ScenePost,
  SceneReply,
  sceneComposer,
} from "./fixtures/chat-scene"
import { ScenePostCard } from "./fixtures/scene-post-card"
import { IconAction } from "./icon-action"
import { SidePanel } from "./side-panel"
import { UserMessage } from "./user-message"
import { WorkRow } from "./work-row"

const community: AgentProfile = {
  name: "Community manager",
  hue: "netuno",
  description:
    "Respondo comentários e mensagens, escrevo legendas e monto o calendário de posts da Lumi Cosméticos. Nada sai daqui sem a sua aprovação.",
}

const midia: AgentProfile = { name: "Mídia paga", hue: "mare" }

const meta = {
  title: "AI Chat/Tela/Tela do chat",
  component: ChatScreen,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  decorators: [
    (Story, { parameters }) => (
      <div
        className="max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl ring-1 ring-border"
        style={{ width: 800, height: 640, ...parameters.frame }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChatScreen>

export default meta
type Story = StoryObj<typeof meta>

const label = "Mensagem para o Community manager"
const placeholder = "Peça algo ao Community manager…"

function CommunityComposer() {
  return (
    <SceneComposer
      label={label}
      placeholder={placeholder}
      agentName="o Community manager"
    />
  )
}

function Banner() {
  return (
    <SceneBanner
      summary="Responder 7 comentários sobre prazo de entrega"
      request="Responder 7 comentários sobre prazo de entrega"
      detail="7 respostas prontas · Instagram @lumicosmeticos"
    />
  )
}

const REPLY =
  "Os comentários pedem duas coisas: saber se chega antes do Natal e se já vai embalado para presente. A legenda responde as duas:"

function CaptionTurn({ thought = true }: { thought?: boolean }) {
  return (
    <>
      <UserMessage text="Agora escreve a legenda do post de Natal. Usa o que o pessoal comentou." />
      <WorkRow
        icon={IconMessageCircle}
        verb="Leu"
        object="48 comentários do post de ontem"
      />
      {thought && <WorkRow icon={IconBrain} verb="Pensou por 6 s" />}
      <SceneReply agentName="Community manager" text={REPLY}>
        <p>{REPLY}</p>
        <ScenePostCard onOpen={fn()} />
      </SceneReply>
    </>
  )
}

function FirstTurn() {
  return (
    <>
      <UserMessage text="Como foram os comentários do post de ontem?" />
      <AgentMessage agentName="Community manager">
        <p>
          Bem positivos: 41 elogios ao kit e 7 perguntas sobre prazo de entrega.
          Deixei as 7 respostas prontas para você aprovar.
        </p>
      </AgentMessage>
    </>
  )
}

const jumpName = /^Ir para a mensagem mais recente/
const bannerName = /^Aprovação necessária/

function gapOf(log: HTMLElement) {
  return log.scrollHeight - log.scrollTop - log.clientHeight
}

/* ⌘/Ctrl L foca o composer, Alt A o pedido e Alt End volta ao fim; o Tab vai do topo ao log e dele ao composer. */
export const WithMessages: Story = {
  name: "Conversa com mensagens",
  parameters: { frame: { height: 700 } },
  render: () => (
    <ChatScreen
      header={
        <AgentHeader
          agent={community}
          status="waiting"
          defaultTitle="Legendas de Natal"
          onNewConversation={fn()}
          onOpenHistory={fn()}
          defaultFavorite={false}
        />
      }
      banner={<Banner />}
      composer={<CommunityComposer />}
    >
      <ConversationColumn label="Conversa com Community manager">
        <FirstTurn />
        <CaptionTurn />
      </ConversationColumn>
    </ChatScreen>
  ),
  play: async ({ canvas, canvasElement }) => {
    const log = canvas.getByRole("log", {
      name: "Conversa com Community manager",
    })
    const composer = canvas.getByRole("textbox", { name: label })
    const toggle = canvas.getByRole("button", { name: bannerName })
    await waitFor(() => expect(gapOf(log)).toBeLessThanOrEqual(4))
    canvas.getByRole("button", { name: "Mais opções" }).focus()
    await userEvent.tab()
    await expect(log).toHaveFocus()
    await userEvent.keyboard("{Control>}l{/Control}")
    await expect(composer).toHaveFocus()
    await userEvent.keyboard("{Alt>}a{/Alt}")
    await expect(toggle).toHaveFocus()
    log.scrollTop = 0
    await waitFor(() => expect(log.scrollTop).toBe(0))
    const jump = await canvas.findByRole("button", { name: jumpName })
    await userEvent.keyboard("{Alt>}{End}{/Alt}")
    await waitFor(() => expect(gapOf(log)).toBeLessThanOrEqual(4))
    await expect(log).toHaveFocus()
    await waitFor(() => expect(jump).not.toBeVisible())
    log.scrollTop = 0
    await waitFor(() => expect(jump).toBeVisible())
    canvas.getByRole("button", { name: "Mais ações" }).focus()
    await userEvent.tab()
    await expect(jump).toHaveFocus()
    await userEvent.tab()
    await expect(toggle).toHaveFocus()
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: "Mostrar detalhes" }),
    ).toHaveFocus()
    await userEvent.tab()
    await expect(composer).toHaveFocus()
    await userEvent.keyboard("{Alt>}{End}{/Alt}")
    await waitFor(() => expect(jump).not.toBeVisible())
    const fade = canvasElement.querySelector(
      '[data-slot="chat-screen-footer"] > [aria-hidden="true"]',
    )
    await expect(fade?.getBoundingClientRect().height).toBe(24)
    const list = canvasElement.querySelector('[data-slot="conversation-list"]')
    await expect(list?.getBoundingClientRect().width).toBeLessThanOrEqual(760)
    await userEvent.click(composer)
  },
}

function blurAll() {
  const active = document.activeElement
  if (active instanceof HTMLElement) active.blur()
}

/* Com o foco no body, a tela única da página atende o ⌘/Ctrl L; o composer daqui não registra o atalho dele. */
export const PageShortcuts: Story = {
  name: "Atalhos com o foco no body",
  args: { pageShortcuts: true },
  render: (args) => (
    <ChatScreen
      {...args}
      banner={<Banner />}
      composer={<Composer label={label} shortcut={null} />}
    >
      <ConversationColumn label="Conversa com Community manager">
        <FirstTurn />
      </ConversationColumn>
    </ChatScreen>
  ),
  play: async ({ canvas }) => {
    const composer = canvas.getByRole("textbox", { name: label })
    blurAll()
    await userEvent.keyboard("{Control>}l{/Control}")
    await expect(composer).toHaveFocus()
    blurAll()
    await userEvent.keyboard("{Alt>}a{/Alt}")
    await expect(canvas.getByRole("button", { name: bannerName })).toHaveFocus()
    blurAll()
  },
}

/* `pageShortcuts={false}` deixa o ⌘/Ctrl L do body para o navegador; com o foco dentro da tela, os atalhos seguem valendo. */
export const ScreenOnlyShortcuts: Story = {
  ...PageShortcuts,
  name: "Atalhos só dentro da tela",
  args: { pageShortcuts: false },
  play: async ({ canvas }) => {
    const composer = canvas.getByRole("textbox", { name: label })
    const toggle = canvas.getByRole("button", { name: bannerName })
    const log = canvas.getByRole("log")
    blurAll()
    const ctrlL = new KeyboardEvent("keydown", {
      key: "l",
      code: "KeyL",
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    })
    document.body.dispatchEvent(ctrlL)
    await expect(ctrlL.defaultPrevented).toBe(false)
    await expect(composer).not.toHaveFocus()
    await userEvent.keyboard("{Alt>}a{/Alt}")
    await expect(toggle).not.toHaveFocus()
    log.focus()
    await userEvent.keyboard("{Control>}l{/Control}")
    await expect(composer).toHaveFocus()
    await userEvent.keyboard("{Alt>}a{/Alt}")
    await expect(toggle).toHaveFocus()
    blurAll()
  },
}

/* O Alt+A é só da tela: num campo de fora, como uma busca, a tecla não leva o foco ao pedido. */
export const ShortcutStaysInScreen: Story = {
  name: "Alt+A só dentro da tela",
  render: () => (
    <div className="flex h-full flex-col">
      <input
        aria-label="Buscar na página"
        className="m-2 h-8 rounded-md bg-control px-2 shadow-control outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
      />
      <div className="min-h-0 flex-1">
        <ChatScreen
          banner={<Banner />}
          composer={<Composer label={label} shortcut={null} />}
        >
          <ConversationColumn label="Conversa com Community manager">
            <FirstTurn />
          </ConversationColumn>
        </ChatScreen>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const search = canvas.getByRole("textbox", { name: "Buscar na página" })
    const toggle = canvas.getByRole("button", { name: bannerName })
    await expect(toggle).toHaveAttribute("aria-keyshortcuts", "Alt+A")
    await userEvent.click(search)
    await userEvent.keyboard("{Alt>}a{/Alt}")
    await expect(search).toHaveFocus()
    await expect(toggle).not.toHaveFocus()
    await userEvent.click(canvas.getByRole("textbox", { name: label }))
    await userEvent.keyboard("{Alt>}a{/Alt}")
    await expect(toggle).toHaveFocus()
    blurAll()
  },
}

const SUGGESTIONS: EmptyConversationSuggestion[] = [
  {
    id: "caption",
    icon: IconPencil,
    title: "Legenda do post de Natal",
    hint: "Com o que o pessoal comentou",
    prompt: "Escreve a legenda do post de Natal com o que o pessoal comentou.",
  },
  {
    id: "comments",
    icon: IconMessageCircle,
    title: "Responder os comentários de ontem",
    hint: "48 comentários no post do kit",
    prompt: "Responde os comentários de ontem no post do kit.",
  },
  {
    id: "calendar",
    icon: IconCalendarEvent,
    title: "Calendário da semana",
    hint: "Um post por dia até o Natal",
    prompt: "Monta o calendário da semana, com um post por dia até o Natal.",
  },
  {
    id: "report",
    icon: IconChartBar,
    title: "Resumo do Instagram",
    hint: "Alcance e os posts que mais renderam",
    prompt: "Faz o resumo da semana no Instagram.",
  },
]

/* A conversa vazia entra no lugar da coluna; o composer fica no mesmo lugar. */
export const Empty: Story = {
  name: "Conversa nova (vazia)",
  parameters: { frame: { height: 560 } },
  render: () => (
    <ChatScreen
      header={
        <AgentHeader
          agent={community}
          title="Nova conversa"
          onNewConversation={fn()}
          onOpenHistory={fn()}
          defaultFavorite={false}
        />
      }
      composer={<CommunityComposer />}
    >
      <EmptyConversation
        name="Community manager"
        description="Respondo comentários, escrevo legendas e monto o calendário."
        suggestions={SUGGESTIONS}
      />
    </ChatScreen>
  ),
  play: async ({ canvas }) => {
    const heading = canvas.getByRole("heading", { name: "Community manager" })
    await waitFor(() => expect(heading).toBeVisible())
    await expect(canvas.queryByRole("log")).toBeNull()
    await expect(canvas.getByRole("textbox", { name: label })).toBeVisible()
    const suggestions = SUGGESTIONS.map(({ title }) =>
      canvas.getByRole("button", { name: new RegExp(`^${title}`) }),
    )
    const tops = suggestions.map((b) => b.getBoundingClientRect().top)
    await expect(new Set(tops).size).toBe(2)
  },
}

const panelItems = [
  {
    value: "metrics",
    label: "Métricas",
    icon: IconChartBar,
    content: <ScenePanelMetrics />,
  },
  { value: "post", label: "Post", icon: IconPhoto, content: <ScenePost /> },
]

const panel = () =>
  screen.queryByRole("complementary", { name: "Painel lateral" })
/* Fechado, o painel fica com largura zero e `inert`, fora da árvore de acessibilidade. */
const openPanel = () => (panel()?.closest("[inert]") ? null : panel())

const onPanelOpenChange = fn()

/* O `panel` divide a área e o composer acompanha a coluna; o botão do topo ganha o `aria-controls` sem prop no `AgentHeader`. */
export const WithPanel: Story = {
  name: "Painel lateral aberto",
  parameters: { frame: { width: 1040, height: 520 } },
  render: () => (
    <ChatScreen
      header={
        <AgentHeader
          agent={midia}
          title="Kit Natal"
          onNewConversation={fn()}
          onOpenHistory={fn()}
          onPanelOpenChange={onPanelOpenChange}
        />
      }
      panel={<SidePanel items={panelItems} />}
      panelLayout={{ defaultOpen: true, presentation: "inline" }}
      composer={
        <SceneComposer
          label="Mensagem para a Mídia paga"
          placeholder="Peça algo à Mídia paga…"
          agentName="a Mídia paga"
          platforms={["meta", "google"]}
        />
      }
    >
      <ConversationColumn label="Conversa com Mídia paga">
        <UserMessage text="Como está a campanha do Kit Natal?" />
        <WorkRow
          icon={IconBrandMeta}
          verb="Consultou"
          object="o Meta Ads"
          statusText="· 3 campanhas"
        />
        <AgentMessage agentName="Mídia paga">
          <p>
            Melhor que na semana passada: o CTR subiu para {formatPercent(2.4)}{" "}
            e o custo por compra caiu {formatPercent(12)}, para{" "}
            {formatCurrency(18.4)}. Abri os números no painel ao lado.
          </p>
        </AgentMessage>
        <WorkRow
          icon={IconChartBar}
          verb="Métricas do Kit Natal"
          statusText="· aberto no painel"
          tone="live"
        />
      </ConversationColumn>
    </ChatScreen>
  ),
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole("button", { name: "Painel lateral" })
    await expect(toggle).toHaveAttribute("aria-pressed", "true")
    await expect(toggle).toHaveAttribute("aria-controls", openPanel()?.id)
    const main = canvas
      .getByRole("log")
      .closest('[data-slot="chat-screen-main"]')
    await waitFor(() =>
      expect(
        Math.abs(
          (openPanel()?.getBoundingClientRect().width ?? 0) -
            (main?.getBoundingClientRect().width ?? 0),
        ),
      ).toBeLessThanOrEqual(1),
    )
    await userEvent.click(toggle)
    await waitFor(() => expect(openPanel()).toBeNull())
    await expect(onPanelOpenChange).toHaveBeenLastCalledWith(false)
    await userEvent.click(toggle)
    await waitFor(() =>
      expect(
        within(openPanel() as HTMLElement).getByRole("region", {
          name: "Kit Natal, últimos 7 dias",
        }),
      ).toBeVisible(),
    )
    await expect(onPanelOpenChange).toHaveBeenLastCalledWith(true)
    toggle.blur()
  },
}

function SidebarToggle() {
  return (
    <IconAction
      label="Abrir menu"
      icon={IconLayoutSidebar}
      iconClassName="size-4.5 text-muted-foreground"
    />
  )
}

const mobileScreen = createRef<HTMLDivElement>()

/* Até 767px: botão do menu no topo, ações no ⋯, coluna com 12px nas bordas e balão na largura toda. O ref de quem usa não tira a medida. */
export const Mobile: Story = {
  name: "Celular (até 767px)",
  parameters: { frame: { width: 360, height: 780 } },
  render: () => (
    <ChatScreen
      ref={mobileScreen}
      header={
        <AgentHeader
          agent={community}
          leading={<SidebarToggle />}
          onNewConversation={fn()}
          onOpenHistory={fn()}
        />
      }
      composer={<CommunityComposer />}
    >
      <ConversationColumn label="Conversa com Community manager">
        <CaptionTurn />
      </ConversationColumn>
    </ChatScreen>
  ),
  play: async ({ canvas, canvasElement }) => {
    const root = canvasElement.querySelector('[data-slot="chat-screen"]')
    await expect(mobileScreen.current).toBe(root)
    await waitFor(() => expect(root).toHaveAttribute("data-mobile"))
    await waitFor(() =>
      expect(
        canvas.queryByRole("button", { name: "Nova conversa" }),
      ).toBeNull(),
    )
    const list = canvasElement.querySelector<HTMLElement>(
      '[data-slot="conversation-list"]',
    )
    await expect(getComputedStyle(list as HTMLElement).paddingLeft).toBe("12px")
    const bubble = canvas.getByText(/Agora escreve a legenda/).parentElement
    await expect(Math.round(bubble?.getBoundingClientRect().width ?? 0)).toBe(
      Math.round((list?.clientWidth ?? 0) - 24),
    )
    const bar = canvas
      .getByRole("button", { name: "Copiar" })
      .closest('[data-slot="message-actions"]') as Element
    await waitFor(() => expect(getComputedStyle(bar).opacity).toBe("1"))
  },
}

/* A 360px, com o agente aguardando: o nome trunca, a etiqueta vira só o ponto e o ⋯ fica no topo. */
export const MobileWaiting: Story = {
  name: "Celular com o agente aguardando você",
  parameters: { frame: { width: 360, height: 360 } },
  render: () => (
    <ChatScreen
      header={
        <AgentHeader
          agent={community}
          status="waiting"
          leading={<SidebarToggle />}
          onNewConversation={fn()}
          onOpenHistory={fn()}
          defaultFavorite={false}
        />
      }
      banner={<Banner />}
      composer={<CommunityComposer />}
    >
      <ConversationColumn label="Conversa com Community manager">
        <FirstTurn />
      </ConversationColumn>
    </ChatScreen>
  ),
  play: async ({ canvas, canvasElement }) => {
    const header = canvasElement.querySelector(
      '[data-slot="agent-header"]',
    ) as HTMLElement
    await waitFor(() => expect(header).toHaveAttribute("data-folded"))
    const more = canvas.getByRole("button", { name: "Mais opções" })
    const box = header.getBoundingClientRect()
    const rect = more.getBoundingClientRect()
    await expect(rect.left).toBeGreaterThanOrEqual(box.left)
    await expect(rect.right).toBeLessThanOrEqual(box.right)
    await expect(
      canvas.getByRole("button", {
        name: "Community manager, aguardando você. Ver o que este agente faz",
      }),
    ).toBeVisible()
    await expect(canvas.getByText("Aguardando você")).not.toBeVisible()
    await userEvent.click(more)
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Nova conversa" }),
    )
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    more.blur()
  },
}

/* Até 416px de altura, a tela avisa o composer, que vira uma linha só. É o desktop baixo, por isso `mobile={false}`. */
export const Compact: Story = {
  name: "Área baixa (composer compacto)",
  parameters: { frame: { width: 660, height: 400 } },
  render: () => (
    <ChatScreen
      header={
        <AgentHeader
          agent={community}
          defaultTitle="Legendas de Natal"
          onNewConversation={fn()}
          onOpenHistory={fn()}
        />
      }
      composer={sceneComposer({
        label,
        placeholder,
        agentName: "o Community manager",
      })}
      mobile={false}
    >
      <ConversationColumn label="Conversa com Community manager">
        <CaptionTurn thought={false} />
      </ConversationColumn>
    </ChatScreen>
  ),
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('[data-slot="chat-screen"]')
    await waitFor(() => expect(root).toHaveAttribute("data-compact"))
    await expect(
      canvasElement.querySelector('[data-slot="composer"]'),
    ).toBeNull()
    const line = canvasElement.querySelector('[data-slot="compact-composer"]')
    await expect(line?.getBoundingClientRect().height).toBe(48)
  },
}
