import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { AgentMessage } from "./agent-message"
import { LongMessage } from "./long-message"
import { UserMessage } from "./user-message"

const meta = {
  title: "AI Chat/Mensagens/Mensagem longa",
  component: LongMessage,
  tags: ["autodocs"],
  args: { children: "" },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LongMessage>

export default meta
type Story = StoryObj<typeof meta>

const FITS =
  "Ajusta o calendário: o lançamento passa para 9 de dezembro, e o frete grátis vai até 21/12. Mantém o resto como está."
const BRIEFING = `Briefing: campanha de Natal 2026, Lumi Cosméticos

Objetivo
Vender 1.200 Kits Natal entre 1 e 24 de dezembro.
Meta de faturamento: R$ 178.800,00.

Produto
Kit Natal Lumi: sérum facial, hidratante e necessaire bordada.
Preço: R$ 149,00. Frete grátis acima de R$ 150,00 até 20/12.
Brinde para as primeiras 500 compras: mini protetor labial.

Público
Mulheres de 25 a 44 anos, capitais do Sudeste e do Sul.
Quem comprou na Lumi nos últimos 12 meses.
Quem segue perfis de skincare e de presentes.

Tom
Leve e acolhedor, sem exagero de emoji.
Falar de cuidado e de presente, não de desconto.
Evitar “imperdível” e “corre”.

Canais
Instagram: feed, Reels e stories.
Meta Ads: campanha de conversão com catálogo.
TikTok: dois vídeos de unboxing com criadoras.

Calendário
1 a 7 dez: aquecimento e bastidores da produção.
8 a 15 dez: lançamento do kit e depoimentos.
16 a 20 dez: frete grátis e prazo de entrega.
21 a 24 dez: última chamada e retirada na loja.

Orçamento
Meta Ads: R$ 12.000,00 no mês.
TikTok: R$ 3.500,00 para as criadoras.
Reserva: R$ 1.500,00 para impulsionar o que funcionar.

Peças
3 carrosséis, 6 Reels, 12 stories e 4 anúncios.
Fotos do kit na pasta Natal 2026 do banco da marca.
Tudo passa pela Marina antes de publicar.`

const LINES = 15
const LINE = 22

const clampOf = (root: HTMLElement) =>
  root.querySelector("[data-slot=long-message] [id]") as HTMLElement

/* Até 15 linhas não há botão nem esmaecido. */
export const Fits: Story = {
  name: "Cabe (sem botão)",
  render: () => <UserMessage text={FITS} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    const clamp = clampOf(canvasElement)
    await expect(clamp).not.toHaveAttribute("data-collapsed")
    await expect(getComputedStyle(clamp).maskImage).toBe("none")
  },
}

/* Recolhida em 15 linhas com o fim esmaecido; o texto inteiro continua para o leitor de tela. */
export const Collapsed: Story = {
  name: "Recolhida com esmaecido e “Mostrar mais”",
  render: () => <UserMessage text={BRIEFING} />,
  play: async ({ canvas, canvasElement }) => {
    const clamp = clampOf(canvasElement)
    await expect(clamp.getBoundingClientRect().height).toBe(LINES * LINE)
    await expect(clamp).toHaveAttribute("data-collapsed", "true")
    await expect(getComputedStyle(clamp).maskImage).toMatch(/linear-gradient/)
    await expect(clamp).toHaveTextContent("Tudo passa pela Marina")
    const more = canvas.getByRole("button", { name: "Mostrar mais" })
    await expect(more).toHaveAttribute("aria-expanded", "false")
    await expect(more).toHaveAttribute("aria-controls", clamp.id)
    const bubble = clamp.parentElement as HTMLElement
    await expect(more.getBoundingClientRect().right).toBe(
      bubble.getBoundingClientRect().right,
    )
    await expect(more.getBoundingClientRect().top).toBe(
      bubble.getBoundingClientRect().bottom + 4,
    )
  },
}

/* O começo do briefing: passa das 15 linhas e, aberto, cabe inteiro na tela. */
const BRIEF_START = BRIEFING.split("\n").slice(0, 25).join("\n")

