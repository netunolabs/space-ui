import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"

import { AgentMessage, AgentMessageActions } from "./agent-message"
import {
  FeedbackPanel,
  type FeedbackRating,
  FeedbackThumbs,
  ResponseFeedback,
  type ResponseFeedbackProps,
} from "./response-feedback"

const CAPTION =
  "Kit Natal Lumi: presente que cuida de quem você ama, com frete grátis e entrega em até 2 dias úteis. #presentedenatal"

const meta = {
  title: "AI Chat/Mensagens/Avaliação da resposta",
  component: ResponseFeedback,
  tags: ["autodocs"],
  args: {
    children: null,
    brandGuideHref: "#guia-da-marca",
    onValueChange: fn(),
    onSubmit: fn(),
    onUndo: fn(),
  },
  render: (args) => <Answer {...args} />,
} satisfies Meta<typeof ResponseFeedback>

export default meta
type Story = StoryObj<typeof meta>

/* A mensagem de verdade: os polegares vão na barra e o painel abre embaixo dela. */
function Answer(args: ResponseFeedbackProps) {
  return (
    <div className="w-[min(792px,calc(100vw-2rem))] p-4">
      <ResponseFeedback {...args}>
        <AgentMessage
          agentName="Revisor de textos"
          actions={
            <AgentMessageActions
              text={CAPTION}
              reveal="always"
              time="2026-12-10T14:32:00-03:00"
              now="2026-12-10T14:40:00-03:00"
              onRetry={() => {}}
              onRetryWith={() => {}}
              feedback={<FeedbackThumbs />}
              link="https://example.com/c/kit-natal#m-42"
              onQuote={() => {}}
              plainText={CAPTION}
            />
          }
        >
          <p>{CAPTION}</p>
        </AgentMessage>
        <FeedbackPanel className="mx-2" />
      </ResponseFeedback>
    </div>
  )
}

const announcer = () =>
  document.querySelector("[data-slot=feedback-announcer]") as HTMLElement

const announced = (text: string) =>
  waitFor(() => expect(announcer()).toHaveTextContent(text))

const blurActive = () => (document.activeElement as HTMLElement | null)?.blur()

export const Neutral: Story = {
  name: "Neutro",
  play: async ({ canvas }) => {
    for (const name of ["Gostei", "Não gostei"]) {
      const button = canvas.getByRole("button", { name })
      await expect(button).toHaveAttribute("aria-pressed", "false")
      await expect(button.getBoundingClientRect().height).toBe(24)
    }
    await expect(
      canvas.getByRole("button", { name: "Não gostei" }),
    ).toHaveAttribute("data-feedback", "down")
    await expect(canvas.queryByRole("region")).toBeNull()
  },
}

/* Clicar de novo desfaz; o leitor de tela ouve cada troca. */
export const Liked: Story = {
  name: "Gostei marcado",
  play: async ({ args, canvas }) => {
    const up = canvas.getByRole("button", { name: "Gostei" })
    await userEvent.click(up)
    await expect(up).toHaveAttribute("aria-pressed", "true")
    await announced("Marcada como útil")
    await userEvent.click(up)
    await expect(up).toHaveAttribute("aria-pressed", "false")
    await announced("Avaliação removida")
    await userEvent.click(up)
    await expect(args.onValueChange).toHaveBeenNthCalledWith(1, "up")
    await expect(args.onValueChange).toHaveBeenNthCalledWith(2, null)
    await expect(up.querySelector("svg")).toHaveClass(
      "tabler-icon-thumb-up-filled",
    )
    await expect(canvas.queryByRole("region")).toBeNull()
    up.blur()
  },
}

/* O painel abre embaixo da mensagem com o foco no primeiro motivo. O motivo de marca traz o link. */
export const DislikedWithReasons: Story = {
  name: "Não gostei com motivos abertos",
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Não gostei" }))
    const panel = await canvas.findByRole("region", {
      name: "Por que esta resposta não ajudou?",
    })
    const brand = canvas.getByRole("button", {
      name: "Tom errado para a marca",
    })
    await waitFor(() => expect(brand).toHaveFocus())
    await announced("Marcada como não útil")
    await expect(args.onValueChange).toHaveBeenLastCalledWith("down")
    await expect(canvas.queryByRole("link")).toBeNull()
    await userEvent.click(brand)
    await userEvent.click(canvas.getByRole("button", { name: "Muito longo" }))
    await expect(brand).toHaveAttribute("aria-pressed", "true")
    await expect(
      canvas.getByRole("button", { name: "Informação errada" }),
    ).toHaveAttribute("aria-pressed", "false")
    await expect(
      canvas.getByRole("link", { name: "Atualizar o guia da marca" }),
    ).toHaveAttribute("href", "#guia-da-marca")
    await expect(
      canvas.getByRole("textbox", { name: "Conte mais, se quiser" }),
    ).toHaveAttribute("rows", "2")
    await expect(panel).toBeVisible()
    const check = brand.querySelector("svg") as SVGElement
    await expect(check.getBoundingClientRect().width).toBe(14)
    const send = canvas.getByRole("button", { name: "Enviar" })
    await expect(send.getBoundingClientRect().height).toBe(28)
    await expect(getComputedStyle(send).boxShadow).toContain("0px 0px 0px 1px")
    blurActive()
  },
}

