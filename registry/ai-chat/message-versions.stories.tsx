import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { Textarea } from "@/components/ui/textarea"

import { AgentMessage, AgentMessageActions } from "./agent-message"
import { RetryAction, VersionSwitcher } from "./message-versions"
import { FeedbackThumbs, ResponseFeedback } from "./response-feedback"

const meta = {
  title: "AI Chat/Mensagens/Tentar de novo e versões",
  component: RetryAction,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RetryAction>

export default meta
type Story = StoryObj<typeof meta>

const NOW = "2026-12-10T14:40:00-03:00"
const SENT = "2026-12-10T14:32:00-03:00"

type Version = readonly [title: string, caption: string]

const VERSIONS: Version[] = [
  [
    "Legenda revisada:",
    "Kit Natal Lumi: presente que cuida de quem você ama, com frete grátis e entrega em até 2 dias úteis. #presentedenatal",
  ],
  [
    "Versão mais curta:",
    "Kit Natal Lumi: presente que cuida, entrega em 2 dias.",
  ],
  [
    "Versão mais descontraída:",
    "Bateu a dúvida do presente? O Kit Natal Lumi resolve e ainda chega em 2 dias. #presentedenatal",
  ],
]

const retry = fn()
const retryWith = fn()

type ReplyProps = Partial<React.ComponentProps<typeof AgentMessageActions>> & {
  version?: Version
  dimmed?: boolean
}

/* A barra completa do protótipo: avaliação de verdade e o "Mais" com os três itens. */
function Reply({ version = VERSIONS[0], dimmed, ...props }: ReplyProps) {
  const [title, caption] = version
  const text = `${title}\n\n${caption}`
  return (
    <ResponseFeedback>
      <AgentMessage
        agentName="Revisor de textos"
        dimmed={dimmed}
        actions={
          <AgentMessageActions
            text={text}
            time={SENT}
            now={NOW}
            reveal="always"
            onRetry={retry}
            onRetryWith={retryWith}
            feedback={<FeedbackThumbs />}
            link="https://example.com/c/kit-natal#m-42"
            onQuote={() => {}}
            plainText={text}
            {...props}
          />
        }
      >
        <p>{title}</p>
        <p>{caption}</p>
      </AgentMessage>
    </ResponseFeedback>
  )
}

function Versions() {
  const [value, setValue] = React.useState(1)
  return (
    <Reply
      version={VERSIONS[value]}
      versions={{ value, count: VERSIONS.length, onValueChange: setValue }}
    />
  )
}

const announcer = (root: HTMLElement, slot: string) =>
  root.querySelector(`[data-slot=${slot}]`)

/* Com uma versão só, não há seletor; o "Tentar de novo" pede outra e avisa o leitor de tela. */
export const OneVersion: Story = {
  name: "Uma versão (sem seletor)",
  render: () => <Reply />,
  play: async ({ canvas, canvasElement }) => {
    retry.mockClear()
    await expect(
      canvas.queryByRole("button", { name: "Versão anterior" }),
    ).toBeNull()
    await userEvent.tab()
    await userEvent.tab()
    const button = canvas.getByRole("button", { name: "Tentar de novo" })
    await expect(button).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(retry).toHaveBeenCalledOnce()
    const region = announcer(canvasElement, "retry-announcer") as HTMLElement
    await expect(region).toHaveTextContent("Gerando outra versão")
    const said = region.firstElementChild
    await userEvent.keyboard("{Enter}")
    await expect(retry).toHaveBeenCalledTimes(2)
    await expect(region).toHaveTextContent("Gerando outra versão")
    await expect(region.firstElementChild).not.toBe(said)
    button.blur()
  },
}

/* Enquanto a nova chega, a antiga esmaece, o contador gira e nada troca a versão. */
export const Generating: Story = {
  name: "Gerando outra (a antiga a 60%)",
  render: () => (
    <Reply
      version={VERSIONS[1]}
      dimmed
      versions={{ value: 2, count: 3, generating: true }}
      retryDisabledReason="Gerando outra versão"
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    retry.mockClear()
    const prose = canvasElement.querySelector("[data-slot=chat-prose]")
    await expect(getComputedStyle(prose as HTMLElement).opacity).toBe("0.6")
    const switcher = canvasElement.querySelector(
      "[data-slot=version-switcher]",
    ) as HTMLElement
    await expect(switcher.querySelector("[data-slot=spinner]")).toBeTruthy()
    await expect(switcher).toHaveTextContent("3/3")
    const back = canvas.getByRole("button", { name: "Versão anterior" })
    await expect(back).toHaveAttribute("aria-disabled", "true")
    await expect(
      canvas.getByRole("button", { name: "Próxima versão" }),
    ).toHaveAttribute("aria-disabled", "true")
    await userEvent.tab()
    await expect(back).toHaveFocus()
    await userEvent.keyboard("{Alt>}{ArrowLeft}{/Alt}")
    await expect(within(switcher).getByText("Versão 3 de 3")).toBeTruthy()
    const again = canvas.getByRole("button", { name: "Tentar de novo" })
    await expect(again).toHaveAttribute("aria-disabled", "true")
    await expect(again).toHaveAccessibleDescription("Gerando outra versão")
    await userEvent.click(again)
    await expect(retry).not.toHaveBeenCalled()
    await userEvent.unhover(again)
    again.blur()
  },
}

/* As setas e Alt + ← → trocam a versão; nas pontas, a seta para. */
export const ManyVersions: Story = {
  name: "Várias versões ‹ 2/3 ›",
  render: () => <Versions />,
  play: async ({ canvas, canvasElement }) => {
    const switcher = canvasElement.querySelector(
      "[data-slot=version-switcher]",
    ) as HTMLElement
    await expect(switcher).toHaveTextContent("2/3")
    await expect(canvas.getByText(VERSIONS[1][1])).toBeVisible()
    const next = canvas.getByRole("button", { name: "Próxima versão" })
    await userEvent.click(next)
    await expect(canvas.getByText(VERSIONS[2][1])).toBeVisible()
    await expect(within(switcher).getByText("Versão 3 de 3")).toBeTruthy()
    await expect(
      announcer(canvasElement, "version-announcer"),
    ).toHaveTextContent("Mostrando a versão 3 de 3")
    await expect(next).toHaveAttribute("aria-disabled", "true")
    await expect(next).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(switcher).toHaveTextContent("3/3")
    await userEvent.keyboard("{Alt>}{ArrowLeft}{/Alt}")
    await expect(canvas.getByText(VERSIONS[1][1])).toBeVisible()
    await expect(switcher).toHaveTextContent("2/3")
    await expect(next).not.toHaveAttribute("aria-disabled")
    next.blur()
  },
}

/* A seta ao lado abre os ajustes; escolher um pede a versão ajustada e avisa o leitor de tela. */
export const AdjustMenuOpen: Story = {
  name: "Menu de ajustes aberto",
  render: () => (
    <div className="pb-48">
      <Reply />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    retryWith.mockClear()
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    const chevron = canvas.getByRole("button", {
      name: "Tentar de novo com ajuste",
    })
    await expect(chevron).toHaveFocus()
    const tip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tip).toHaveTextContent(/^Ajustes$/))
    await expect(chevron).toHaveAccessibleName("Tentar de novo com ajuste")
    await userEvent.keyboard("{Enter}")
    const menu = await screen.findByRole("menu")
    const items = within(menu).getAllByRole("menuitem")
    await expect(items.map((item) => item.textContent)).toEqual([
      "Mais curto",
      "Mais longo",
      "Mais formal",
      "Mais descontraído",
      "Outra abordagem",
    ])
    await waitFor(() => expect(items[0]).toHaveAttribute("data-highlighted"))
    await userEvent.keyboard("{Enter}")
    await expect(retryWith).toHaveBeenCalledWith("shorter")
    await expect(announcer(canvasElement, "retry-announcer")).toHaveTextContent(
      "Gerando uma versão mais curta",
    )
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await expect(chevron).toHaveFocus()
    await expect(chevron).toHaveAttribute("aria-expanded", "false")
    await userEvent.keyboard("{Enter}")
    const reopened = await screen.findByRole("menu")
    await waitFor(() => expect(reopened).toBeVisible())
    await expect(chevron).toHaveAttribute("aria-expanded", "true")
  },
}

