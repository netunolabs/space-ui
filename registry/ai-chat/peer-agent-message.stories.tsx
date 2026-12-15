import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import { formatCurrency, formatDate } from "./chat-format"
import { MessageAttachments } from "./message-attachments"
import { PeerAgentMessage } from "./peer-agent-message"

const LIMIT = formatCurrency(2000)
const SPENT = formatCurrency(9840)
const BUDGET = formatCurrency(12000)
const PACE = formatCurrency(656)
const BUDGET_PREVIEW = `O limite de dezembro está em 82%. Posso liberar mais ${LIMIT} se você aprovar. Gasto até hoje: ${SPENT} de ${BUDGET}, no ritmo de ${PACE} por dia.`

const meta = {
  title: "AI Chat/Mensagens/Mensagem de outro agente ou rotina",
  component: PeerAgentMessage,
  tags: ["autodocs"],
  args: {
    kind: "received",
    agent: {
      label: "Controle de verba",
      hue: "nebulosa",
      href: "#agente-verba",
    },
    preview: BUDGET_PREVIEW,
    onOpenChange: fn(),
  },
  argTypes: {
    kind: {
      control: "select",
      options: [
        "received",
        "sent",
        "routine",
        "finished",
        "failed",
        "needs-you",
      ],
    },
  },
  decorators: [
    (Story) => (
      <div className="w-[min(792px,calc(100vw-2rem))] p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PeerAgentMessage>

export default meta
type Story = StoryObj<typeof meta>

const navigate = fn()

function BudgetDetail() {
  return (
    <>
      <p>
        O limite de dezembro está em 82%. Posso liberar mais {LIMIT} se você
        aprovar.
      </p>
      <ul>
        <li>
          Gasto até hoje: {SPENT} de {BUDGET}
        </li>
        <li>Ritmo atual: {PACE} por dia</li>
        <li>Sem ajuste, a verba acaba em {formatDate("2026-12-19")}</li>
      </ul>
      <p>
        Os {LIMIT} cobrem até o dia 24 no mesmo ritmo. A aprovação está na faixa
        acima do campo de mensagem.
      </p>
    </>
  )
}

/* Recolhida, a prévia corta numa linha; o `title` guarda o texto inteiro. */
export const Received: Story = {
  name: "Recebida de outro agente (recolhida com prévia)",
  render: (args) => (
    <PeerAgentMessage {...args}>
      <BudgetDetail />
    </PeerAgentMessage>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Mensagem de")).toBeVisible()
    const preview = canvas.getByRole("button", { name: BUDGET_PREVIEW })
    await expect(preview).toHaveAttribute("aria-expanded", "false")
    await expect(preview).toHaveAttribute("title", BUDGET_PREVIEW)
    await expect(preview.scrollWidth).toBeGreaterThan(preview.clientWidth)
    await expect(canvas.queryByRole("list")).toBeNull()
    await expect(
      canvas.getByRole("link", { description: "Agente: Controle de verba" }),
    ).toBeVisible()
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    await expect(preview).toHaveFocus()
    await expect(getComputedStyle(preview).outlineStyle).toBe("solid")
    preview.blur()
  },
}

export const Sent: Story = {
  name: "Enviada para outro agente",
  args: {
    kind: "sent",
    agent: { label: "Revisor de textos", hue: "aurora", href: "#revisor" },
    preview:
      "Revisa as 3 legendas do Kit Natal antes de eu agendar. Tom leve, até 150 caracteres e sem “imperdível” nem “corre”.",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Enviada para")).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: /^Revisa as 3 legendas/ }),
    ).toHaveAttribute("aria-expanded", "false")
  },
}

/* A rotina diz quando roda no lugar das palavras do cabeçalho. */
export const Routine: Story = {
  name: "Rotina agendada",
  args: {
    kind: "routine",
    lead: "Rotina semanal · seg, 09:00",
    agent: { label: "Pesquisa de pauta", hue: "saturno", href: "#pauta" },
    preview:
      "5 pautas novas para a semana. Duas estão em alta nas buscas: kit presente skincare e autocuidado no fim de ano.",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Rotina semanal · seg, 09:00")).toBeVisible()
  },
}

/* Nos avisos o ícone leva a cor do estado, e a palavra vem depois do agente. */
export const Finished: Story = {
  name: "Aviso: agente terminou",
  args: {
    kind: "finished",
    agent: { label: "Exportação de dados", hue: "marte", href: "#exportacao" },
    preview:
      "A planilha de resultados de novembro está pronta: 3 abas e 1.248 linhas, no banco da marca.",
  },
  play: async ({ canvasElement, canvas }) => {
    const header = canvasElement.querySelector(
      "[data-slot=peer-agent-message-header]",
    )
    await expect(header?.textContent).toMatch(/Exportação de dados\s*terminou/)
    await expect(header?.querySelector("[data-slot=icon-box]")).toHaveAttribute(
      "data-tone",
      "success",
    )
    await expect(canvas.getByText("terminou")).toBeVisible()
  },
}

export const Failed: Story = {
  name: "Aviso: agente falhou",
  args: {
    kind: "failed",
    agent: { label: "Mídia paga", hue: "mare", href: "#midia-paga" },
    preview:
      "Não consegui ler a conta do TikTok porque o acesso expirou. Reconecte a conta para eu continuar.",
  },
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector("[data-slot=icon-box]"),
    ).toHaveAttribute("data-tone", "danger")
  },
}

