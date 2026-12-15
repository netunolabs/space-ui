import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test"
import { AgentMessage, AgentMessageActions } from "./agent-message"
import {
  ChatCard,
  ChatCardBody,
  ChatCardHeader,
  ChatCardTitle,
} from "./chat-card"
import { ChatProse } from "./chat-prose"
import { CopyAction } from "./icon-action"
import { SelectionMenu } from "./selection-menu"
import { UserMessage, UserMessageActions } from "./user-message"

const REPLY =
  "Para o Kit Natal, destaquei a entrega em até 2 dias úteis nas capitais e o frete grátis acima de R$ 150,00 até 20 de dezembro. O brinde vale para as primeiras 500 compras."

const meta = {
  title: "AI Chat/Mensagens/Menu do texto selecionado",
  component: SelectionMenu,
  tags: ["autodocs"],
  args: {
    onQuote: fn(),
    onAdjust: fn(),
    onCopy: fn(),
    onOpenChange: fn(),
  },
  /* A resposta do agente é de outro lote; aqui, um parágrafo. A folga em cima é do menu. */
  render: (args) => (
    <div className="w-[min(792px,calc(100vw-2rem))] px-6 pt-14 pb-4">
      <SelectionMenu {...args}>
        <ChatProse>
          <p>{REPLY}</p>
        </ChatProse>
      </SelectionMenu>
    </div>
  ),
} satisfies Meta<typeof SelectionMenu>

export default meta
type Story = StoryObj<typeof meta>

/* A seleção feita por código, como a do mouse: o `selectionchange` abre o menu. */
function select(root: HTMLElement, fragment: string) {
  const paragraph = root.querySelector("p") as HTMLParagraphElement
  const node = paragraph.firstChild as Text
  const start = node.data.indexOf(fragment)
  const range = document.createRange()
  range.setStart(node, start)
  range.setEnd(node, start + fragment.length)
  const selection = document.getSelection() as Selection
  selection.removeAllRanges()
  selection.addRange(range)
  return range
}

const bar = () => within(document.body).queryByRole("toolbar")

async function opened() {
  const toolbar = await within(document.body).findByRole("toolbar", {
    name: "Ações do trecho",
  })
  await Promise.all(toolbar.getAnimations().map((motion) => motion.finished))
  return toolbar
}

export const Above: Story = {
  name: "Acima da seleção",
  play: async ({ args, canvasElement }) => {
    const range = select(canvasElement, "entrega em até 2 dias úteis")
    let toolbar = await opened()
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true)
    await expect(toolbar).toHaveAttribute("data-side", "top")
    const box = toolbar.getBoundingClientRect()
    await expect(
      Math.round(range.getBoundingClientRect().top - box.bottom),
    ).toBe(6)
    await expect(toolbar).not.toContainElement(
      document.activeElement as HTMLElement,
    )
    const buttons = within(toolbar).getAllByRole("button")
    await expect(buttons.map((b) => b.textContent)).toEqual([
      "Citar na conversa",
      "Pedir ajuste",
      "Copiar",
    ])
    await expect(buttons[0].getBoundingClientRect().height).toBe(28)
    buttons[0].focus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(buttons[1]).toHaveFocus()
    await userEvent.click(buttons[1])
    await expect(args.onAdjust).toHaveBeenCalledWith(
      "entrega em até 2 dias úteis",
    )
    await waitFor(() => expect(bar()).toBeNull())
    await expect(document.getSelection()?.isCollapsed).toBe(true)
    await waitFor(() =>
      expect(
        canvasElement.querySelector("[data-slot=selection-menu-announcer]"),
      ).toHaveTextContent("Trecho citado com pedido de ajuste"),
    )
    select(canvasElement, "entrega em até 2 dias úteis")
    toolbar = await opened()
    await userEvent.click(
      within(toolbar).getByRole("button", { name: "Citar na conversa" }),
    )
    await expect(args.onQuote).toHaveBeenCalledWith(
      "entrega em até 2 dias úteis",
    )
    select(canvasElement, "entrega em até 2 dias úteis")
    await opened()
  },
}