/* Aberta, mostra tudo e o botão vira "Mostrar menos". */
export const Expanded: Story = {
  name: "Expandida com “Mostrar menos”",
  parameters: { layout: "padded" },
  render: () => <UserMessage text={BRIEF_START} />,
  play: async ({ canvas, canvasElement }) => {
    const clamp = clampOf(canvasElement)
    const top = clamp.getBoundingClientRect().top
    await userEvent.click(canvas.getByRole("button", { name: "Mostrar mais" }))
    const less = canvas.getByRole("button", { name: "Mostrar menos" })
    await expect(less).toHaveAttribute("aria-expanded", "true")
    await expect(clamp.getBoundingClientRect().height).toBeGreaterThan(
      LINES * LINE,
    )
    await expect(clamp.getBoundingClientRect().top).toBe(top)
    await expect(getComputedStyle(clamp).maskImage).toBe("none")
    await expect(clamp.getBoundingClientRect().top).toBeGreaterThanOrEqual(0)
    await expect(less.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      window.innerHeight,
    )
    less.blur()
  },
}

/* Recolher com o topo fora da tela segura o fim no lugar: o botão não foge do dedo. */
export const KeepsBottom: Story = {
  name: "Recolher com o topo fora da tela",
  render: () => (
    <div
      data-testid="scroller"
      className="h-[480px] overflow-y-auto rounded-xl border p-4"
    >
      <UserMessage text={FITS} className="mb-[600px]" />
      <UserMessage text={BRIEFING} />
      <div className="h-[600px]" />
    </div>
  ),
  play: async ({ canvasElement }) => keepsBottom(canvasElement),
}

const rowRef = React.createRef<HTMLDivElement>()

/* Com o ref do app na mensagem, recolher ainda segura o fim no lugar. */
export const KeepsBottomWithRef: Story = {
  name: "Recolher com o topo fora da tela, com o ref do app",
  render: () => (
    <div
      data-testid="scroller"
      className="h-[480px] overflow-y-auto rounded-xl border p-4"
    >
      <div className="h-[600px]" />
      <LongMessage
        ref={rowRef}
        side="end"
        bodyClassName="text-sm leading-[22px] whitespace-pre-wrap"
      >
        {BRIEFING}
      </LongMessage>
      <div className="h-[600px]" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(rowRef.current).toBe(
      canvasElement.querySelector("[data-slot=long-message]"),
    )
    await keepsBottom(canvasElement)
  },
}

async function keepsBottom(canvasElement: HTMLElement) {
  const canvas = within(canvasElement)
  const scroller = canvas.getByTestId("scroller")
  await userEvent.click(canvas.getByRole("button", { name: "Mostrar mais" }))
  const less = canvas.getByRole("button", { name: "Mostrar menos" })
  const clamp = canvas.getByText(/Briefing: campanha/)
  const end = () => scroller.getBoundingClientRect().bottom - 40
  scroller.scrollTop += less.getBoundingClientRect().bottom - end()
  await waitFor(() =>
    expect(Math.round(less.getBoundingClientRect().bottom)).toBe(
      Math.round(end()),
    ),
  )
  await expect(clamp.getBoundingClientRect().top).toBeLessThan(
    scroller.getBoundingClientRect().top,
  )
  const before = less.getBoundingClientRect().top
  await userEvent.click(less)
  const after = canvas.getByRole("button", { name: "Mostrar mais" })
  await expect(Math.round(after.getBoundingClientRect().top)).toBe(
    Math.round(before),
  )
  await expect(after.getBoundingClientRect().bottom).toBeLessThan(
    scroller.getBoundingClientRect().bottom,
  )
  after.blur()
}

