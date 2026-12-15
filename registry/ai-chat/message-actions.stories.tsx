import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import {
  expect,
  fn,
  screen,
  spyOn,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { Toaster } from "@/components/ui/toast"

import { AgentMessage, AgentMessageActions } from "./agent-message"
import { MessageActions, MessageMoreMenu } from "./message-actions"
import { FeedbackThumbs, ResponseFeedback } from "./response-feedback"
import { UserMessage, UserMessageActions } from "./user-message"

const meta = {
  title: "AI Chat/Mensagens/Barra de ações da mensagem",
  component: MessageActions,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-[min(468px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MessageActions>

export default meta
type Story = StoryObj<typeof meta>

const NOW = "2026-12-10T14:40:00-03:00"
const SENT = "2026-12-10T14:32:00-03:00"
const REPLY =
  "Revisei as três legendas. Troquei “pronto para presentear” por “embrulhado para presente” na primeira, que soa mais natural."
const LINK = "https://example.com/c/kit-natal#m-42"
const quote = fn()
const retry = fn()

type ReplyProps = Partial<React.ComponentProps<typeof AgentMessageActions>>

/* Os polegares de verdade (Avaliação da resposta): sem o painel, o "Não gostei" só marca. */
function Reply(props: ReplyProps) {
  return (
    <ResponseFeedback>
      <AgentMessage
        agentName="Revisor de textos"
        actions={
          <AgentMessageActions
            text={REPLY}
            time={SENT}
            now={NOW}
            onRetry={() => {}}
            onRetryWith={() => {}}
            feedback={<FeedbackThumbs />}
            link={LINK}
            onQuote={() => {}}
            plainText={REPLY}
            {...props}
          />
        }
      >
        <p>{REPLY}</p>
      </AgentMessage>
    </ResponseFeedback>
  )
}

const barOf = (root: HTMLElement) =>
  root.querySelector("[data-slot=message-actions]") as HTMLElement

const opacityOf = (node: HTMLElement) => getComputedStyle(node).opacity

/* Fora do hover e do foco a barra some, mas o espaço dela fica: a conversa não pula. */
export const Hidden: Story = {
  name: "Escondida",
  render: () => <Reply />,
  play: async ({ canvas, canvasElement }) => {
    const bar = barOf(canvasElement)
    await expect(opacityOf(bar)).toBe("0")
    await expect(bar.getBoundingClientRect().height).toBe(24)
    await userEvent.tab()
    await expect(canvas.getByRole("button", { name: "Copiar" })).toHaveFocus()
    await waitFor(() => expect(opacityOf(bar)).toBe("1"))
    await userEvent.tab({ shift: true })
    await waitFor(() => expect(opacityOf(bar)).toBe("0"))
  },
}

/* O ponteiro espera 400 ms pela dica; o foco do teclado revela a barra como o hover, e a dica vem embaixo. */
export const OnHover: Story = {
  name: "Visível no hover ou no foco",
  render: () => <Reply />,
  play: async ({ canvas, canvasElement }) => {
    const bar = barOf(canvasElement)
    const copy = canvas.getByRole("button", { name: "Copiar" })
    /* Até 400 ms depois de um tooltip fechar (o da story anterior), o próximo abre na hora: espera esfriar. */
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull())
    await new Promise((resolve) => setTimeout(resolve, 450))
    const start = performance.now()
    await userEvent.hover(copy)
    await new Promise((resolve) => setTimeout(resolve, 250))
    await expect(screen.queryByRole("tooltip")).toBeNull()
    const late = await screen.findByRole("tooltip", { name: "Copiar" })
    await expect(performance.now() - start).toBeGreaterThanOrEqual(400)
    await expect(late).toHaveAttribute("data-open")
    await userEvent.unhover(copy)
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull())
    await userEvent.tab()
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    ).toHaveFocus()
    await waitFor(() => expect(opacityOf(bar)).toBe("1"))
    const tip = await screen.findByRole("tooltip", { name: "Tentar de novo" })
    await waitFor(() => expect(tip).toBeVisible())
    await expect(tip.dataset.side).toBe("bottom")
  },
}

/* Marcado, o polegar fica cheio na cor do texto e sem fundo; o outro continua vazio. */
export const Rated: Story = {
  name: "Avaliada (polegar cheio, sem fundo)",
  render: () => <Reply reveal="always" />,
  play: async ({ canvas }) => {
    const up = canvas.getByRole("button", { name: "Gostei" })
    await userEvent.click(up)
    await expect(up).toHaveAttribute("aria-pressed", "true")
    await expect(getComputedStyle(up).backgroundColor).toBe("rgba(0, 0, 0, 0)")
    await expect(up.querySelector(".tabler-icon-thumb-up-filled")).toBeTruthy()
    const down = canvas.getByRole("button", { name: "Não gostei" })
    await expect(down).toHaveAttribute("aria-pressed", "false")
    await userEvent.unhover(up)
    up.blur()
    await expect(getComputedStyle(up).backgroundColor).toBe("rgba(0, 0, 0, 0)")
  },
}

/* Na mensagem da pessoa a barra encosta à direita e a hora vem primeiro. */
export const OnUserMessage: Story = {
  name: "Na mensagem da pessoa",
  render: () => (
    <UserMessage
      text="Pode agendar o carrossel para sexta às 18h?"
      actions={
        <UserMessageActions
          text="Pode agendar o carrossel para sexta às 18h?"
          time="2026-12-10T14:31:00-03:00"
          now={NOW}
          onEdit={() => {}}
          link={LINK}
          reveal="always"
        />
      }
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const bar = barOf(canvasElement)
    await expect(bar.firstElementChild?.tagName).toBe("TIME")
    await expect(bar.firstElementChild).toHaveTextContent("14:31")
    await expect(bar.firstElementChild).toHaveAttribute(
      "title",
      "quinta-feira, 10 de dezembro de 2026, 14:31",
    )
    const names = within(bar)
      .getAllByRole("button")
      .map((button) => button.getAttribute("aria-label"))
    await expect(names).toEqual(["Copiar", "Editar", "Mais ações"])
    const bubble = canvas
      .getByText(/Pode agendar/)
      .closest("[data-slot=long-message]") as HTMLElement
    await expect(bar.getBoundingClientRect().right).toBe(
      bubble.getBoundingClientRect().right - 12,
    )
  },
}

/* No toque não há hover: a barra fica sempre à vista, com alvos de 40 × 32 px e ícones de 20 px. */
export const Touch: Story = {
  name: "Sempre visível no toque",
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  render: () => <Reply touch />,
  play: async ({ canvas, canvasElement }) => {
    const bar = barOf(canvasElement)
    await expect(opacityOf(bar)).toBe("1")
    await expect(bar.getBoundingClientRect().height).toBe(32)
    const copy = canvas.getByRole("button", { name: "Copiar" })
    await expect(copy.getBoundingClientRect().width).toBe(40)
    await expect(copy.getBoundingClientRect().height).toBe(32)
    await expect(copy.querySelector("svg")?.getBoundingClientRect().width).toBe(
      20,
    )
  },
}

/* Copiar troca o ícone pelo check por 2 s e o leitor de tela ouve "Copiado". */
export const Copied: Story = {
  name: "Copiado (check por 2 s)",
  render: () => <Reply reveal="always" />,
  play: async ({ canvas, canvasElement }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const copy = canvas.getByRole("button", { name: "Copiar" })
    await userEvent.click(copy)
    await expect(write).toHaveBeenCalledWith(REPLY)
    await waitFor(() => expect(copy).toHaveAccessibleName("Copiado"))
    await expect(copy).toHaveAttribute("data-copy-state", "copied")
    await userEvent.hover(copy)
    const tip = await screen.findByRole("tooltip", { name: "Copiado" })
    await waitFor(() => expect(tip).toBeVisible())
    await expect(
      canvasElement.querySelector("[data-slot=copy-announcer]"),
    ).toHaveTextContent("Copiado")
    write.mockRestore()
  },
}

/* O "Mais" abre o menu do lado da barra; Esc fecha e devolve o foco ao botão. */
export const MoreMenuOpen: Story = {
  name: "Menu “Mais” aberto",
  decorators: [
    (Story) => (
      <div className="pb-44">
        <Story />
      </div>
    ),
  ],
  render: () => <Reply reveal="always" />,
  play: async ({ canvas }) => {
    const more = canvas.getByRole("button", { name: "Mais ações" })
    await userEvent.hover(more)
    const tip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tip).toBeVisible())
    await expect(tip).toHaveTextContent(/^Mais$/)
    await expect(tip.dataset.align).toBe("start")
    await expect(more).toHaveAccessibleName("Mais ações")
    await userEvent.click(more)
    const menu = await screen.findByRole("menu")
    const items = within(menu).getAllByRole("menuitem")
    await expect(items.map((item) => item.textContent)).toEqual([
      "Copiar link da mensagem",
      "Citar na conversa",
      "Copiar como texto simples",
    ])
    await expect(menu).toHaveTextContent("Hoje, 14:32")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(menu).not.toBeVisible())
    await expect(more).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    const reopened = await screen.findByRole("menu")
    await waitFor(() => expect(reopened).toBeVisible())
    await userEvent.keyboard("{ArrowDown}")
    await waitFor(() =>
      expect(
        within(reopened).getByRole("menuitem", { name: "Citar na conversa" }),
      ).toHaveAttribute("data-highlighted"),
    )
  },
}