/* No toque o menu desce 24px abaixo da última linha, longe da lupa e das alças do sistema. */
export const BelowTouch: Story = {
  name: "Abaixo da seleção (toque)",
  render: (args) => (
    <div className="w-[360px] px-3 pt-3 pb-20">
      <SelectionMenu {...args}>
        <ChatProse>
          <p>{REPLY}</p>
        </ChatProse>
      </SelectionMenu>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const fragment = "O brinde vale para as primeiras 500 compras."
    const area = canvasElement.querySelector(
      "[data-slot=selection-menu]",
    ) as HTMLElement
    area.dispatchEvent(
      new PointerEvent("pointerdown", { pointerType: "touch", bubbles: true }),
    )
    let range = select(canvasElement, fragment)
    let toolbar = await opened()
    await expect(toolbar).toHaveAttribute("data-touch", "true")
    await expect(toolbar).toHaveAttribute("data-side", "bottom")
    const lines = range.getClientRects()
    await expect(
      Math.round(
        toolbar.getBoundingClientRect().top - lines[lines.length - 1].bottom,
      ),
    ).toBe(24)
    const buttons = within(toolbar).getAllByRole("button")
    await expect(buttons[0]).toHaveTextContent("Citar")
    await expect(buttons[0].getBoundingClientRect().height).toBe(36)
    await userEvent.click(
      within(toolbar).getByRole("button", { name: "Copiar" }),
    )
    await waitFor(() => expect(write).toHaveBeenCalledWith(fragment))
    await waitFor(() => expect(args.onCopy).toHaveBeenCalledWith(fragment))
    await expect(
      canvasElement.querySelector("[data-slot=copy-announcer]"),
    ).toHaveTextContent("Trecho copiado")
    await waitFor(() => expect(bar()).toBeNull())
    range = select(canvasElement, fragment)
    toolbar = await opened()
    await expect(range.toString()).toBe(fragment)
  },
}

/* Enquanto o agente trabalha, "Pedir ajuste" fica visível e focável, mas não age; o motivo vem no title. */
export const DisabledAction: Story = {
  name: "Botão desabilitado",
  args: { disabledActions: { adjust: "Espere o agente terminar" } },
  play: async ({ args, canvasElement }) => {
    select(canvasElement, "entrega em até 2 dias úteis")
    const toolbar = await opened()
    const adjust = within(toolbar).getByRole("button", { name: "Pedir ajuste" })
    await expect(adjust).toHaveAttribute("aria-disabled", "true")
    await expect(adjust).toHaveAttribute("title", "Espere o agente terminar")
    await expect(adjust).toHaveClass("aria-disabled:opacity-45")
    await userEvent.click(adjust)
    await expect(args.onAdjust).not.toHaveBeenCalled()
    await expect(bar()).toBe(toolbar)
    await expect(
      within(toolbar).getByRole("button", { name: "Copiar" }),
    ).not.toHaveAttribute("aria-disabled")
  },
}

const areaRef = React.createRef<HTMLDivElement>()

/* O ref do app chega à área sem tirar o do menu: a seleção abre o menu e o Esc nele devolve o foco à área. */
export const WithRef: Story = {
  name: "Com o ref do app",
  render: (args) => (
    <div className="w-[min(792px,calc(100vw-2rem))] px-6 pt-14 pb-4">
      <SelectionMenu ref={areaRef} {...args}>
        <ChatProse>
          <p>{REPLY}</p>
        </ChatProse>
      </SelectionMenu>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const area = canvasElement.querySelector("[data-slot=selection-menu]")
    await expect(areaRef.current).toBe(area)
    select(canvasElement, "frete grátis")
    const toolbar = await opened()
    within(toolbar).getByRole("button", { name: "Copiar" }).focus()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(bar()).toBeNull())
    await expect(document.activeElement).toBe(area)
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* Esc tira o menu e a seleção; o clique fora e o trecho rolado para fora da vista também fecham. */
export const Dismissed: Story = {
  name: "Dispensado (Esc, clique fora, seleção saiu da tela)",
  render: (args) => (
    <div className="w-[min(792px,calc(100vw-2rem))] px-6 pt-14 pb-4">
      <section
        aria-label="Conversa"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a área rolável precisa do Tab para rolar pelo teclado.
        tabIndex={0}
        data-slot="scroller"
        className="max-h-24 overflow-y-auto outline-none"
      >
        <SelectionMenu {...args}>
          <ChatProse>
            <p>{REPLY}</p>
          </ChatProse>
        </SelectionMenu>
        <div aria-hidden="true" className="h-40" />
      </section>
      <section
        aria-label="Outra mensagem"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a área rolável precisa do Tab para rolar pelo teclado.
        tabIndex={0}
        data-slot="other-scroller"
        className="mt-2 h-8 overflow-y-auto text-sm outline-none"
      >
        <div className="h-40">Tabela de outra mensagem</div>
      </section>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const fragment = "entrega em até 2 dias úteis"
    select(canvasElement, fragment)
    let toolbar = await opened()
    await userEvent.keyboard("{Escape}")
    await expect(toolbar.getAnimations().length).toBeGreaterThan(0)
    await waitFor(() => expect(bar()).toBeNull())
    await expect(document.getSelection()?.isCollapsed).toBe(true)
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
    select(canvasElement, fragment)
    toolbar = await opened()
    within(toolbar).getByRole("button", { name: "Copiar" }).focus()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(bar()).toBeNull())
    await expect(document.activeElement).toBe(
      canvasElement.querySelector("[data-slot=selection-menu]"),
    )
    ;(document.activeElement as HTMLElement).blur()
    select(canvasElement, fragment)
    toolbar = await opened()
    const other = canvasElement.querySelector(
      "[data-slot=other-scroller]",
    ) as HTMLElement
    other.scrollTop = 60
    const keep = (event: KeyboardEvent) => event.preventDefault()
    document.addEventListener("keydown", keep, { capture: true })
    await userEvent.keyboard("{Escape}")
    document.removeEventListener("keydown", keep, { capture: true })
    await new Promise((resolve) => setTimeout(resolve, 150))
    await expect(bar()).toBe(toolbar)
    other.scrollTop = 0
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(bar()).toBeNull())
    select(canvasElement, fragment)
    await opened()
    await userEvent.pointer({ keys: "[MouseLeft]", target: document.body })
    await waitFor(() => expect(bar()).toBeNull())
    select(canvasElement, fragment)
    await opened()
    const scroller = canvasElement.querySelector(
      "[data-slot=scroller]",
    ) as HTMLElement
    scroller.scrollTop = 120
    await waitFor(() => expect(bar()).toBeNull())
    document.getSelection()?.removeAllRanges()
    scroller.scrollTop = 0
    await expect(args.onQuote).not.toHaveBeenCalled()
  },
}