export const NeedsYou: Story = {
  name: "Aviso: precisa de você",
  args: {
    kind: "needs-you",
    preview: `Aprovar mais ${LIMIT} no orçamento de dezembro da campanha Natal 2026.`,
  },
  play: async ({ canvasElement, canvas }) => {
    await expect(canvas.getByText("precisa de você")).toBeVisible()
    await expect(
      canvasElement.querySelector("[data-slot=icon-box]"),
    ).toHaveAttribute("data-tone", "warning")
  },
}

/* O cabeçalho e a prévia abrem; a pílula leva ao agente sem abrir a mensagem. */
export const Expanded: Story = {
  name: "Expandida",
  render: (args) => (
    <PeerAgentMessage
      {...args}
      agent={{ ...args.agent, href: undefined, onOpen: navigate }}
    >
      <BudgetDetail />
    </PeerAgentMessage>
  ),
  play: async ({ args, canvas, canvasElement }) => {
    navigate.mockClear()
    await userEvent.click(
      canvas.getByRole("button", { description: "Agente: Controle de verba" }),
    )
    await expect(navigate).toHaveBeenCalledOnce()
    await expect(args.onOpenChange).not.toHaveBeenCalled()

    const header = canvasElement.querySelector(
      "[data-slot=peer-agent-message-header]",
    ) as HTMLElement
    const toggle = canvas.getByRole("button", {
      name: "Mostrar a mensagem inteira",
    })
    const body = document.getElementById(
      toggle.getAttribute("aria-controls") ?? "",
    ) as HTMLElement
    const settle = () =>
      Promise.all(body.getAnimations().map((tween) => tween.finished))

    await userEvent.click(header)
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true)
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3)
    await expect(body.getAnimations()).toHaveLength(1)
    await settle()

    toggle.focus()
    await userEvent.keyboard("{Enter}")
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await settle()
    const preview = canvas.getByRole("button", { name: BUDGET_PREVIEW })
    preview.focus()
    await userEvent.keyboard(" ")
    await waitFor(() => expect(canvas.getAllByRole("listitem")).toHaveLength(3))
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    await expect(toggle).toHaveFocus()
    await expect(args.onOpenChange).toHaveBeenCalledTimes(3)
    toggle.blur()
    await settle()
  },
}

