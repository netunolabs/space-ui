import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, spyOn, userEvent, waitFor } from "storybook/test"

import { AgentMessage } from "./agent-message"
import { CopyBlock } from "./copy-block"
import { clipboardText } from "./mention-pill"

const CAPTION =
  "Presente que cuida de quem você ama. O Kit Natal Lumi chega em até 2 dias úteis. #presentedenatal #skincare"
const HASHTAGS =
  "#presentedenatal #skincare #kitnatal #lumicosmeticos #autocuidado #presentesdenatal"
const UTM =
  "https://example.com/kit-natal?utm_source=instagram&utm_medium=bio&utm_campaign=kit_natal_2026&utm_content=carrossel_1"
const SCRIPT = `Cena 1 (0 a 3 s)
Mãos abrem a caixa do Kit Natal sobre uma mesa clara.
Texto na tela: “O presente que cuida”

Cena 2 (3 a 7 s)
Close no sérum, no hidratante e na necessaire bordada.
Narração: “Três cuidados num kit só.”

Cena 3 (7 a 12 s)
Uma pessoa entrega o kit embrulhado para a mãe.
Narração: “Para quem cuida de você o ano inteiro.”

Cena 4 (12 a 16 s)
Tela com preço e prazo.
Texto na tela: “R$ 149,00 · frete grátis acima de R$ 150,00 até 20/12”

Cena 5 (16 a 20 s)
Logo da Lumi e chamada.
Narração: “Kit Natal Lumi. Chega em até 2 dias úteis.”
Texto na tela: “Link na bio”

Áudio
Trilha leve, sem letra, volume baixo durante a narração.

Legenda do Reels
Presente que cuida de quem você ama. #presentedenatal`

const meta = {
  title: "AI Chat/Mensagens/Bloco para copiar",
  component: CopyBlock,
  tags: ["autodocs"],
  args: {
    text: CAPTION,
    label: "Legenda",
    limit: 2200,
    announcement: "Legenda copiada",
    onCopy: fn(),
  },
  argTypes: { variant: { control: "select", options: ["prose", "code"] } },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))]">
        <AgentMessage agentName="Community manager">
          <Story />
        </AgentMessage>
      </div>
    ),
  ],
} satisfies Meta<typeof CopyBlock>

export default meta
type Story = StoryObj<typeof meta>

const blockOf = (root: HTMLElement) =>
  root.querySelector("[data-slot=copy-block]") as HTMLElement

/* O rótulo vem da cerca do markdown; o contador é o limite da plataforma. */
export const WithLabel: Story = {
  name: "Com rótulo",
  play: async ({ canvas, canvasElement }) => {
    const block = blockOf(canvasElement)
    await expect(getComputedStyle(block).borderTopLeftRadius).toBe("10px")
    const header = block.firstElementChild as HTMLElement
    await expect(header.getBoundingClientRect().height).toBe(32)
    await expect(header).toHaveClass("select-none")
    await expect(canvas.getByText("Legenda")).toHaveClass("font-medium")
    await expect(canvas.getByText("107/2.200")).toBeVisible()
    await expect(canvas.getByText("107 de 2.200 caracteres")).toHaveClass(
      "sr-only",
    )
  },
}

/* Sem rótulo, o botão flutua no canto e o texto deixa espaço para ele. */
export const NoLabel: Story = {
  name: "Sem rótulo",
  args: { text: HASHTAGS, label: undefined, limit: undefined },
  play: async ({ canvas }) => {
    const copy = canvas.getByRole("button", { name: "Copiar" })
    const text = canvas.getByText(HASHTAGS)
    await expect(copy.getBoundingClientRect().top).toBeLessThan(
      text.getBoundingClientRect().top + 8,
    )
    await expect(getComputedStyle(text).paddingRight).toBe("72px")
  },
}

/* Link e código usam a mono e não quebram: o bloco rola na horizontal e entra no Tab. */
export const CodeNoWrap: Story = {
  name: "Link com UTM, sem quebra",
  args: {
    text: UTM,
    label: "Link com UTM",
    variant: "code",
    limit: undefined,
    announcement: "Link copiado",
  },
  play: async ({ canvas }) => {
    const wrap = canvas.getByRole("button", { name: "Quebrar linhas" })
    await expect(wrap).toHaveAttribute("aria-pressed", "false")
    const region = await canvas.findByRole("region", {
      name: "Link com UTM, role para ler",
    })
    await expect(region).toHaveAttribute("tabindex", "0")
    await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth)
    await expect(getComputedStyle(canvas.getByText(UTM)).fontFamily).toMatch(
      /Geist Mono|monospace/,
    )
  },
}

