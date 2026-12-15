import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBrandGoogle,
  IconBrandMeta,
  IconLayoutSidebar,
} from "@tabler/icons-react"
import { createRef } from "react"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { AgentHeader, type AgentProfile } from "./agent-header"
import { IconAction } from "./icon-action"

const midiaPaga: AgentProfile = {
  name: "Mídia paga",
  hue: "mare",
  description:
    "Cuido das suas campanhas no Meta Ads e no Google Ads: leio os números, sugiro verba e público e ajusto anúncios.",
  can: [
    "Ler as métricas das campanhas",
    "Sugerir orçamento e público",
    "Pausar anúncios, com a sua aprovação",
  ],
  cannot: ["Publicar posts orgânicos"],
  accounts: [
    { icon: IconBrandMeta, label: "Lumi Cosméticos" },
    { icon: IconBrandGoogle, label: "example.com" },
  ],
  autonomy: "Pede aprovação antes de publicar ou gastar",
}

const meta = {
  title: "AI Chat/Tela/Cabeçalho do agente",
  component: AgentHeader,
  tags: ["autodocs"],
  args: {
    agent: midiaPaga,
    defaultTitle: "Campanha de Natal",
    onTitleChange: fn(),
    onNewConversation: fn(),
    onOpenHistory: fn(),
    onFavoriteChange: fn(),
    onOpenSettings: fn(),
  },
  argTypes: {
    status: {
      control: "select",
      options: ["idle", "working", "waiting", "failed", "disconnected"],
    },
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className="max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl bg-background ring-1 ring-border"
        style={{ width: 760, height: 72, ...parameters.frame }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AgentHeader>

export default meta
type Story = StoryObj<typeof meta>

const statusOf = (canvasElement: HTMLElement) =>
  canvasElement.querySelector<HTMLElement>('[data-slot="agent-status"]')

const strokeOf = (button: HTMLElement) =>
  button.querySelector("svg")?.getAttribute("stroke-width")

/* Sem etiqueta. Os botões dão o nome pelo tooltip, embaixo, depois de 400 ms; a estrela alterna com `aria-pressed`. */
export const Idle: Story = {
  name: "Parado",
  play: async ({ args, canvas, canvasElement }) => {
    await expect(statusOf(canvasElement)).toBeNull()
    await expect(
      canvas.getByRole("button", {
        name: "Mídia paga. Ver o que este agente faz",
      }),
    ).toHaveAttribute("aria-haspopup", "dialog")
    const fresh = canvas.getByRole("button", { name: "Nova conversa" })
    await expect(strokeOf(fresh)).toBe("1.75")
    await expect(
      strokeOf(canvas.getByRole("button", { name: "Favoritar" })),
    ).toBe("2")
    await expect(
      strokeOf(canvas.getByRole("button", { name: "Mais opções" })),
    ).toBe("1.25")
    const hovered = performance.now()
    await userEvent.hover(fresh)
    const tip = await screen.findByRole("tooltip")
    await expect(performance.now() - hovered).toBeGreaterThanOrEqual(390)
    await waitFor(() => expect(tip).toBeVisible())
    await expect(tip).toHaveTextContent("Nova conversa")
    await expect(tip).toHaveAttribute("data-side", "bottom")
    await userEvent.click(fresh)
    await expect(args.onNewConversation).toHaveBeenCalledOnce()
    await userEvent.click(
      canvas.getByRole("button", { name: "Conversas anteriores" }),
    )
    await expect(args.onOpenHistory).toHaveBeenCalledOnce()
    const star = canvas.getByRole("button", { name: "Favoritar" })
    await expect(star).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(star)
    await expect(star).toHaveAttribute("aria-pressed", "true")
    await expect(args.onFavoriteChange).toHaveBeenCalledWith(true)
    await userEvent.click(star)
    await userEvent.unhover(star)
    star.blur()
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull())
  },
}

const chipStory = (
  status: "working" | "waiting" | "failed" | "disconnected",
  label: string,
  tone: string,
): NonNullable<Story["play"]> =>
  async function play({ canvas, canvasElement }) {
    const chip = statusOf(canvasElement)
    await expect(chip).toHaveTextContent(label)
    await expect(chip).toHaveAttribute("aria-hidden", "true")
    const dot = chip?.querySelector('[data-slot="status-dot"]')
    await expect(dot).toHaveAttribute("data-tone", tone)
    await expect(dot?.className.includes("animate-pulse")).toBe(
      status === "working",
    )
    await expect(
      canvas.getByRole("button", {
        name: `Mídia paga, ${label.toLowerCase()}. Ver o que este agente faz`,
      }),
    ).toBeVisible()
  }

export const Working: Story = {
  name: "Trabalhando (ponto azul pulsando)",
  args: { status: "working" },
  play: chipStory("working", "Trabalhando", "info"),
}

export const Waiting: Story = {
  name: "Aguardando você (âmbar)",
  args: { status: "waiting" },
  play: chipStory("waiting", "Aguardando você", "warning"),
}

export const Failed: Story = {
  name: "Falhou (vermelho)",
  args: { status: "failed" },
  play: chipStory("failed", "Falhou", "danger"),
}

/* Âmbar, porque depende da pessoa reconectar. Com `title` sem `onTitleChange`, o título só se lê. */
export const Disconnected: Story = {
  name: "Conta desconectada",
  args: {
    status: "disconnected",
    title: "Campanha de Natal",
    defaultTitle: undefined,
    onTitleChange: undefined,
  },
  play: async (context) => {
    await chipStory("disconnected", "Conta desconectada", "warning")(context)
    const { canvas, canvasElement } = context
    await expect(
      canvas.queryByRole("button", { name: "Campanha de Natal" }),
    ).toBeNull()
    const title = canvasElement.querySelector(
      '[data-slot="conversation-title"]',
    )
    await expect(title?.tagName).toBe("SPAN")
    await expect(title).toHaveAttribute("title", "Campanha de Natal")
    await expect(
      canvas.queryByText("Clique duas vezes ou aperte Enter para renomear"),
    ).toBeNull()
    await userEvent.dblClick(title as HTMLElement)
    await expect(canvas.queryByRole("textbox")).toBeNull()
    await userEvent.click(canvas.getByRole("button", { name: "Mais opções" }))
    await expect(
      screen.queryByRole("menuitem", { name: "Renomear conversa" }),
    ).toBeNull()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Enter ou clique no nome abrem; Esc fecha e devolve o foco ao nome. "Ajustes do agente" fecha antes de abrir os ajustes. */
export const AboutOpen: Story = {
  name: "Popover “Sobre este agente” aberto",
  args: { status: "working" },
  parameters: { frame: { height: 500 } },
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Mídia paga, trabalhando. Ver o que este agente faz",
    })
    trigger.focus()
    await userEvent.keyboard("{Enter}")
    const about = await screen.findByRole("dialog", { name: "Mídia paga" })
    await waitFor(() => expect(about).toBeVisible())
    await expect(trigger).toHaveAttribute("aria-expanded", "true")
    const panel = within(about)
    await expect(panel.getByText("Pode fazer")).toBeVisible()
    await expect(
      panel.getByText("Pausar anúncios, com a sua aprovação"),
    ).toBeVisible()
    await expect(panel.getByText("Publicar posts orgânicos")).toBeVisible()
    await expect(panel.getByText("example.com")).toBeVisible()
    await expect(
      panel.getByText("Pede aprovação antes de publicar ou gastar"),
    ).toBeVisible()
    await expect(
      panel.getByRole("button", { name: "Ajustes do agente" }),
    ).toHaveFocus()
    const box = about.getBoundingClientRect()
    const avatar = trigger.querySelector('[data-slot="agent-avatar"]')
    await expect(
      Math.abs(box.left - (avatar?.getBoundingClientRect().left ?? 0)),
    ).toBeLessThanOrEqual(1)
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    const again = await screen.findByRole("dialog", { name: "Mídia paga" })
    await userEvent.click(
      within(again).getByRole("button", { name: "Ajustes do agente" }),
    )
    await expect(args.onOpenSettings).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await userEvent.click(trigger)
    const open = await screen.findByRole("dialog", { name: "Mídia paga" })
    await waitFor(() => expect(open).toBeVisible())
    ;(document.activeElement as HTMLElement | null)?.blur()
    await expect(open).toBeVisible()
  },
}

/* Clique duplo, Enter ou F2 no título. Enter salva e Esc cancela, com o foco de volta; sair do campo também salva. */
export const Renaming: Story = {
  name: "Renomeando a conversa",
  args: { status: "working" },
  play: async ({ args, canvas }) => {
    const title = canvas.getByRole("button", { name: "Campanha de Natal" })
    await expect(title).toHaveAccessibleDescription(
      "Clique duas vezes ou aperte Enter para renomear",
    )
    await userEvent.dblClick(title)
    let input = canvas.getByRole("textbox", { name: "Nome da conversa" })
    await expect(input).toHaveFocus()
    await expect(input).toHaveValue("Campanha de Natal")
    await userEvent.keyboard("Outro nome{Escape}")
    const kept = canvas.getByRole("button", { name: "Campanha de Natal" })
    await expect(kept).toHaveFocus()
    await expect(kept).toHaveAttribute("title", "Campanha de Natal")
    await expect(args.onTitleChange).not.toHaveBeenCalled()
    await userEvent.keyboard("{F2}")
    input = canvas.getByRole("textbox", { name: "Nome da conversa" })
    await expect(input).toHaveFocus()
    await userEvent.clear(input)
    await userEvent.type(input, "Natal")
    input.blur()
    await expect(args.onTitleChange).toHaveBeenCalledWith("Natal")
    const blurred = canvas.getByRole("button", { name: "Natal" })
    await expect(blurred).not.toHaveFocus()
    blurred.focus()
    await userEvent.keyboard("{Enter}")
    input = canvas.getByRole("textbox", { name: "Nome da conversa" })
    await userEvent.clear(input)
    await userEvent.type(input, "Campanha de Natal 2026{Enter}")
    await expect(args.onTitleChange).toHaveBeenCalledWith(
      "Campanha de Natal 2026",
    )
    const renamed = canvas.getByRole("button", {
      name: "Campanha de Natal 2026",
    })
    await expect(renamed).toHaveFocus()
    await userEvent.dblClick(renamed)
    await expect(
      canvas.getByRole("textbox", { name: "Nome da conversa" }),
    ).toHaveValue("Campanha de Natal 2026")
  },
}

/* Abaixo de 480px, os botões do topo entram no ⋯; os que alternam viram itens marcáveis. */
export const Narrow: Story = {
  name: "Estreito (ações no menu)",
  args: {
    status: "working",
    panelOpen: false,
    onPanelOpenChange: fn(),
    leading: <IconAction label="Abrir menu" icon={IconLayoutSidebar} />,
  },
  parameters: { frame: { width: 420, height: 330 } },
  play: async ({ args, canvas, canvasElement }) => {
    const header = canvasElement.querySelector('[data-slot="agent-header"]')
    await waitFor(() => expect(header).toHaveAttribute("data-folded"))
    await expect(
      canvas.queryByRole("button", { name: "Nova conversa" }),
    ).toBeNull()
    const more = canvas.getByRole("button", { name: "Mais opções" })
    await userEvent.click(more)
    await expect(more).toHaveAttribute("aria-expanded", "true")
    const menu = await screen.findByRole("menu")
    const items = Array.from(menu.querySelectorAll('[role^="menuitem"]'))
    await expect(items.map((item) => item.textContent)).toEqual([
      "Nova conversa",
      "Conversas anteriores",
      "Painel lateral",
      "Favoritar",
      "Sobre este agente",
      "Renomear conversa",
    ])
    const panelItem = within(menu).getByRole("menuitemcheckbox", {
      name: "Painel lateral",
    })
    await expect(panelItem).toHaveAttribute("aria-checked", "false")
    await expect(
      within(menu).getByRole("menuitemcheckbox", { name: "Favoritar" }),
    ).toHaveAttribute("aria-checked", "false")
    await userEvent.click(panelItem)
    await expect(args.onPanelOpenChange).toHaveBeenCalledWith(true)
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await userEvent.click(more)
    await userEvent.click(
      await screen.findByRole("menuitemcheckbox", { name: "Favoritar" }),
    )
    await expect(args.onFavoriteChange).toHaveBeenCalledWith(true)
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await userEvent.click(more)
    const star = await screen.findByRole("menuitemcheckbox", {
      name: "Favoritar",
    })
    await expect(star).toHaveAttribute("aria-checked", "true")
    await userEvent.click(star)
    await expect(args.onFavoriteChange).toHaveBeenLastCalledWith(false)
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await userEvent.click(more)
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Nova conversa" }),
    )
    await expect(args.onNewConversation).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await userEvent.click(more)
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Sobre este agente" }),
    )
    const about = await screen.findByRole("dialog", { name: "Mídia paga" })
    await waitFor(() => expect(about).toBeVisible())
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() =>
      expect(header?.contains(document.activeElement)).toBe(true),
    )
    await userEvent.click(more)
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Renomear conversa" }),
    )
    await waitFor(() =>
      expect(
        canvas.getByRole("textbox", { name: "Nome da conversa" }),
      ).toHaveFocus(),
    )
    await userEvent.keyboard("{Escape}")
    await userEvent.click(more)
    const last = await screen.findByRole("menu")
    await waitFor(() => expect(last).toBeVisible())
  },
}