/* Com movimento reduzido, a mensagem abre sem animar a altura. */
export const ReducedMotion: Story = {
  name: "Expandida com movimento reduzido",
  render: (args) => (
    <div data-motion="reduce">
      <PeerAgentMessage {...args}>
        <BudgetDetail />
      </PeerAgentMessage>
    </div>
  ),
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole("button", {
      name: "Mostrar a mensagem inteira",
    })
    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    const body = document.getElementById(
      toggle.getAttribute("aria-controls") ?? "",
    ) as HTMLElement
    await expect(body.getAnimations()).toHaveLength(0)
    toggle.blur()
  },
}

/* Sem texto, a linha diz o que aconteceu e não abre nada. */
export const Empty: Story = {
  name: "Sem texto",
  args: {
    kind: "routine",
    lead: "Rotina diária · 08:00",
    agent: { label: "Exportação de dados", hue: "marte", href: "#exportacao" },
    preview: undefined,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Rodou uma rotina")).toBeVisible()
    await expect(
      canvas.queryByRole("button", { name: "Mostrar a mensagem inteira" }),
    ).toBeNull()
  },
}

/* Sem prévia, a linha recolhida diz o que chegou e abre a mensagem; um filho vazio conta como sem filho. */
export const WithoutPreview: Story = {
  name: "Sem prévia (só a mensagem)",
  args: { preview: undefined },
  render: (args) => (
    <div className="flex flex-col gap-2">
      <PeerAgentMessage {...args}>
        <BudgetDetail />
      </PeerAgentMessage>
      <PeerAgentMessage
        kind="finished"
        agent={{ label: "Exportação de dados", hue: "marte" }}
        preview="A planilha de novembro está pronta."
        defaultOpen
      >
        {false}
      </PeerAgentMessage>
    </div>
  ),
  play: async ({ args, canvas }) => {
    const line = canvas.getByRole("button", { name: "Enviou uma mensagem" })
    await expect(line).toHaveAttribute("aria-expanded", "false")
    await expect(
      canvas.getByText("A planilha de novembro está pronta."),
    ).toBeVisible()
    line.focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(canvas.getAllByRole("listitem")).toHaveLength(3))
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true)
    const toggles = canvas.getAllByRole("button", {
      name: "Mostrar a mensagem inteira",
    })
    await expect(toggles[0]).toHaveFocus()
    toggles[0].blur()
    const body = document.getElementById(
      toggles[0].getAttribute("aria-controls") ?? "",
    ) as HTMLElement
    await Promise.all(body.getAnimations().map((tween) => tween.finished))
  },
}

const [, , cover] = sampleImages

/* Aberta, a mensagem de outro agente mostra os anexos dela: a mídia abre no visualizador, o arquivo na prévia. */
export const ExpandedWithAttachments: Story = {
  name: "Expandida com anexos",
  args: {
    kind: "sent",
    agent: { label: "Designer", hue: "aurora", href: "#agente-designer" },
    preview:
      "Pode adaptar a capa do carrossel para o Stories? Mandei a capa e o guia da marca.",
    defaultOpen: true,
  },
  render: (args) => (
    <PeerAgentMessage {...args}>
      <p>
        Pode adaptar a capa do carrossel para o Stories? Mandei a capa e o guia
        da marca.
      </p>
      <MessageAttachments
        from="agent"
        media={[
          { ...cover, name: "capa-kit-natal.jpg", width: 560, height: 700 },
        ]}
        files={[
          {
            name: "guia-da-marca-2026.pdf",
            size: Math.round(1.8 * 1024 * 1024),
            type: "application/pdf",
          },
        ]}
      />
    </PeerAgentMessage>
  ),
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole("button", {
      name: "Mostrar a mensagem inteira",
    })
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    const body = document.getElementById(
      toggle.getAttribute("aria-controls") ?? "",
    ) as HTMLElement
    await expect(
      body.querySelector("[data-slot=message-attachments]"),
    ).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "capa-kit-natal.jpg" }),
    ).toBeVisible()
    await expect(
      canvas.getByText("guia-da-marca-2026.pdf · 1,8 MB"),
    ).toBeVisible()
  },
}