/* Com o agente ocupado, os dois botões ficam no Tab, mas não agem: a dica diz por quê. */
export const DisabledDuringWork: Story = {
  name: "Desabilitado durante outro trabalho",
  render: () => <Reply retryDisabledReason="Espere o agente terminar" />,
  play: async ({ canvas }) => {
    retry.mockClear()
    await userEvent.tab()
    await userEvent.tab()
    const again = canvas.getByRole("button", { name: "Tentar de novo" })
    await expect(again).toHaveFocus()
    await expect(again).toHaveAttribute("aria-disabled", "true")
    await expect(again).toHaveAccessibleDescription("Espere o agente terminar")
    await userEvent.keyboard("{Enter}")
    await expect(retry).not.toHaveBeenCalled()
    const chevron = canvas.getByRole("button", {
      name: "Tentar de novo com ajuste",
    })
    await expect(chevron).toHaveAttribute("aria-disabled", "true")
    const tip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tip).toBeVisible())
    await expect(tip).toHaveTextContent("Espere o agente terminar")
  },
}

/* Só com os ajustes, o "Tentar de novo" fica desligado: sem `onRetry`, ele não teria o que fazer. */
export const OnlyAdjustments: Story = {
  name: "Só com ajustes (sem onRetry)",
  render: () => <Reply onRetry={undefined} />,
  play: async ({ canvas }) => {
    const again = canvas.getByRole("button", { name: "Tentar de novo" })
    await expect(again).toBeDisabled()
    const chevron = canvas.getByRole("button", {
      name: "Tentar de novo com ajuste",
    })
    await expect(chevron).toBeEnabled()
    await expect(chevron).not.toHaveAttribute("aria-disabled")
  },
}