const narrowHeader = createRef<HTMLElement>()

/* O ref de quem usa recebe o topo, e a largura dele continua dobrando as ações no ⋯. */
export const NarrowWithRef: Story = {
  name: "Estreito, com ref",
  parameters: { frame: { width: 420 } },
  render: (args) => <AgentHeader {...args} ref={narrowHeader} />,
  play: async ({ canvas, canvasElement }) => {
    const header = canvasElement.querySelector('[data-slot="agent-header"]')
    await expect(narrowHeader.current).toBe(header)
    await waitFor(() => expect(header).toHaveAttribute("data-folded"))
    await expect(
      canvas.queryByRole("button", { name: "Nova conversa" }),
    ).toBeNull()
  },
}

/* O primeiro quadro de um topo estreito já sai dobrado: as ações não aparecem para sumir em seguida. */
export const NarrowFirstFrame: Story = {
  name: "Estreito desde o primeiro quadro",
  parameters: { frame: { width: 420 } },
  render: () => <div data-testid="host" />,
  play: async ({ args, canvas }) => {
    const host = canvas.getByTestId("host")
    const root = createRoot(host)
    try {
      flushSync(() => root.render(<AgentHeader {...args} />))
      await expect(
        host.querySelector('[data-slot="agent-header"]'),
      ).toHaveAttribute("data-folded")
      await expect(
        within(host).queryByRole("button", { name: "Nova conversa" }),
      ).toBeNull()
    } finally {
      root.unmount()
    }
  },
}

const textWidth = (element: HTMLElement) => {
  const range = document.createRange()
  range.selectNodeContents(element)
  return range.getBoundingClientRect().width
}

/* O título longo fica só com a sobra e trunca sozinho: o nome do agente não perde nenhuma letra. */
export const LongTitle: Story = {
  name: "Título longo (o nome fica inteiro)",
  args: {
    status: "working",
    defaultTitle:
      "Campanha de Natal com o Kit Presente e o frete grátis para o Nordeste",
  },
  parameters: { frame: { width: 560 } },
  play: async ({ canvas, canvasElement }) => {
    const trigger = canvas.getByRole("button", {
      name: "Mídia paga, trabalhando. Ver o que este agente faz",
    })
    const name = trigger.querySelector<HTMLElement>(".truncate")
    const title = canvasElement.querySelector<HTMLElement>(
      '[data-slot="conversation-title"]',
    )
    if (!name || !title) throw new Error("nome ou título ausente")
    await expect(textWidth(title)).toBeGreaterThan(
      title.getBoundingClientRect().width,
    )
    await expect(textWidth(name)).toBeLessThanOrEqual(
      name.getBoundingClientRect().width,
    )
  },
}