const QUESTION = "Como foram as duas campanhas na semana?"

const FIRST =
  "Comparei as duas campanhas. O Kit Natal converte melhor no feed, e a Black Friday trouxe mais seguidores novos."

const SENT = "2026-12-10T14:31:00-03:00"
const NOW = "2026-12-10T14:40:00-03:00"

function selectRange(range: Range) {
  const selection = document.getSelection() as Selection
  selection.removeAllRanges()
  selection.addRange(range)
}

function copyFrom(target: Element) {
  const clipboard = new DataTransfer()
  target.dispatchEvent(
    new ClipboardEvent("copy", {
      clipboardData: clipboard,
      bubbles: true,
      cancelable: true,
    }),
  )
  return clipboard.getData("text/plain")
}

/* A pergunta e a resposta de verdade: a cópia leva o texto da pessoa e o solto no cartão, sem os títulos sr-only, a hora e o cabeçalho. */
export const AcrossMessages: Story = {
  name: "Cópia que cruza várias mensagens",
  render: (args) => (
    <div className="flex w-[min(792px,calc(100vw-2rem))] flex-col gap-4 px-6 py-4">
      <UserMessage
        text={QUESTION}
        actions={
          <UserMessageActions
            text={QUESTION}
            time={SENT}
            now={NOW}
            reveal="always"
          />
        }
      />
      <SelectionMenu {...args}>
        <AgentMessage
          agentName="Analista de dados"
          actions={
            <AgentMessageActions
              text={FIRST}
              time={SENT}
              now={NOW}
              reveal="always"
            />
          }
        >
          <p>{FIRST}</p>
          <ChatCard>
            <ChatCardHeader>
              <ChatCardTitle>Desempenho · Kit Natal</ChatCardTitle>
              <CopyAction
                size="xs"
                text="Alcance 48,2 mil"
                className="ml-auto"
              />
            </ChatCardHeader>
            <ChatCardBody>
              Semana de 3 a 9 dez
              <ul>
                <li>Alcance: 48,2 mil</li>
                <li>CTR: 2,4%</li>
              </ul>
            </ChatCardBody>
          </ChatCard>
          <ol>
            <li>Repetir o carrossel na sexta.</li>
            <li>Testar o Reels como anúncio.</li>
            <li>Subir o orçamento do Kit Natal.</li>
          </ol>
        </AgentMessage>
      </SelectionMenu>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const bubble = canvas.getByText(QUESTION)
    const items = canvasElement.querySelectorAll("ol > li")
    const range = document.createRange()
    range.setStart(bubble.firstChild as Text, 0)
    range.setEndAfter(items[2])
    selectRange(range)
    await new Promise((resolve) => setTimeout(resolve, 100))
    await expect(bar()).toBeNull()
    await expect(copyFrom(bubble)).toBe(
      [
        QUESTION,
        FIRST,
        "Semana de 3 a 9 dez",
        "- Alcance: 48,2 mil",
        "- CTR: 2,4%",
        "1. Repetir o carrossel na sexta.",
        "2. Testar o Reels como anúncio.",
        "3. Subir o orçamento do Kit Natal.",
      ].join("\n\n"),
    )
    const tail = document.createRange()
    tail.setStart(items[1].firstChild as Text, 0)
    tail.setEndAfter(items[2])
    selectRange(tail)
    await opened()
    await expect(copyFrom(items[1])).toBe(
      "2. Testar o Reels como anúncio.\n\n3. Subir o orçamento do Kit Natal.",
    )
    document.getSelection()?.removeAllRanges()
    await waitFor(() => expect(bar()).toBeNull())
  },
}
