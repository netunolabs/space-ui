import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import {
  expect,
  fireEvent,
  fn,
  screen,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/toast"

import { AgentMessage } from "./agent-message"
import { ConversationColumn } from "./conversation-column"
import {
  ConversationOutline,
  type ConversationOutlineProps,
  type OutlineItem,
} from "./conversation-outline"
import { UserMessage } from "./user-message"

const TURNS = [
  {
    id: "turn-1",
    request: "Crie 3 legendas para o post do Kit Natal",
    reply:
      "Aqui estão as 3 opções de legenda, da mais curta para a mais longa.",
  },
  {
    id: "turn-2",
    request: "Agora uma versão mais curta",
    reply: "“Presente pronto, sem correria. Link na bio.”",
  },
  {
    id: "turn-3",
    request: "Agende para sexta às 18h",
    reply:
      "Agendado para sex, 11 dez, 18:00, no Instagram da Lumi Cosméticos. Te aviso quando sair.",
  },
  {
    id: "turn-4",
    request: "Responde quem perguntou do prazo de entrega",
    reply: "Deixei 7 respostas prontas para você aprovar.",
  },
]

const ITEMS: OutlineItem[] = TURNS.map((turn) => ({
  id: turn.id,
  request: turn.request,
  replyId: `${turn.id}-reply`,
  reply: turn.reply,
}))

const onNavigate = fn()

type PaneProps = Partial<ConversationOutlineProps> & {
  width: number
  height: number
  turns?: typeof TURNS
  label: string
  listClassName?: string
}

/* A coluna real com `listClassName="pb-40"`: sobra espaço para o último pedido subir até 16 px do topo. */
function Pane({
  width,
  height,
  turns = TURNS,
  label,
  listClassName = "pb-40",
  ...props
}: PaneProps) {
  return (
    <section
      aria-label={label}
      className="relative flex max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border"
      style={{ width, height }}
    >
      <ConversationColumn
        label="Conversa com Community manager"
        initialScroll="top"
        listClassName={listClassName}
      >
        {turns.map((turn) => (
          <React.Fragment key={turn.id}>
            <UserMessage id={turn.id} text={turn.request} />
            <AgentMessage id={`${turn.id}-reply`} agentName="Community manager">
              <p>{turn.reply}</p>
            </AgentMessage>
          </React.Fragment>
        ))}
      </ConversationColumn>
      <ConversationOutline
        items={turns.map((turn) => ({
          id: turn.id,
          request: turn.request,
          replyId: `${turn.id}-reply`,
          reply: turn.reply,
        }))}
        onNavigate={onNavigate}
        {...props}
      />
    </section>
  )
}

const rail = () => screen.getByRole("button", { name: "Sumário da conversa" })
/* O trilho só aparece depois de medir a largura da área. */
const railReady = () =>
  screen.findByRole("button", { name: "Sumário da conversa" })
const panel = () =>
  within(screen.getByRole("dialog", { name: "Sumário da conversa" }))
const ticks = () => Array.from(rail().children) as HTMLElement[]
const log = () => screen.getByRole("log")

/* Rola a conversa até o pedido ficar no topo, sem animação. */
function scrollTo(id: string) {
  const target = document.getElementById(id)
  log().scrollTop = target?.offsetTop ?? 0
}

const meta = {
  title: "AI Chat/Tela/Sumário da conversa",
  component: ConversationOutline,
  tags: ["autodocs"],
  args: { items: ITEMS },
} satisfies Meta<typeof ConversationOutline>

export default meta
type Story = StoryObj<typeof meta>

/* Com menos de 3 pedidos, ou numa área com menos de 896 px, o trilho não aparece. */
export const Hidden: Story = {
  name: "Escondido (menos de 3 pedidos ou tela estreita)",
  render: () => (
    <div className="grid gap-4">
      <Pane label="Estreita" width={336} height={240} />
      <Pane
        label="Dois pedidos"
        width={960}
        height={200}
        turns={TURNS.slice(0, 2)}
      />
    </div>
  ),
  play: async () => {
    for (const name of ["Estreita", "Dois pedidos"]) {
      const pane = within(screen.getByRole("region", { name }))
      await expect(pane.getAllByRole("article").length).toBeGreaterThan(0)
      await expect(
        pane.queryByRole("button", { name: "Sumário da conversa" }),
      ).toBeNull()
    }
  },
}

/* Um traço por pedido; o mais longo é o que está à vista e muda quando a conversa rola. */
export const RailAtRest: Story = {
  name: "Trilho em repouso",
  render: () => <Pane label="Conversa" width={960} height={240} />,
  play: async () => {
    await railReady()
    await expect(rail()).toHaveAttribute("aria-expanded", "false")
    await expect(rail()).toHaveAttribute("data-slot", "conversation-outline")
    await expect(ticks()).toHaveLength(4)
    await waitFor(() => expect(ticks()[0]).toHaveAttribute("data-current"))
    scrollTo("turn-2")
    await waitFor(() => expect(ticks()[1]).toHaveAttribute("data-current"))
    await waitFor(() =>
      expect(ticks().map((tick) => tick.getBoundingClientRect().width)).toEqual(
        [12, 20, 12, 12],
      ),
    )
  },
}

/* O hover abre a lista; pelo teclado, Enter abre (foco sozinho não abre popover do ui-sdk) e Esc devolve o foco ao trilho. */
export const OpenOnHover: Story = {
  name: "Lista aberta no hover",
  render: () => <Pane label="Conversa" width={960} height={240} />,
  play: async () => {
    await railReady()
    scrollTo("turn-2")
    await waitFor(() => expect(ticks()[1]).toHaveAttribute("data-current"))
    rail().focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(rail()).toHaveAttribute("aria-expanded", "true"))
    await waitFor(() =>
      expect(
        panel().getByRole("button", { name: "Seus pedidos" }),
      ).toHaveFocus(),
    )
    await userEvent.tab()
    await userEvent.tab()
    const first = panel().getByRole("button", {
      name: "Crie 3 legendas para o post do Kit Natal",
    })
    await expect(first).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(
      panel().getByRole("button", { name: "Agora uma versão mais curta" }),
    ).toHaveFocus()
    await userEvent.keyboard("{ArrowUp}{ArrowUp}")
    await expect(
      panel().getByRole("button", {
        name: "Responde quem perguntou do prazo de entrega",
      }),
    ).toHaveFocus()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await expect(rail()).toHaveFocus()
    await expect(rail()).toHaveAttribute("aria-expanded", "false")
    rail().blur()
    await userEvent.hover(rail())
    await waitFor(() => expect(rail()).toHaveAttribute("aria-expanded", "true"))
    const requests = panel().getByRole("list", { name: "Seus pedidos" })
    await expect(within(requests).getAllByRole("button")).toHaveLength(4)
    await userEvent.click(panel().getByRole("button", { name: "Respostas" }))
    await expect(
      panel().getByRole("button", { name: "Respostas" }),
    ).toHaveAttribute("aria-pressed", "true")
    await waitFor(() =>
      expect(
        panel().getByRole("button", { name: /^Agendado para sex/ }),
      ).toBeVisible(),
    )
    await userEvent.click(panel().getByRole("button", { name: "Seus pedidos" }))
    await expect(
      panel().getByRole("list", { name: "Seus pedidos" }),
    ).toBeVisible()
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* O pedido à vista fica marcado na lista e no trilho, nas duas abas. */
export const CurrentItem: Story = {
  name: "Item atual",
  render: () => <Pane label="Conversa" width={960} height={240} />,
  play: async () => {
    await railReady()
    scrollTo("turn-3")
    await waitFor(() => expect(ticks()[2]).toHaveAttribute("data-current"))
    await userEvent.click(rail())
    const current = panel().getByRole("button", {
      name: "Agende para sexta às 18h",
    })
    await expect(current).toHaveAttribute("aria-current", "true")
    await expect(
      panel()
        .getAllByRole("button")
        .filter((button) => button.hasAttribute("aria-current")),
    ).toHaveLength(1)
    await userEvent.click(panel().getByRole("button", { name: "Respostas" }))
    await expect(
      panel().getByRole("button", { name: /^Agendado para sex/ }),
    ).toHaveAttribute("aria-current", "true")
    ;(document.activeElement as HTMLElement).blur()
  },
}

const landingGap = (target: HTMLElement) =>
  Math.abs(log().scrollTop - (target.offsetTop - 16))

/* Clicar leva a mensagem a 16 px do topo, pisca o fundo, fecha a lista e põe o foco na mensagem.
   A captura sai com o destaque parado no começo, com o fundo cheio. */
export const JumpWithFlash: Story = {
  name: "Salto com destaque na mensagem",
  parameters: { shots: { settle: false } },
  render: () => <Pane label="Conversa" width={960} height={240} />,
  play: async () => {
    await userEvent.click(await railReady())
    await userEvent.click(
      panel().getByRole("button", { name: "Agende para sexta às 18h" }),
    )
    const target = document.getElementById("turn-3") as HTMLElement
    await expect(onNavigate).toHaveBeenCalledWith("turn-3")
    await expect(target).toHaveClass("animate-flash", "rounded-lg")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(target).toHaveFocus())
    await waitFor(() => expect(landingGap(target)).toBeLessThan(2))
    await waitFor(() => expect(ticks()[2]).toHaveAttribute("data-current"))
    const flash = target
      .getAnimations()
      .find((a) => (a as CSSAnimation).animationName === "flash")
    await expect(flash).toBeDefined()
    flash?.pause()
    if (flash) flash.currentTime = 300
  },
}

const pause = () => new Promise((resolve) => window.setTimeout(resolve, 300))

/* Saltar para uma resposta curta deixa o pedido seguinte à vista: o sumário segura o escolhido até a pessoa rolar. */
export const HoldAfterJump: Story = {
  name: "Salto segura o item escolhido até a rolagem",
  render: () => (
    <Pane label="Conversa" width={960} height={240} defaultTab="replies" />
  ),
  play: async () => {
    await userEvent.click(await railReady())
    await userEvent.click(
      panel().getByRole("button", { name: /Presente pronto/ }),
    )
    const target = document.getElementById("turn-2-reply") as HTMLElement
    const next = document.getElementById("turn-3") as HTMLElement
    await waitFor(() => expect(landingGap(target)).toBeLessThan(2))
    await pause()
    await expect(next.getBoundingClientRect().bottom).toBeLessThan(
      log().getBoundingClientRect().bottom,
    )
    await expect(ticks()[1]).toHaveAttribute("data-current")
    fireEvent.wheel(log())
    log().scrollTop += 4
    await waitFor(() => expect(ticks()[2]).toHaveAttribute("data-current"))
    target.blur()
  },
}

/* Sem folga embaixo, o último pedido não chega ao topo e o anterior segue à vista: o sumário marca o escolhido. */
export const HoldLastRequest: Story = {
  name: "Salto para o último pedido",
  render: () => (
    <Pane label="Conversa" width={960} height={240} listClassName="" />
  ),
  play: async () => {
    await userEvent.click(await railReady())
    await userEvent.click(
      panel().getByRole("button", {
        name: "Responde quem perguntou do prazo de entrega",
      }),
    )
    const target = document.getElementById("turn-4") as HTMLElement
    await waitFor(() => expect(target).toHaveFocus())
    await pause()
    await expect(landingGap(target)).toBeGreaterThan(16)
    await expect(ticks()[3]).toHaveAttribute("data-current")
    fireEvent.keyDown(target, { key: "ArrowUp" })
    log().scrollTop -= 4
    await waitFor(() => expect(ticks()[3]).not.toHaveAttribute("data-current"))
    target.blur()
  },
}

const currentChange = fn()

/* Tecla, clique ou rolagem fora da conversa, como no composer, não soltam o item escolhido. */
export const HoldOutsideGesture: Story = {
  name: "Gesto fora da conversa mantém o item escolhido",
  render: () => (
    <div className="grid gap-3">
      <Pane
        label="Conversa"
        width={960}
        height={240}
        defaultTab="replies"
        onCurrentChange={currentChange}
      />
      <textarea
        aria-label="Mensagem"
        rows={2}
        defaultValue={"Linha 1\nLinha 2\nLinha 3\nLinha 4"}
        className="w-60 rounded-lg p-2 ring-1 ring-border"
      />
    </div>
  ),
  play: async () => {
    await userEvent.click(await railReady())
    await userEvent.click(
      panel().getByRole("button", { name: /Presente pronto/ }),
    )
    const target = document.getElementById("turn-2-reply") as HTMLElement
    await waitFor(() => expect(landingGap(target)).toBeLessThan(2))
    await pause()
    await expect(ticks()[1]).toHaveAttribute("data-current")
    currentChange.mockClear()
    const outside = screen.getByRole("textbox", { name: "Mensagem" })
    fireEvent.pointerDown(outside)
    fireEvent.keyDown(outside, { key: "ArrowDown" })
    outside.scrollTop = 20
    fireEvent.scroll(outside)
    await expect(currentChange).not.toHaveBeenCalled()
    await expect(ticks()[1]).toHaveAttribute("data-current")
    fireEvent.wheel(log())
    log().scrollTop += 4
    await waitFor(() => expect(currentChange).toHaveBeenCalledWith("turn-3"))
    await waitFor(() => expect(ticks()[2]).toHaveAttribute("data-current"))
    target.blur()
  },
}

const pageChange = fn()

/* Sem área de rolagem própria a página rola a conversa; o composer fica fora dela. */
function PagePane() {
  return (
    <div data-motion="reduce" className="grid gap-3 p-4" style={{ width: 960 }}>
      <section aria-label="Conversa" className="relative text-sm">
        <div className="grid gap-4 pr-10" style={{ paddingBottom: "100vh" }}>
          {TURNS.map((turn) => (
            <React.Fragment key={turn.id}>
              <UserMessage id={turn.id} text={turn.request} />
              <AgentMessage
                id={`${turn.id}-reply`}
                agentName="Community manager"
              >
                <p>{turn.reply}</p>
              </AgentMessage>
            </React.Fragment>
          ))}
        </div>
        <ConversationOutline
          items={ITEMS}
          defaultTab="replies"
          onCurrentChange={pageChange}
        />
      </section>
      <textarea
        aria-label="Mensagem"
        rows={2}
        className="sticky bottom-4 w-60 rounded-lg bg-background p-2 ring-1 ring-border"
      />
    </div>
  )
}

export const HoldOutsideGesturePage: Story = {
  name: "Gesto fora da conversa mantém o item com a página rolando",
  parameters: { layout: "fullscreen" },
  render: () => <PagePane />,
  play: async () => {
    const page = document.scrollingElement as HTMLElement
    await userEvent.click(await railReady())
    await userEvent.click(
      panel().getByRole("button", { name: /Presente pronto/ }),
    )
    const target = document.getElementById("turn-2-reply") as HTMLElement
    await waitFor(() =>
      expect(Math.abs(target.getBoundingClientRect().top - 16)).toBeLessThan(2),
    )
    await pause()
    await expect(ticks()[1]).toHaveAttribute("data-current")
    pageChange.mockClear()
    const composer = screen.getByRole("textbox", { name: "Mensagem" })
    fireEvent.pointerDown(composer)
    fireEvent.keyDown(composer, { key: "ArrowDown" })
    page.scrollTop += 4
    await pause()
    await expect(pageChange).not.toHaveBeenCalled()
    await expect(ticks()[1]).toHaveAttribute("data-current")
    fireEvent.wheel(target)
    page.scrollTop += 4
    await waitFor(() => expect(pageChange).toHaveBeenCalledWith("turn-3"))
    await waitFor(() => expect(ticks()[2]).toHaveAttribute("data-current"))
    target.blur()
    page.scrollTop = 0
  },
}

export const BodyKeyReleasesPage: Story = {
  name: "Tecla com o foco no body solta o item com a página rolando",
  parameters: { layout: "fullscreen" },
  render: () => <PagePane />,
  play: async () => {
    const page = document.scrollingElement as HTMLElement
    await userEvent.click(await railReady())
    await userEvent.click(
      panel().getByRole("button", { name: /Presente pronto/ }),
    )
    const target = document.getElementById("turn-2-reply") as HTMLElement
    await waitFor(() =>
      expect(Math.abs(target.getBoundingClientRect().top - 16)).toBeLessThan(2),
    )
    await pause()
    await expect(ticks()[1]).toHaveAttribute("data-current")
    pageChange.mockClear()
    fireEvent.keyDown(document.body, { key: "PageDown" })
    page.scrollTop += 4
    await waitFor(() => expect(pageChange).toHaveBeenCalledWith("turn-3"))
    await waitFor(() => expect(ticks()[2]).toHaveAttribute("data-current"))
    page.scrollTop = 0
  },
}

/* Controlado, o app marca outro pedido sem rolar: a próxima mudança na vista volta ao pedido à vista. */
function ControlledPane() {
  const [current, setCurrent] = React.useState("turn-1")
  return (
    <div className="grid justify-items-start gap-3">
      <Button onClick={() => setCurrent("turn-3")}>Marcar o terceiro</Button>
      <Pane
        label="Conversa"
        width={960}
        height={240}
        currentId={current}
        onCurrentChange={setCurrent}
      />
    </div>
  )
}

export const ControlledCurrent: Story = {
  name: "Atual controlado, trocado pelo app",
  render: () => <ControlledPane />,
  play: async () => {
    await railReady()
    await waitFor(() => expect(ticks()[0]).toHaveAttribute("data-current"))
    await userEvent.click(
      screen.getByRole("button", { name: "Marcar o terceiro" }),
    )
    await waitFor(() => expect(ticks()[2]).toHaveAttribute("data-current"))
    const view = log().getBoundingClientRect()
    const below = ["turn-2", "turn-3", "turn-4"]
      .map((id) => document.getElementById(id) as HTMLElement)
      .find((element) => element.getBoundingClientRect().top > view.bottom)
    if (!below) throw new Error("Nenhum pedido abaixo da vista")
    const step = below.getBoundingClientRect().top - view.bottom + 4
    const first = document.getElementById("turn-1") as HTMLElement
    await expect(first.getBoundingClientRect().bottom - step).toBeGreaterThan(
      view.top + 24,
    )
    log().scrollTop += step
    await waitFor(() => expect(ticks()[0]).toHaveAttribute("data-current"))
  },
}

/* Com movimento reduzido, o salto é instantâneo e a mensagem não pisca: só o foco marca onde parou. */
export const JumpReducedMotion: Story = {
  name: "Salto sem destaque com movimento reduzido",
  render: () => (
    <div data-motion="reduce">
      <Pane label="Conversa" width={960} height={240} />
    </div>
  ),
  play: async () => {
    await userEvent.click(await railReady())
    const tops: number[] = []
    const record = () => tops.push(log().scrollTop)
    log().addEventListener("scroll", record)
    await userEvent.click(
      panel().getByRole("button", { name: "Agende para sexta às 18h" }),
    )
    const target = document.getElementById("turn-3") as HTMLElement
    await expect(landingGap(target)).toBeLessThan(2)
    await expect(target).not.toHaveClass("animate-flash")
    await expect(target.getAnimations()).toHaveLength(0)
    await waitFor(() => expect(target).toHaveFocus())
    log().removeEventListener("scroll", record)
    await expect(tops.length).toBeLessThanOrEqual(1)
    await expect(onNavigate).toHaveBeenCalledWith("turn-3")
  },
}

/* Com o foco na conversa e a lista aberta no hover, um clique que não move o foco (o do controle por voz) ainda o leva à mensagem; o tabindex sai no blur. */
export const JumpWithoutFocus: Story = {
  name: "Salto com um clique que não move o foco",
  render: () => <Pane label="Conversa" width={960} height={240} />,
  play: async () => {
    await railReady()
    log().focus()
    await userEvent.hover(rail())
    await waitFor(() => expect(rail()).toHaveAttribute("aria-expanded", "true"))
    const item = panel().getByRole("button", {
      name: "Agende para sexta às 18h",
    })
    await expect(log()).toHaveFocus()
    item.click()
    const target = document.getElementById("turn-3") as HTMLElement
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await expect(target).toHaveFocus()
    target.blur()
    await expect(target).not.toHaveAttribute("tabindex")
    await userEvent.unhover(rail())
  },
}

function LatePane() {
  const [loaded, setLoaded] = React.useState(false)
  return (
    <div className="grid justify-items-start gap-3">
      <Pane
        label="Conversa"
        width={960}
        height={240}
        turns={loaded ? TURNS : []}
        items={ITEMS}
      />
      <Button variant="raised" size="compact" onClick={() => setLoaded(true)}>
        Carregar a conversa
      </Button>
    </div>
  )
}

/* O sumário chega antes das mensagens: quando elas montam, o trilho passa a seguir a rolagem. A coluna presa ao fim rola sozinha, então o play insiste. */
export const LateMessages: Story = {
  name: "Mensagens que montam depois",
  render: () => <LatePane />,
  play: async () => {
    await railReady()
    await expect(document.getElementById("turn-1")).toBeNull()
    const load = screen.getByRole("button", { name: "Carregar a conversa" })
    await userEvent.click(load)
    load.blur()
    await waitFor(() =>
      expect(document.getElementById("turn-2")).not.toBeNull(),
    )
    await waitFor(() => {
      scrollTo("turn-2")
      expect(ticks()[1]).toHaveAttribute("data-current")
    })
  },
}

const countedFind = fn((id: string) => document.getElementById(id))

/* O streaming muda o DOM muitas vezes num quadro: o sumário confere as mensagens uma vez por quadro, não a cada mudança. */
export const StreamingBurst: Story = {
  name: "Rajada de mudanças no DOM",
  render: () => (
    <Pane label="Conversa" width={960} height={240} getMessage={countedFind} />
  ),
  play: async ({ canvasElement }) => {
    await railReady()
    const frame = () => new Promise((done) => requestAnimationFrame(done))
    await frame()
    countedFind.mockClear()
    const stream = document.createElement("p")
    canvasElement.append(stream)
    for (let token = 0; token < 20; token++) {
      stream.append(`token ${token} `)
      await Promise.resolve()
    }
    stream.remove()
    await frame()
    await frame()
    await expect(countedFind.mock.calls.length).toBeLessThanOrEqual(
      2 * ITEMS.length,
    )
  },
}

/* Uma mensagem que saiu da conversa vira um aviso, e o foco volta ao trilho. */
export const NotFound: Story = {
  name: "Mensagem não encontrada",
  render: () => (
    <>
      <Pane
        label="Conversa"
        width={960}
        height={240}
        items={[
          { id: "turn-0", request: "Mostre o calendário de dezembro" },
          ...ITEMS,
        ]}
      />
      <Toaster />
    </>
  ),
  play: async () => {
    await userEvent.click(await railReady())
    await userEvent.click(
      panel().getByRole("button", { name: "Mostre o calendário de dezembro" }),
    )
    await expect(
      await screen.findByText("Mensagem não encontrada"),
    ).toBeVisible()
    await waitFor(() => expect(rail()).toHaveFocus())
    rail().blur()
  },
}
