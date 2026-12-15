import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconBrain, IconBrandMeta } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { ShineText } from "./activity-motion"
import { AgentMessage } from "./agent-message"
import { formatCurrency, formatPercent } from "./chat-format"
import { ChatScreen } from "./chat-screen"
import { ConversationColumn } from "./conversation-column"
import { SceneLineComposer } from "./fixtures/chat-scene"
import { withHover } from "./fixtures/css-state"
import { ScrollToBottom } from "./scroll-to-bottom"
import { UserMessage } from "./user-message"
import { WorkRow } from "./work-row"

const meta = {
  title: "AI Chat/Tela/Botão ir para o fim",
  component: ScrollToBottom,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: { onClick: fn() },
  decorators: [
    (Story, { parameters }) => (
      <div
        className="overflow-hidden rounded-xl ring-1 ring-border"
        style={{ width: 336, height: 260, ...parameters.frame }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ScrollToBottom>

export default meta
type Story = StoryObj<typeof meta>

function Say({ children }: { children: React.ReactNode }) {
  return <AgentMessage agentName="Mídia paga">{children}</AgentMessage>
}

function Composer({ working = false }: { working?: boolean }) {
  return (
    <SceneLineComposer
      label="Mensagem para a Mídia paga"
      placeholder="Peça algo à Mídia paga…"
      working={working}
    />
  )
}

const label = "Conversa com Mídia paga"
const jumpName = /^Ir para a mensagem mais recente/

function gapOf(viewport: HTMLElement) {
  return viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight
}

/* Guarda as posições da volta ao fim: a suave passa por várias, a reduzida salta. Os dois quadros
   deixam chegar o último evento de rolagem. */
async function jumpPath(viewport: HTMLElement, jump: () => Promise<void>) {
  const tops: number[] = []
  const record = () => tops.push(viewport.scrollTop)
  viewport.addEventListener("scroll", record)
  await jump()
  await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
  await new Promise((resolve) => requestAnimationFrame(resolve))
  await new Promise((resolve) => requestAnimationFrame(resolve))
  viewport.removeEventListener("scroll", record)
  return tops
}

function Creatives() {
  return (
    <>
      <UserMessage text="Qual criativo do Kit Natal está melhor?" />
      <Say>
        <p>
          O carrossel com a embalagem aberta: CTR de {formatPercent(2.9)} contra{" "}
          {formatPercent(1.7)} do vídeo, com o mesmo público e a mesma verba.
        </p>
        <p>
          Se quiser, passo {formatCurrency(150, { cents: false })}/dia do vídeo
          para o carrossel.
        </p>
      </Say>
    </>
  )
}

/* No fim, o botão sai da tela, do Tab e do leitor de tela; rolar para cima o traz de volta. */
export const Hidden: Story = {
  name: "Escondido (no fim)",
  parameters: { frame: { height: 200 } },
  render: () => (
    <ChatScreen composer={<Composer />}>
      <ConversationColumn label={label}>
        <Creatives />
      </ConversationColumn>
    </ChatScreen>
  ),
  play: async ({ canvas, canvasElement }) => {
    const viewport = canvas.getByRole("log", { name: label })
    const button = canvasElement.querySelector<HTMLElement>(
      '[aria-label^="Ir para a mensagem mais recente"]',
    ) as HTMLElement
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await expect(button).not.toHaveAttribute("data-visible")
    await expect(button).not.toBeVisible()
    await waitFor(() =>
      expect(canvas.queryByRole("button", { name: jumpName })).toBeNull(),
    )
    button.focus()
    await expect(button).not.toHaveFocus()
    viewport.scrollTo({ top: 0 })
    await waitFor(() => expect(button).toBeVisible())
    await expect(
      canvas.getByRole("button", { name: "Ir para a mensagem mais recente" }),
    ).toBe(button)
    viewport.scrollTo({ top: viewport.scrollHeight })
    await waitFor(() => expect(button).not.toBeVisible())
    await waitFor(() =>
      expect(canvas.queryByRole("button", { name: jumpName })).toBeNull(),
    )
  },
}

/* Enter ou clique voltam ao fim, rolando suave, e levam o foco para a conversa. */
export const Visible: Story = {
  name: "Visível",
  render: () => (
    <ChatScreen composer={<Composer />}>
      <ConversationColumn label={label} initialScroll="top">
        <Creatives />
        <UserMessage text="Pode passar" />
        <Say>
          <p>
            Pronto. O carrossel agora recebe{" "}
            {formatCurrency(450, { cents: false })}/dia e o vídeo,{" "}
            {formatCurrency(150, { cents: false })}/dia.
          </p>
        </Say>
      </ConversationColumn>
    </ChatScreen>
  ),
  play: async ({ canvas, canvasElement }) => {
    const viewport = canvas.getByRole("log", { name: label })
    const button = await canvas.findByRole("button", {
      name: "Ir para a mensagem mais recente",
    })
    await waitFor(() => expect(button).toBeVisible())
    await expect(button).toHaveAttribute("data-slot", "scroll-to-bottom")
    await expect(button.querySelector('[data-slot="shine-icon"]')).toBeNull()
    button.focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await expect(viewport).toHaveFocus()
    await waitFor(() => expect(button).not.toBeVisible())
    viewport.scrollTo({ top: 0 })
    await waitFor(() => expect(button).toBeVisible())
    const smooth = await jumpPath(viewport, () => userEvent.click(button))
    await expect(smooth.length).toBeGreaterThan(4)
    await waitFor(() => expect(button).not.toBeVisible())
    viewport.scrollTo({ top: 0 })
    await waitFor(() => expect(button).toHaveAttribute("data-visible"))
    await expect(getComputedStyle(button).transitionProperty).toContain(
      "opacity",
    )
    canvasElement.dataset.motion = "reduce"
    await expect(getComputedStyle(button).transitionProperty).toBe("none")
    const instant = await jumpPath(viewport, () => userEvent.click(button))
    delete canvasElement.dataset.motion
    await expect(instant).toHaveLength(1)
    viewport.scrollTo({ top: 0 })
    await waitFor(() => expect(getComputedStyle(button).opacity).toBe("1"))
    viewport.blur()
  },
}

function Analysis() {
  return (
    <>
      <UserMessage text="Analisa os anúncios de Natal da semana" />
      <WorkRow
        icon={IconBrandMeta}
        verb="Leu"
        object="3 campanhas no Meta Ads"
      />
      <Say>
        <p>
          Começando pelo carrossel: é o que mais converte, com custo por compra
          de {formatCurrency(16.2)}.
        </p>
        <p>
          O vídeo gasta mais e vende menos. Ainda estou olhando o público dele.
        </p>
      </Say>
    </>
  )
}

/* Com o agente escrevendo embaixo, a seta brilha. */
export const Working: Story = {
  name: "Visível com agente trabalhando (seta com brilho)",
  render: () => (
    <ChatScreen composer={<Composer working />}>
      <ConversationColumn label={label} initialScroll="top" working>
        <Analysis />
        <div className="flex h-7 items-center px-2">
          <ShineText>Trabalhando…</ShineText>
        </div>
      </ConversationColumn>
    </ChatScreen>
  ),
  play: async ({ canvas }) => {
    const button = await canvas.findByRole("button", { name: jumpName })
    await waitFor(() => expect(button).toBeVisible())
    await expect(button).toHaveAttribute("data-working")
    const arrow = button.querySelector('[data-slot="shine-icon"]')
    await expect(arrow).not.toBeNull()
    await expect(arrow).toHaveAttribute("aria-hidden", "true")
    await expect(getComputedStyle(arrow as Element).animationName).not.toBe(
      "none",
    )
    await expect(button).toHaveAccessibleName("Ir para a mensagem mais recente")
  },
}

/* As linhas que chegam com a conversa solta viram a contagem; a vista não sai do lugar. */
export const Count: Story = {
  name: "Com contagem de novas",
  render: function Render() {
    const [done, setDone] = React.useState(false)
    React.useEffect(() => {
      const id = window.setTimeout(() => setDone(true), 300)
      return () => window.clearTimeout(id)
    }, [])
    return (
      <ChatScreen composer={<Composer />}>
        <ConversationColumn label={label} initialScroll="top">
          <Analysis />
          {done && (
            <>
              <WorkRow icon={IconBrain} verb="Pensou por 5 s" />
              <Say>
                <p>
                  Resumo: escale o carrossel e pause o vídeo de 30 s. Deixei a
                  proposta pronta para você aprovar.
                </p>
              </Say>
            </>
          )}
        </ConversationColumn>
      </ChatScreen>
    )
  },
  play: async ({ canvas }) => {
    const viewport = canvas.getByRole("log", { name: label })
    const button = await canvas.findByRole("button", {
      name: "Ir para a mensagem mais recente, 2 novas",
    })
    await waitFor(() => expect(button).toBeVisible())
    await expect(within(button).getByText("2 novas")).toHaveAttribute(
      "aria-hidden",
      "true",
    )
    await expect(button.getBoundingClientRect().width).toBeGreaterThan(32)
    await expect(viewport.scrollTop).toBe(0)
  },
}

function Standalone(props: React.ComponentProps<typeof ScrollToBottom>) {
  return (
    <ChatScreen composer={<Composer />}>
      <div className="relative flex-1 p-3">
        <Say>
          <p>
            O carrossel com a embalagem aberta: CTR de {formatPercent(2.9)}{" "}
            contra {formatPercent(1.7)} do vídeo.
          </p>
        </Say>
        <ScrollToBottom {...props} />
      </div>
    </ChatScreen>
  )
}

/* Evento sintético não liga o `:hover`: o play confere com o `withHover`, e a captura fica com o visual forçado pelas classes. */
export const Hover: Story = {
  name: "Hover",
  parameters: { frame: { height: 180 } },
  render: (args) => (
    <Standalone {...args} className="bg-accent shadow-control-hover" />
  ),
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", {
      name: "Ir para a mensagem mais recente",
    })
    const rect = button.getBoundingClientRect()
    const hit = document.elementFromPoint(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    )
    await expect(button.contains(hit)).toBe(true)
    const forced = ["bg-accent", "shadow-control-hover"]
    const accent = getComputedStyle(button).backgroundColor
    button.classList.remove(...forced)
    await waitFor(() =>
      expect(getComputedStyle(button).backgroundColor).not.toBe(accent),
    )
    await withHover(button, () =>
      waitFor(() =>
        expect(getComputedStyle(button).backgroundColor).toBe(accent),
      ),
    )
    button.classList.add(...forced)
    await userEvent.hover(button)
    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalledOnce()
    await userEvent.unhover(button)
    button.blur()
  },
}

/* O Tab chega nele antes do composer, com o anel do kit, e o Enter responde. */
export const Focus: Story = {
  name: "Foco",
  parameters: { frame: { height: 180 } },
  render: (args) => <Standalone {...args} />,
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", {
      name: "Ir para a mensagem mais recente",
    })
    const rest = getComputedStyle(button).boxShadow
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(button.matches(":focus-visible")).toBe(true)
    await waitFor(() =>
      expect(getComputedStyle(button).boxShadow).not.toBe(rest),
    )
    await userEvent.keyboard("{Enter}")
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}