const withToaster: Story["decorators"] = [
  (Story) => (
    <>
      <Story />
      <Toaster />
    </>
  ),
]

const toasts = () => screen.getByRole("region", { name: "Notificações" })

/* A cópia pelo menu confirma num toast; citar entrega a mensagem ao app. */
export const CopyFromMenu: Story = {
  name: "Copiar pelo menu",
  decorators: withToaster,
  render: () => <Reply reveal="always" onQuote={quote} />,
  play: async ({ canvas }) => {
    quote.mockClear()
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const more = canvas.getByRole("button", { name: "Mais ações" })
    await userEvent.click(more)
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Citar na conversa" }),
    )
    await expect(quote).toHaveBeenCalledOnce()
    await userEvent.click(more)
    await userEvent.click(
      await screen.findByRole("menuitem", {
        name: "Copiar como texto simples",
      }),
    )
    await expect(write).toHaveBeenLastCalledWith(REPLY)
    await expect(await within(toasts()).findByText("Copiado")).toBeVisible()
    await userEvent.click(more)
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Copiar link da mensagem" }),
    )
    await expect(write).toHaveBeenLastCalledWith(LINK)
    await expect(
      await within(toasts()).findByText("Link da mensagem copiado"),
    ).toBeVisible()
    write.mockRestore()
  },
}

