import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconDotsVertical, IconMessagePlus } from "@tabler/icons-react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { AgentHeader } from "./agent-header"
import {
  ConversationHistory,
  type ConversationHistoryProps,
  type ConversationSummary,
  groupConversations,
} from "./conversation-history"
import { IconAction } from "./icon-action"

const NOW = "2026-12-10T15:00:00-03:00"

const CONVERSATIONS: ConversationSummary[] = [
  {
    id: "legendas",
    title: "Legendas de Natal",
    updatedAt: "2026-12-10T14:32:00-03:00",
  },
  {
    id: "sorteio",
    title: "Respostas do sorteio",
    updatedAt: "2026-12-10T09:15:00-03:00",
  },
  {
    id: "reclamacao",
    title: "Resposta à reclamação da entrega",
    updatedAt: "2026-12-09T18:40:00-03:00",
    attention: "Aguardando sua aprovação",
  },
  {
    id: "fotos",
    title: "Fotos do Kit Natal",
    updatedAt: "2026-12-08T11:20:00-03:00",
  },
  {
    id: "calendario",
    title: "Calendário de dezembro",
    updatedAt: "2026-12-02T10:00:00-03:00",
  },
  {
    id: "black-friday",
    title: "Black Friday: respostas",
    updatedAt: "2026-11-27T16:00:00-03:00",
  },
  {
    id: "outubro",
    title: "Relatório de outubro",
    updatedAt: "2026-11-03T09:00:00-03:00",
  },
]

const onSelect = fn()
const onNewConversation = fn()

type PaneProps = Partial<ConversationHistoryProps> & { height: number }

/* O topo do chat, com o histórico entre "Nova conversa" e "Mais opções". O meio pixel do
   alignOffset desempata o arredondamento do popover com o recuo de 11,5 px. */
function Pane({ height, ...props }: PaneProps) {
  return (
    <div
      className="relative w-[344px] rounded-xl bg-background ring-1 ring-border"
      style={{ height }}
    >
      <div className="flex h-12 items-center justify-end pr-[11.5px] pl-4">
        <IconAction
          label="Nova conversa"
          icon={IconMessagePlus}
          side="bottom"
        />
        <ConversationHistory
          conversations={CONVERSATIONS}
          agentName="Community manager"
          now={NOW}
          defaultOpen
          alignOffset={-27.5}
          onSelect={onSelect}
          onNewConversation={onNewConversation}
          {...props}
        />
        <IconAction
          label="Mais opções"
          icon={IconDotsVertical}
          side="bottom"
          iconClassName="size-3.5"
        />
      </div>
    </div>
  )
}

const options = () => screen.queryAllByRole("option")
const panel = () =>
  within(screen.getByRole("dialog", { name: "Conversas anteriores" }))
const search = () => screen.getByRole("combobox", { name: "Buscar conversas" })

/* Aberto de saída, o menu não puxa o foco: a pessoa clica na busca. */
async function enter() {
  await waitFor(() => expect(screen.getByRole("listbox")).toBeVisible())
  await userEvent.click(search())
}

const meta = {
  title: "AI Chat/Tela/Conversas anteriores",
  component: ConversationHistory,
  tags: ["autodocs"],
  args: { conversations: CONVERSATIONS, now: NOW },
} satisfies Meta<typeof ConversationHistory>

export default meta
type Story = StoryObj<typeof meta>

/* Os grupos vão de Hoje a mês; setas andam e Enter abre a conversa, fechando o menu. */
export const List: Story = {
  name: "Lista com conversas",
  render: () => <Pane height={460} />,
  play: async () => {
    await enter()
    await expect(
      screen.getByRole("listbox", { name: "Conversas com Community manager" }),
    ).toBeVisible()
    const labels = [
      "Hoje",
      "Ontem",
      "Esta semana",
      "Semana passada",
      "Novembro",
    ]
    for (const label of labels)
      await expect(screen.getByText(label)).toBeInTheDocument()
    await expect(options()).toHaveLength(7)
    for (const when of ["14:32", "18:40", "ter", "2 dez", "27 nov"])
      await expect(screen.getByText(when)).toBeInTheDocument()
    const odd = groupConversations(
      [
        { id: "broken", title: "Sem data", updatedAt: "não é uma data" },
        { id: "day", title: "Só o dia", updatedAt: "2026-12-10" },
      ],
      NOW,
    )
    await expect(odd.map((group) => group.label)).toEqual(["Hoje", "Sem data"])
    await expect(odd[0]?.items[0]).toMatchObject({ when: "" })
    await userEvent.keyboard("{ArrowDown}{ArrowDown}")
    await expect(options()[1]).toHaveAttribute("data-highlighted")
    await userEvent.keyboard("{Enter}")
    await expect(onSelect).toHaveBeenCalledWith("sorteio")
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
    const trigger = screen.getByRole("button", { name: "Conversas anteriores" })
    await expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    await waitFor(() => expect(search()).toHaveFocus())
  },
}