/* Ligada, a quebra cabe o link na largura e o botão fica pressionado. */
export const Wrapped: Story = {
  name: "Quebra de linha ligada",
  args: {
    text: UTM,
    label: "Link com UTM",
    variant: "code",
    limit: undefined,
    announcement: "Link copiado",
  },
  play: async ({ canvas, canvasElement }) => {
    const wrap = canvas.getByRole("button", { name: "Quebrar linhas" })
    await userEvent.click(wrap)
    await expect(wrap).toHaveAttribute("aria-pressed", "true")
    await expect(blockOf(canvasElement)).toHaveAttribute("data-wrap", "true")
    await waitFor(() => expect(canvas.queryByRole("region")).toBeNull())
    await userEvent.unhover(wrap)
    wrap.blur()
  },
}

/* Copiar troca o ícone pelo check por 2 s e o leitor de tela ouve "Legenda copiada". */
export const Copied: Story = {
  name: "Copiado",
  play: async ({ args, canvas, canvasElement }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const copy = canvas.getByRole("button", { name: "Copiar" })
    await userEvent.click(copy)
    await expect(write).toHaveBeenCalledWith(CAPTION)
    await waitFor(() => expect(copy).toHaveAccessibleName("Copiado"))
    await expect(args.onCopy).toHaveBeenCalledWith(CAPTION)
    await expect(
      canvasElement.querySelector("[data-slot=copy-announcer]"),
    ).toHaveTextContent("Legenda copiada")
    write.mockRestore()
    copy.blur()
  },
}

/* Até 360px, com rolagem e o fim esmaecido; no fim da rolagem o esmaecido some. */
export const LongScroll: Story = {
  name: "Longo com rolagem",
  args: {
    text: SCRIPT,
    label: "Roteiro",
    limit: undefined,
    announcement: "Roteiro copiado",
  },
  play: async ({ canvas, canvasElement }) => {
    const region = await canvas.findByRole("region", {
      name: "Roteiro, role para ler",
    })
    await expect(region.getBoundingClientRect().height).toBe(360)
    const fade = region.querySelector("[aria-hidden=true]") as HTMLElement
    await expect(fade).not.toHaveAttribute("data-end")
    region.scrollTop = region.scrollHeight
    await waitFor(() => expect(fade).toHaveAttribute("data-end", "true"))
    region.scrollTop = 0
    await waitFor(() => expect(fade).not.toHaveAttribute("data-end"))
    await expect(blockOf(canvasElement)).toBeVisible()
  },
}

/* O roteiro ainda chegando: ao crescer no lugar, o bloco vira região rolável e o fim volta a esmaecer. */
export const Growing: Story = {
  name: "Texto que cresce",
  args: {
    text: SCRIPT.split("\n\n").slice(0, 2).join("\n\n"),
    label: "Roteiro",
    limit: undefined,
    announcement: "Roteiro copiado",
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("region")).toBeNull()
    const text = canvas.getByText(/Cena 1/)
    ;(text.firstChild as Text).data = SCRIPT
    const region = await canvas.findByRole("region", {
      name: "Roteiro, role para ler",
    })
    await expect(region.getBoundingClientRect().height).toBe(360)
    const fadeOf = () => region.querySelector("[aria-hidden=true]")
    await waitFor(() => expect(fadeOf()).toBeTruthy())
    await waitFor(() => expect(fadeOf()).not.toHaveAttribute("data-end"))
    await expect(blockOf(canvasElement)).toBeVisible()
  },
}

/* Passou do limite: o contador fica vermelho e diz quanto passou. */
export const OverLimit: Story = {
  name: "Com contador de caracteres",
  args: {
    text: "Kit Natal Lumi com frete grátis e brinde exclusivo",
    label: "Título do anúncio",
    limit: 40,
    announcement: "Título copiado",
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("50/40 · passou 10")).toBeVisible()
    const counter = canvasElement.querySelector(
      "[data-slot=copy-block-counter]",
    )
    await expect(counter).toHaveAttribute("data-over", "true")
    await expect(counter).toHaveClass("data-over:text-status-danger-text")
  },
}

/* Uma seleção que pega o bloco leva só o texto também na cópia limpa: o rótulo e o contador ficam de fora, como na nativa. */
export const SelectedWithHeader: Story = {
  name: "Selecionado junto com o cabeçalho",
  render: (args) => (
    <>
      <p data-testid="intro">Fiz a legenda do carrossel:</p>
      <CopyBlock {...args} />
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    const range = document.createRange()
    range.setStartBefore(canvas.getByTestId("intro"))
    range.setEndAfter(blockOf(canvasElement))
    await expect(clipboardText(range)).toBe(
      `Fiz a legenda do carrossel:\n\n${CAPTION}`,
    )
  },
}