/* Sem a área de transferência, o botão e o toast do menu dizem que não deu. */
export const CopyFailed: Story = {
  name: "Não deu para copiar",
  decorators: withToaster,
  render: () => <Reply reveal="always" />,
  play: async ({ canvas }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockRejectedValue(
      new Error("negado"),
    )
    const copy = canvas.getByRole("button", { name: "Copiar" })
    await userEvent.click(copy)
    await waitFor(() =>
      expect(copy).toHaveAccessibleName("Não deu para copiar"),
    )
    await expect(copy).toHaveAttribute("data-copy-state", "failed")
    await userEvent.click(canvas.getByRole("button", { name: "Mais ações" }))
    await userEvent.click(
      await screen.findByRole("menuitem", {
        name: "Copiar como texto simples",
      }),
    )
    await expect(
      await within(toasts()).findByText("Não deu para copiar"),
    ).toBeVisible()
    write.mockRestore()
  },
}

/* Cada item do "Mais" só existe com o seu prop; sem nenhum, o botão some. Sem `onRetryWith`, não há a seta. */
export const OnlyGivenItems: Story = {
  name: "Só os itens que existem",
  decorators: [
    (Story) => (
      <div className="pb-24">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <div className="flex flex-col gap-24">
      <Reply
        reveal="always"
        link={undefined}
        plainText={undefined}
        onRetryWith={undefined}
      />
      <Reply
        reveal="always"
        link={undefined}
        onQuote={undefined}
        plainText={undefined}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [quoteOnly, none] = Array.from(
      canvasElement.querySelectorAll<HTMLElement>(
        "[data-slot=message-actions]",
      ),
    )
    const first = within(quoteOnly)
    await expect(
      first.queryByRole("button", { name: "Tentar de novo com ajuste" }),
    ).toBeNull()
    await expect(
      first.getByRole("button", { name: "Tentar de novo" }),
    ).toBeVisible()
    await expect(
      within(none).queryByRole("button", { name: "Mais ações" }),
    ).toBeNull()
    await userEvent.click(first.getByRole("button", { name: "Mais ações" }))
    const menu = await screen.findByRole("menu")
    await expect(
      within(menu)
        .getAllByRole("menuitem")
        .map((item) => item.textContent),
    ).toEqual(["Citar na conversa"])
  },
}

/* Desligado sem sair do Tab: o nome continua "Tentar de novo" e a dica diz por quê. */
export const DisabledItem: Story = {
  name: "Item desabilitado",
  render: () => (
    <Reply
      reveal="always"
      onRetry={retry}
      retryDisabledReason="Espere o agente terminar"
    />
  ),
  play: async ({ canvas }) => {
    retry.mockClear()
    await userEvent.tab()
    await userEvent.tab()
    const button = canvas.getByRole("button", { name: "Tentar de novo" })
    await expect(button).toHaveFocus()
    await expect(button).toHaveAttribute("aria-disabled", "true")
    await expect(button).toHaveAccessibleDescription("Espere o agente terminar")
    const tip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tip).toBeVisible())
    await expect(tip).toHaveTextContent("Espere o agente terminar")
    await expect(tip.dataset.align).toBe("start")
    await expect(tip.getBoundingClientRect().left).toBe(
      button.getBoundingClientRect().left,
    )
    await userEvent.keyboard("{Enter}")
    await expect(retry).not.toHaveBeenCalled()
    const adjust = canvas.getByRole("button", {
      name: "Tentar de novo com ajuste",
    })
    await expect(adjust).toHaveAttribute("aria-disabled", "true")
    await userEvent.tab()
    await expect(adjust).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(screen.queryByRole("menu")).toBeNull()
    button.focus()
  },
}