/* Digitar filtra sem ligar para acento e caixa; grupos sem resultado somem e o primeiro fica destacado. */
export const Searching: Story = {
  name: "Buscando",
  render: () => <Pane height={240} currentId="legendas" />,
  play: async () => {
    await enter()
    await userEvent.type(search(), "reclamacao")
    await waitFor(() => expect(options()).toHaveLength(1))
    await userEvent.clear(search())
    await userEvent.type(search(), "natal")
    await waitFor(() => expect(options()).toHaveLength(2))
    await expect(options()[0]).toHaveAccessibleName(/^Legendas de Natal/)
    await expect(options()[0]).toHaveAttribute("data-highlighted")
    await expect(screen.getByText("Ontem")).not.toBeVisible()
    await expect(screen.getByText("Esta semana")).toBeVisible()
  },
}

/* Esc limpa a busca antes de fechar; sem resultado, a mensagem fica no lugar e o Tab chega a "Nova conversa". */
export const NothingFound: Story = {
  name: "Nada encontrado",
  render: () => <Pane height={200} currentId="legendas" />,
  play: async () => {
    await enter()
    await userEvent.type(search(), "sorteio")
    await waitFor(() => expect(options()).toHaveLength(1))
    await userEvent.keyboard("{Escape}")
    await expect(search()).toHaveValue("")
    await expect(screen.getByRole("listbox")).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
    const trigger = screen.getByRole("button", { name: "Conversas anteriores" })
    await expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    await waitFor(() => expect(search()).toHaveFocus())
    await userEvent.type(search(), "promoção de verão")
    await expect(
      await screen.findByText("Nenhuma conversa com esse nome"),
    ).toBeVisible()
    await expect(options()).toHaveLength(0)
    await userEvent.tab()
    await expect(
      panel().getByRole("button", { name: "Nova conversa" }),
    ).toHaveFocus()
    await userEvent.tab({ shift: true })
    await expect(search()).toHaveFocus()
  },
}

/* O ponto âmbar só pinta; o que falta vem como descrição da linha e na dica quando ela está destacada. */
export const Pending: Story = {
  name: "Conversa com pedido pendente (ponto âmbar)",
  render: () => (
    <Pane
      height={300}
      currentId="legendas"
      conversations={CONVERSATIONS.filter((c) =>
        ["legendas", "reclamacao", "fotos"].includes(c.id),
      )}
    />
  ),
  play: async () => {
    await enter()
    const pending = screen.getByRole("option", {
      name: /^Resposta à reclamação da entrega/,
    })
    await expect(pending).toHaveAccessibleDescription(
      "Aguardando sua aprovação",
    )
    await expect(
      pending.querySelector("[data-slot=status-dot][data-tone=warning]"),
    ).not.toBeNull()
    const tip = screen.getByText("Aguardando sua aprovação")
    await expect(tip).not.toBeVisible()
    await userEvent.type(search(), "entrega")
    await waitFor(() => expect(options()).toHaveLength(1))
    await expect(pending).toHaveAttribute("data-highlighted")
    await expect(tip).toBeVisible()
    const list = screen.getByRole("listbox").getBoundingClientRect()
    await expect(tip.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      list.bottom + 1,
    )
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(options()).toHaveLength(3))
    await expect(pending).toHaveAttribute("data-highlighted")
    await expect(tip).toBeVisible()
  },
}

/* A conversa aberta fica marcada e acende quando destacada; Esc fecha e devolve o foco, e "Nova conversa" também fecha. */
export const Current: Story = {
  name: "Conversa atual marcada",
  render: () => <Pane height={460} currentId="legendas" />,
  play: async () => {
    const current = screen.getByRole("option", { name: /^Legendas de Natal/ })
    await expect(current).toHaveAttribute("aria-current", "true")
    const resting = getComputedStyle(current).backgroundColor
    await expect(
      options().filter((o) => o.hasAttribute("aria-current")),
    ).toHaveLength(1)
    await enter()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
    const trigger = screen.getByRole("button", { name: "Conversas anteriores" })
    await expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    await waitFor(() => expect(search()).toHaveFocus())
    await userEvent.keyboard("{ArrowDown}")
    const reopened = screen.getByRole("option", { name: /^Legendas de Natal/ })
    await expect(reopened).toHaveAttribute("data-highlighted")
    await waitFor(() =>
      expect(getComputedStyle(reopened).backgroundColor).not.toBe(resting),
    )
    await userEvent.tab()
    await userEvent.keyboard("{Enter}")
    await expect(onNewConversation).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
    await userEvent.click(trigger)
    await waitFor(() => expect(search()).toHaveFocus())
  },
}