/* Depois que a resposta publicou, tentar de novo não volta atrás: o clique não age. */
export const BlockedPublished: Story = {
  name: "Bloqueado (a resposta já publicou)",
  render: () => (
    <Reply retryDisabledReason="Esta resposta já publicou um post" />
  ),
  play: async ({ canvas }) => {
    retry.mockClear()
    const again = canvas.getByRole("button", { name: "Tentar de novo" })
    await userEvent.click(again)
    await expect(retry).not.toHaveBeenCalled()
    const chevron = canvas.getByRole("button", {
      name: "Tentar de novo com ajuste",
    })
    await userEvent.click(chevron)
    await expect(screen.queryByRole("menu")).toBeNull()
    chevron.blur()
    await userEvent.hover(again)
    const tip = document.getElementById(
      again.getAttribute("aria-describedby") ?? "",
    )
    await expect(tip).toHaveTextContent("Esta resposta já publicou um post")
    await waitFor(() => expect(tip).toBeVisible())
  },
}

/* O campo "Conte mais" da avaliação é de outro componente: aqui, só um Textarea dentro da mensagem. */
function VersionsWithField() {
  const [value, setValue] = React.useState(1)
  const [title, caption] = VERSIONS[value]
  return (
    <AgentMessage
      agentName="Revisor de textos"
      actions={
        <AgentMessageActions
          text={caption}
          time={SENT}
          now={NOW}
          reveal="always"
          onRetry={retry}
          versions={{ value, count: VERSIONS.length, onValueChange: setValue }}
        />
      }
    >
      <p>{title}</p>
      <p>{caption}</p>
      <div data-slot="feedback-placeholder">
        <Textarea aria-label="Conte mais" defaultValue="Ficou longa demais" />
      </div>
    </AgentMessage>
  )
}

/* Num campo da mensagem, Alt + ← é andar por palavra: a versão não troca e o cursor anda. */
export const AltInField: Story = {
  name: "Alt + seta dentro de um campo",
  render: () => <VersionsWithField />,
  play: async ({ canvas, canvasElement }) => {
    const switcher = canvasElement.querySelector(
      "[data-slot=version-switcher]",
    ) as HTMLElement
    const field = canvas.getByRole("textbox", {
      name: "Conte mais",
    }) as HTMLTextAreaElement
    await userEvent.click(field)
    field.setSelectionRange(field.value.length, field.value.length)
    await userEvent.keyboard("{Alt>}{ArrowLeft}{/Alt}")
    await expect(switcher).toHaveTextContent("2/3")
    await expect(field.selectionStart).toBeLessThan(field.value.length)
    canvas.getByRole("button", { name: "Copiar" }).focus()
    await userEvent.keyboard("{Alt>}{ArrowLeft}{/Alt}")
    await expect(switcher).toHaveTextContent("1/3")
    await expect(canvas.getByText(VERSIONS[0][1])).toBeVisible()
    canvas.getByRole("button", { name: "Copiar" }).blur()
  },
}

const switcherRef = React.createRef<HTMLSpanElement>()

function FirstVersion() {
  const [value, setValue] = React.useState(0)
  return (
    <AgentMessage
      agentName="Revisor de textos"
      actions={
        <VersionSwitcher
          ref={switcherRef}
          value={value}
          count={VERSIONS.length}
          onValueChange={setValue}
        />
      }
    >
      <p>{VERSIONS[value][1]}</p>
    </AgentMessage>
  )
}

/* Na ponta, Alt + seta não troca nada e a tecla fica com a mensagem: no Windows, Alt + ← é Voltar. O ref do app chega ao seletor. */
export const AltAtEnds: Story = {
  name: "Alt + seta na primeira versão",
  render: () => <FirstVersion />,
  play: async ({ canvasElement }) => {
    const switcher = canvasElement.querySelector(
      "[data-slot=version-switcher]",
    ) as HTMLElement
    await expect(switcherRef.current).toBe(switcher)
    const prevented: boolean[] = []
    const record = (event: KeyboardEvent) => {
      if (event.key.startsWith("Arrow")) prevented.push(event.defaultPrevented)
    }
    window.addEventListener("keydown", record)
    const next = within(switcher).getByRole("button", {
      name: "Próxima versão",
    })
    next.focus()
    await userEvent.keyboard("{Alt>}{ArrowLeft}{/Alt}")
    await expect(switcher).toHaveTextContent("1/3")
    await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}")
    await expect(switcher).toHaveTextContent("2/3")
    window.removeEventListener("keydown", record)
    await expect(prevented).toEqual([true, true])
    next.blur()
  },
}