/* Na resposta do agente o botão fica à esquerda. */
export const AgentSide: Story = {
  name: "Na resposta do agente",
  render: () => (
    <AgentMessage agentName="Planejamento" collapsible>
      {BRIEFING.split("\n\n").map((block) => (
        <p key={block} className="whitespace-pre-line">
          {block}
        </p>
      ))}
    </AgentMessage>
  ),
  play: async ({ canvas, canvasElement }) => {
    const more = canvas.getByRole("button", { name: "Mostrar mais" })
    const article = canvasElement.querySelector("article") as HTMLElement
    await expect(clampOf(canvasElement).getBoundingClientRect().height).toBe(
      LINES * LINE,
    )
    await expect(more.getBoundingClientRect().left).toBe(
      article.getBoundingClientRect().left + 8,
    )
  },
}

/* Recolhida, o Tab num link depois da linha 15 abre a mensagem em vez de rolar por baixo do esmaecido. */
export const FocusOpens: Story = {
  name: "Foco num link escondido abre a mensagem",
  render: () => (
    <AgentMessage agentName="Planejamento" collapsible>
      {BRIEFING.split("\n\n").map((block) => (
        <p key={block} className="whitespace-pre-line">
          {block}
        </p>
      ))}
      <p>
        O calendário inteiro está em{" "}
        <a href="#calendario">Calendário de dezembro</a>.
      </p>
    </AgentMessage>
  ),
  play: async ({ canvas, canvasElement }) => {
    const clamp = clampOf(canvasElement)
    await expect(clamp).toHaveAttribute("data-collapsed", "true")
    await userEvent.tab()
    const link = canvas.getByRole("link", { name: "Calendário de dezembro" })
    await expect(link).toHaveFocus()
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Mostrar menos" }),
      ).toHaveAttribute("aria-expanded", "true"),
    )
    await expect(clamp.scrollTop).toBe(0)
    await expect(clamp).not.toHaveAttribute("data-collapsed")
    link.blur()
  },
}

/* Acima de 4.000 caracteres, recolhida mostra só o começo, cortado num espaço; aberta, o texto todo. */
export const HugePreview: Story = {
  name: "Texto enorme (só o começo recolhido)",
  render: () => (
    <LongMessage
      side="end"
      previewLength={4000}
      bodyClassName="text-sm leading-[22px] whitespace-pre-wrap"
    >
      {BRIEFING.repeat(6)}
    </LongMessage>
  ),
  play: async ({ canvas, canvasElement }) => {
    const clamp = clampOf(canvasElement)
    const shown = clamp.textContent ?? ""
    await expect(shown.length).toBeLessThanOrEqual(4001)
    await expect(shown.length).toBeGreaterThan(3900)
    await expect(shown).toMatch(/\S…$/)
    await expect(BRIEFING.repeat(6)[shown.length - 1]).toMatch(/\s/)
    await userEvent.click(canvas.getByRole("button", { name: "Mostrar mais" }))
    await expect(clamp.textContent?.length).toBe(BRIEFING.length * 6)
    await userEvent.click(canvas.getByRole("button", { name: "Mostrar menos" }))
  },
}

const MEDIUM = BRIEFING.slice(0, 400)

/* Uma prévia curta que cabe nas linhas ainda ganha o botão: sem ele, o resto do texto ficaria inalcançável. */
export const ShortPreview: Story = {
  name: "Prévia curta que cabe nas linhas",
  render: () => (
    <LongMessage
      side="end"
      previewLength={200}
      bodyClassName="text-sm leading-[22px] whitespace-pre-wrap"
    >
      {MEDIUM}
    </LongMessage>
  ),
  play: async ({ canvas, canvasElement }) => {
    const clamp = clampOf(canvasElement)
    await expect(clamp.textContent?.length).toBeLessThanOrEqual(201)
    await expect(clamp).not.toHaveAttribute("data-collapsed")
    const more = canvas.getByRole("button", { name: "Mostrar mais" })
    await expect(more).toHaveAttribute("aria-expanded", "false")
    await userEvent.click(more)
    await expect(clamp.textContent).toBe(MEDIUM)
    await userEvent.click(canvas.getByRole("button", { name: "Mostrar menos" }))
    await expect(clamp.textContent?.length).toBeLessThanOrEqual(201)
    canvas.getByRole("button", { name: "Mostrar mais" }).blur()
  },
}