/* Cmd ou Ctrl+Enter envia; o painel vira a linha "Feedback enviado · Desfazer". */
export const Sent: Story = {
  name: "Enviado ('Feedback enviado · Desfazer')",
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Não gostei" }))
    await userEvent.click(
      await canvas.findByRole("button", { name: "Tom errado para a marca" }),
    )
    await userEvent.click(canvas.getByRole("button", { name: "Muito longo" }))
    await userEvent.type(
      canvas.getByRole("textbox", { name: "Conte mais, se quiser" }),
      "Ficou formal demais para a Lumi. ",
    )
    await userEvent.keyboard("{Control>}{Enter}{/Control}")
    await expect(args.onSubmit).toHaveBeenCalledWith({
      reasons: ["brand-tone", "too-long"],
      comment: "Ficou formal demais para a Lumi.",
    })
    await waitFor(() =>
      expect(
        document.querySelector("[data-slot=feedback-sent]"),
      ).toHaveTextContent("Feedback enviado · Desfazer"),
    )
    await expect(canvas.queryByRole("region")).toBeNull()
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Desfazer" })).toHaveFocus(),
    )
    await announced("Feedback enviado")
    await expect(
      canvas.getByRole("button", { name: "Não gostei" }),
    ).toHaveAttribute("aria-pressed", "true")
    blurActive()
  },
}

/* Se o envio falha, o painel fica aberto com o aviso e o "Tentar de novo". A segunda falha
   entra num nó novo da região, para o leitor de tela ouvir de novo. */
export const SendFailed: Story = {
  name: "Falhou ao enviar",
  args: {
    onSubmit: fn(() => Promise.reject(new Error("sem conexão"))),
  },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Não gostei" }))
    await userEvent.click(
      await canvas.findByRole("button", { name: "Tom errado para a marca" }),
    )
    await userEvent.click(canvas.getByRole("button", { name: "Muito longo" }))
    await userEvent.click(canvas.getByRole("button", { name: "Enviar" }))
    await expect(await canvas.findByText("Não deu para enviar ·")).toBeVisible()
    await announced("Não deu para enviar o feedback")
    const before = announcer().firstElementChild
    const panel = canvas.getByRole("region", {
      name: "Por que esta resposta não ajudou?",
    })
    await userEvent.click(
      within(panel).getByRole("button", { name: "Tentar de novo" }),
    )
    await waitFor(() => expect(args.onSubmit).toHaveBeenCalledTimes(2))
    await waitFor(() => {
      expect(announcer().firstElementChild).not.toBe(before)
      expect(announcer()).toHaveTextContent("Não deu para enviar o feedback")
    })
    await expect(before?.isConnected).toBe(false)
    await waitFor(() => expect(panel).toHaveAttribute("data-phase", "failed"))
    await waitFor(() =>
      expect(
        within(panel).getByRole("button", { name: "Tentar de novo" }),
      ).toHaveFocus(),
    )
    await expect(
      within(panel).getByRole("button", { name: "Muito longo" }),
    ).toHaveAttribute("aria-pressed", "true")
    blurActive()
  },
}

/* O onSubmit que lança erro antes de devolver a Promise também cai no aviso de falha. */
export const SendThrows: Story = {
  name: "Falhou ao enviar, com erro na hora",
  args: {
    onSubmit: fn(() => {
      throw new Error("sem conexão")
    }),
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Não gostei" }))
    await userEvent.click(
      await canvas.findByRole("button", { name: "Tom errado para a marca" }),
    )
    await userEvent.click(canvas.getByRole("button", { name: "Enviar" }))
    await expect(await canvas.findByText("Não deu para enviar ·")).toBeVisible()
    const panel = canvas.getByRole("region", {
      name: "Por que esta resposta não ajudou?",
    })
    await waitFor(() => expect(panel).toHaveAttribute("data-phase", "failed"))
    blurActive()
  },
}

/* Enquanto o app envia, o Enviar mostra o spinner e não aceita outro envio: nem pelo clique,
   nem por um segundo Cmd ou Ctrl+Enter. */
export const Sending: Story = {
  name: "Enviando",
  args: { onSubmit: fn(() => new Promise<void>(() => undefined)) },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Não gostei" }))
    await userEvent.click(
      await canvas.findByRole("button", { name: "Tom errado para a marca" }),
    )
    await userEvent.keyboard("{Control>}{Enter}{/Control}")
    await userEvent.keyboard("{Control>}{Enter}{/Control}")
    const send = canvas.getByRole("button", { name: "Enviar" })
    send.click()
    await expect(args.onSubmit).toHaveBeenCalledOnce()
    await expect(send).toHaveAttribute("aria-disabled", "true")
    await expect(send).toHaveAttribute("aria-busy", "true")
    await expect(send.querySelector("[data-slot=spinner]")).not.toBeNull()
    await expect(
      canvas.getByRole("region", { name: "Por que esta resposta não ajudou?" }),
    ).toHaveAttribute("data-phase", "sending")
    await announced("Enviando o feedback")
    blurActive()
  },
}