const onOpenHistory = fn()

/* Dentro de uma `section`, o `header` não vira banner: são dois topos na mesma página. */
function HeaderFrame({ folded }: { folded: boolean }) {
  return (
    <section
      aria-label={folded ? "Topo estreito" : "Topo largo"}
      className={`max-w-full overflow-hidden rounded-xl bg-background ring-1 ring-border ${folded ? "w-[360px]" : "w-[560px]"}`}
    >
      <AgentHeader
        agent={{ name: "Community manager", hue: "netuno" }}
        title="Legendas de Natal"
        folded={folded}
        onNewConversation={onNewConversation}
        onOpenHistory={onOpenHistory}
        history={
          <ConversationHistory
            conversations={CONVERSATIONS}
            currentId="legendas"
            agentName="Community manager"
            now={NOW}
            onSelect={onSelect}
            onNewConversation={onNewConversation}
          />
        }
      />
    </section>
  )
}

const actionNames = (header: HTMLElement) =>
  within(header)
    .getAllByRole("button")
    .map((button) => button.getAttribute("aria-label"))
    .filter(Boolean)

/* No slot `history` do `AgentHeader`, o histórico toma o lugar do botão; dobrado, fica ao lado do ⋯. */
export const InAgentHeader: Story = {
  name: "No topo do chat",
  render: () => (
    <div className="grid max-w-[calc(100vw-2rem)] gap-4">
      <HeaderFrame folded={false} />
      <HeaderFrame folded />
    </div>
  ),
  play: async ({ canvasElement }) => {
    onOpenHistory.mockClear()
    const [wide, narrow] = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('[data-slot="agent-header"]'),
    )
    await expect(actionNames(wide).slice(-3)).toEqual([
      "Nova conversa",
      "Conversas anteriores",
      "Mais opções",
    ])
    const trigger = within(wide).getByRole("button", {
      name: "Conversas anteriores",
    })
    await userEvent.click(trigger)
    await waitFor(() => expect(search()).toHaveFocus())
    await expect(
      document.querySelector('[data-slot="conversation-history"]'),
    ).toBeInTheDocument()
    await expect(onOpenHistory).not.toHaveBeenCalled()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
    await expect(trigger).toHaveFocus()
    await expect(actionNames(narrow).slice(-2)).toEqual([
      "Conversas anteriores",
      "Mais opções",
    ])
    await userEvent.click(
      within(narrow).getByRole("button", { name: "Mais opções" }),
    )
    const menu = await screen.findByRole("menu")
    await waitFor(() =>
      expect(
        within(menu).getByRole("menuitem", { name: "Nova conversa" }),
      ).toBeVisible(),
    )
    await expect(
      within(menu).queryByRole("menuitem", { name: "Conversas anteriores" }),
    ).toBeNull()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await userEvent.click(trigger)
    await waitFor(() => expect(search()).toHaveFocus())
  },
}

/* Aberto de saída e sem `now`: o HTML sai às 23:59:59 e a hidratação vem depois da meia-noite, e a lista só entra no cliente. */
export const Hydrated: Story = {
  name: "Aberto, hidratado depois da meia-noite",
  render: () => <div data-testid="ssr" />,
  play: async ({ canvas }) => {
    const realNow = Date.now
    const offset = new Date("2026-12-10T23:59:59-03:00").getTime() - realNow()
    let shift = 0
    Date.now = () => realNow() + offset + shift
    const tree = (
      <ConversationHistory
        defaultOpen
        conversations={[
          { ...CONVERSATIONS[0], updatedAt: "2026-12-10T23:00:00-03:00" },
        ]}
      />
    )
    const host = canvas.getByTestId("ssr")
    host.innerHTML = renderToString(tree)
    shift = 2_000
    const errors: unknown[] = []
    const root = hydrateRoot(host, tree, {
      onRecoverableError: (error) => errors.push(error),
    })
    try {
      await waitFor(() =>
        expect(host).toHaveTextContent("OntemLegendas de Natal23:00"),
      )
      await expect(errors).toEqual([])
    } finally {
      Date.now = realNow
      root.unmount()
    }
  },
}