/* No toque a 360px, com versões: setas de 28px e a hora só no menu, para a barra caber na coluna. */
export const TouchWithVersions: Story = {
  name: "No toque com versões (360px)",
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <div className="flex flex-col gap-6">
      <Reply touch versions={{ value: 1, count: 3, onValueChange: () => {} }} />
      <Reply touch versions={{ value: 2, count: 3, generating: true }} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const bars = canvasElement.querySelectorAll<HTMLElement>(
      "[data-slot=message-actions]",
    )
    for (const bar of Array.from(bars)) {
      await expect(bar.scrollWidth).toBeLessThanOrEqual(bar.clientWidth)
      await expect(
        getComputedStyle(bar.querySelector("time") as HTMLElement).display,
      ).toBe("none")
      const back = within(bar).getByRole("button", { name: "Versão anterior" })
      await expect(back.getBoundingClientRect().width).toBe(28)
      await expect(back.getBoundingClientRect().height).toBe(32)
      await expect(
        within(bar)
          .getByRole("button", { name: "Copiar" })
          .getBoundingClientRect().width,
      ).toBe(40)
    }
  },
}

/* O app mostra e tira o motivo com o foco no botão: o mesmo nó continua focado. */
function BusyReply() {
  const [busy, setBusy] = React.useState(true)
  React.useEffect(() => {
    const flip = () => setBusy((was) => !was)
    window.addEventListener("story:busy", flip)
    return () => window.removeEventListener("story:busy", flip)
  }, [])
  return (
    <Reply
      reveal="always"
      onRetry={retry}
      retryDisabledReason={busy ? "Espere o agente terminar" : undefined}
    />
  )
}

export const ReasonCleared: Story = {
  name: "Motivo que some sem perder o foco",
  render: () => <BusyReply />,
  play: async ({ canvas }) => {
    retry.mockClear()
    await userEvent.tab()
    await userEvent.tab()
    const button = canvas.getByRole("button", { name: "Tentar de novo" })
    await expect(button).toHaveFocus()
    await expect(button).toHaveAttribute("aria-disabled", "true")
    window.dispatchEvent(new Event("story:busy"))
    await waitFor(() => expect(button).not.toHaveAttribute("aria-disabled"))
    await expect(button).toHaveFocus()
    await expect(button).toBe(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    )
    await expect(button).not.toHaveAccessibleDescription(
      "Espere o agente terminar",
    )
    await userEvent.keyboard("{Enter}")
    await expect(retry).toHaveBeenCalledOnce()
    window.dispatchEvent(new Event("story:busy"))
    await waitFor(() => expect(button).toHaveAttribute("aria-disabled", "true"))
    await expect(button).toHaveFocus()
    await expect(button).toHaveAccessibleDescription("Espere o agente terminar")
    button.blur()
  },
}

/* O HTML sai às 23:59:59 e a hidratação vem depois da meia-noite: sem `now`, a hora da barra e a do menu só entram no cliente. */
export const Hydrated: Story = {
  name: "Hidratada depois da meia-noite",
  decorators: [
    (Story) => (
      <div className="pb-44">
        <Story />
      </div>
    ),
  ],
  render: () => <div data-testid="ssr" />,
  play: async ({ canvas }) => {
    const realNow = Date.now
    const offset = new Date("2026-12-10T23:59:59-03:00").getTime() - realNow()
    let shift = 0
    Date.now = () => realNow() + offset + shift
    const time = "2026-12-10T23:00:00-03:00"
    const tree = (
      <MessageActions reveal="always" time={time}>
        <MessageMoreMenu defaultOpen time={time} onQuote={() => {}} />
      </MessageActions>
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
        expect(host.querySelector("time")).toHaveTextContent(/10 dez.*23:00/),
      )
      await expect(await screen.findByRole("menu")).toHaveTextContent(
        /10 dez.*23:00/,
      )
      await expect(errors).toEqual([])
    } finally {
      Date.now = realNow
      root.unmount()
    }
  },
}