/* Um envio lento termina com a pessoa em outro lugar: o foco fica onde ela está e não pula para o "Desfazer". */
export const SlowSendKeepsFocus: Story = {
  name: "Envio lento não tira o foco",
  args: {
    onSubmit: fn(
      () => new Promise<void>((resolve) => window.setTimeout(resolve, 300)),
    ),
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Não gostei" }))
    await userEvent.click(
      await canvas.findByRole("button", { name: "Muito longo" }),
    )
    await userEvent.click(canvas.getByRole("button", { name: "Enviar" }))
    const copy = canvas.getByRole("button", { name: "Copiar" })
    copy.focus()
    await canvas.findByRole("button", { name: "Desfazer" })
    await announced("Feedback enviado")
    await expect(copy).toHaveFocus()
    blurActive()
  },
}

/* O app manda no `value`: limpar a avaliação de fora fecha o painel junto. */
export const Controlled: Story = {
  name: "Avaliação controlada pelo app",
  render: function Render(args) {
    const [value, setValue] = React.useState<FeedbackRating | null>(null)
    return (
      <>
        <Answer
          {...args}
          value={value}
          onValueChange={(next) => {
            args.onValueChange?.(next)
            setValue(next)
          }}
        />
        <Button
          variant="ghost"
          size="sm"
          className="ml-5"
          onClick={() => setValue(null)}
        >
          Limpar no outro aparelho
        </Button>
      </>
    )
  },
  play: async ({ canvas }) => {
    const down = canvas.getByRole("button", { name: "Não gostei" })
    await userEvent.click(down)
    await expect(
      await canvas.findByRole("region", {
        name: "Por que esta resposta não ajudou?",
      }),
    ).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Limpar no outro aparelho" }),
    )
    await expect(canvas.queryByRole("region")).toBeNull()
    await expect(down).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(down)
    const panel = await canvas.findByRole("region", {
      name: "Por que esta resposta não ajudou?",
    })
    await expect(
      within(panel).getByRole("button", { name: "Muito longo" }),
    ).toHaveAttribute("aria-pressed", "false")
    blurActive()
  },
}

/* Esc fecha o painel, mantém o "Não gostei" e devolve o foco ao polegar. */
export const CloseWithEscape: Story = {
  name: "Fechar com Esc",
  play: async ({ args, canvas }) => {
    const down = canvas.getByRole("button", { name: "Não gostei" })
    await userEvent.click(down)
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Tom errado para a marca" }),
      ).toHaveFocus(),
    )
    await userEvent.keyboard("{Escape}")
    await expect(canvas.queryByRole("region")).toBeNull()
    await expect(down).toHaveAttribute("aria-pressed", "true")
    await waitFor(() => expect(down).toHaveFocus())
    await expect(args.onSubmit).not.toHaveBeenCalled()
    down.blur()
  },
}

/* O "Cancelar" do painel faz o mesmo que o Esc: fecha, mantém o "Não gostei" e devolve o foco ao polegar. */
export const CloseWithCancel: Story = {
  name: "Fechar com Cancelar",
  play: async ({ args, canvas }) => {
    const down = canvas.getByRole("button", { name: "Não gostei" })
    await userEvent.click(down)
    const cancel = await canvas.findByRole("button", { name: "Cancelar" })
    await expect(cancel.getBoundingClientRect().height).toBe(28)
    await userEvent.click(cancel)
    await expect(canvas.queryByRole("region")).toBeNull()
    await expect(down).toHaveAttribute("aria-pressed", "true")
    await waitFor(() => expect(down).toHaveFocus())
    await expect(args.onSubmit).not.toHaveBeenCalled()
    down.blur()
  },
}

/* Desfazer tira a avaliação inteira e avisa o app. */
export const Undo: Story = {
  name: "Desfazer o envio",
  play: async ({ args, canvas }) => {
    const down = canvas.getByRole("button", { name: "Não gostei" })
    await userEvent.click(down)
    await userEvent.click(await canvas.findByRole("button", { name: "Outro" }))
    await userEvent.click(canvas.getByRole("button", { name: "Enviar" }))
    await userEvent.click(
      await canvas.findByRole("button", { name: "Desfazer" }),
    )
    await expect(args.onUndo).toHaveBeenCalledOnce()
    await expect(args.onValueChange).toHaveBeenLastCalledWith(null)
    await expect(down).toHaveAttribute("aria-pressed", "false")
    await expect(document.querySelector("[data-slot=feedback-sent]")).toBeNull()
    await waitFor(() => expect(down).toHaveFocus())
    await announced("Feedback desfeito")
    down.blur()
  },
}
