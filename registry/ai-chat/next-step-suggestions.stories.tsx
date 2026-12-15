import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, spyOn, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import { AgentMessage, AgentMessageActions } from "./agent-message"
import { NextStepSuggestions } from "./next-step-suggestions"
import { FeedbackThumbs, ResponseFeedback } from "./response-feedback"

const DONE =
  "Pronto: as 3 legendas estão no rascunho do carrossel, e a capa já está no tamanho do feed."

const SUGGESTIONS = [
  "Gerar 3 variações da imagem",
  "Agendar para sexta às 18h",
  "Ver o resultado por público",
]

/* A resposta de verdade com a barra; enquanto escreve, a faixa da barra fica reservada. */
function Reply({
  text = DONE,
  bar = true,
  children,
}: {
  text?: string
  bar?: boolean
  children?: React.ReactNode
}) {
  return (
    <div className="w-[min(792px,calc(100vw-2rem))] p-4">
      <ResponseFeedback>
        <AgentMessage
          agentName="Community manager"
          streaming={!bar}
          actions={
            <AgentMessageActions
              text={text}
              reveal="always"
              time="2026-12-10T14:32:00-03:00"
              now="2026-12-10T14:40:00-03:00"
              onRetry={() => {}}
              onRetryWith={() => {}}
              feedback={<FeedbackThumbs />}
              plainText={text}
            />
          }
        >
          <p>{text}</p>
        </AgentMessage>
      </ResponseFeedback>
      {children}
    </div>
  )
}

const meta = {
  title: "AI Chat/Mensagens/Sugestões de próximo passo",
  component: NextStepSuggestions,
  tags: ["autodocs"],
  args: {
    suggestions: SUGGESTIONS,
    onSelect: fn(),
    onOpenChange: fn(),
  },
  render: (args) => (
    <Reply>
      <NextStepSuggestions {...args} />
    </Reply>
  ),
} satisfies Meta<typeof NextStepSuggestions>

export default meta
type Story = StoryObj<typeof meta>

const group = () => document.querySelector("[data-slot=next-step-suggestions]")
const announcer = () =>
  document.querySelector("[data-slot=next-step-announcer]") as HTMLElement

/* A captura sai depois da entrada: a subida de cada chip termina. */
const entered = async () => {
  await waitFor(() => expect(group()).not.toBeNull())
  await Promise.all(
    group()
      ?.getAnimations({ subtree: true })
      .map((tween) => tween.finished) ?? [],
  )
}

/* Enquanto o turno escreve, nada aparece, nem o anúncio. */
export const WhileStreaming: Story = {
  name: "Escondidas enquanto o agente escreve",
  args: { streaming: true },
  render: (args) => (
    <Reply
      bar={false}
      text="Pronto: as 3 legendas estão no rascunho do carrossel, e a capa já"
    >
      <NextStepSuggestions {...args} />
    </Reply>
  ),
  play: async ({ canvasElement }) => {
    await expect(group()).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=next-step-announcer]"),
    ).toBeEmptyDOMElement()
  },
}

/* O turno termina, a linha sobe com 4px e o leitor de tela ouve quantas são. Até três. */
export const Visible: Story = {
  name: "Visíveis no fim do turno",
  args: { suggestions: [...SUGGESTIONS, "Duplicar para o TikTok"] },
  render: function Render(args) {
    const [streaming, setStreaming] = React.useState(true)
    React.useEffect(() => {
      const timer = window.setTimeout(() => setStreaming(false), 60)
      return () => window.clearTimeout(timer)
    }, [])
    return (
      <Reply>
        <NextStepSuggestions {...args} streaming={streaming} />
      </Reply>
    )
  },
  play: async ({ args, canvas, canvasElement }) => {
    await expect(group()).toBeNull()
    const row = await canvas.findByRole("group", {
      name: "Sugestões de próximo passo",
    })
    await expect(
      getComputedStyle(row.querySelector("button") as Element).animationName,
    ).toBe("rise")
    await entered()
    await waitFor(() =>
      expect(
        canvasElement.querySelector("[data-slot=next-step-announcer]"),
      ).toHaveTextContent("3 sugestões de próximo passo"),
    )
    const chips = canvas.getAllByRole("button", {
      name: /^(Gerar|Agendar|Ver)/,
    })
    await expect(chips).toHaveLength(3)
    await expect(canvas.queryByText("Duplicar para o TikTok")).toBeNull()
    await expect(
      chips[0].getAnimations().every((tween) => tween.playState === "finished"),
    ).toBe(true)
    await expect(chips[0].getBoundingClientRect().height).toBe(28)

    await userEvent.click(chips[0])
    await expect(args.onSelect).toHaveBeenLastCalledWith(SUGGESTIONS[0], {
      edit: false,
    })
    const user = userEvent.setup()
    await user.keyboard("{Shift>}")
    await user.click(chips[1])
    await user.keyboard("{/Shift}")
    await expect(args.onSelect).toHaveBeenLastCalledWith(SUGGESTIONS[1], {
      edit: true,
    })
    await expect(row).toBeVisible()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* O Tab chega às sugestões depois da barra de ações. O hover do primeiro chip é forçado pela
   story: o `userEvent` não liga o `:hover` do CSS. */
export const HoverAndFocus: Story = {
  name: "Hover e foco",
  args: { className: "[&>button:first-of-type]:bg-accent" },
  play: async ({ canvas }) => {
    await entered()
    const [first, second] = [0, 1].map((index) =>
      canvas.getByRole("button", { name: SUGGESTIONS[index] }),
    )
    const accent = getComputedStyle(first).backgroundColor
    await expect(accent).not.toBe(
      getComputedStyle(canvas.getByRole("button", { name: SUGGESTIONS[2] }))
        .backgroundColor,
    )
    canvas.getByRole("button", { name: "Mais ações" }).focus()
    await userEvent.tab()
    await expect(first).toHaveFocus()
    await userEvent.tab()
    await expect(second).toHaveFocus()
    await expect(getComputedStyle(second).boxShadow).toMatch(/rgb/)
    await expect(getComputedStyle(first).boxShadow).not.toMatch(/rgb/)
  },
}

/* Enquanto envia, o spinner troca o ícone do chip e os outros esperam. */
export const Sending: Story = {
  name: "Enviando (spinner no chip)",
  args: { onSelect: fn(() => new Promise<void>(() => undefined)) },
  play: async ({ args, canvas }) => {
    await entered()
    const target = canvas.getByRole("button", { name: SUGGESTIONS[1] })
    await userEvent.click(target)
    await expect(args.onSelect).toHaveBeenCalledOnce()
    await expect(target).toHaveAttribute("data-busy")
    await expect(target).toHaveAttribute("aria-busy", "true")
    await expect(target).toHaveAttribute("aria-disabled", "true")
    await expect(target).toHaveFocus()
    await expect(target.querySelector("[data-slot=spinner]")).not.toBeNull()
    await waitFor(() =>
      expect(announcer()).toHaveTextContent(`Enviando: ${SUGGESTIONS[1]}`),
    )
    await userEvent.click(target)
    await expect(args.onSelect).toHaveBeenCalledOnce()
    const other = canvas.getByRole("button", { name: SUGGESTIONS[0] })
    await expect(other).toHaveAttribute("aria-disabled", "true")
    await expect(getComputedStyle(other).pointerEvents).toBe("none")
    other.click()
    await expect(args.onSelect).toHaveBeenCalledOnce()
    await expect(
      canvas.getByRole("group", { name: "Sugestões de próximo passo" }),
    ).not.toHaveAttribute("aria-busy")
    target.blur()
  },
}

/* O envio falha: o chip volta ao normal, o leitor de tela ouve que não foi e o console fica sem o aviso do ui-sdk. */
export const SendFailed: Story = {
  name: "Envio que falha",
  args: { onSelect: fn(() => Promise.reject(new Error("Sem conexão"))) },
  play: async ({ canvas }) => {
    await entered()
    const warn = spyOn(console, "warn")
    const target = canvas.getByRole("button", { name: SUGGESTIONS[1] })
    await userEvent.click(target)
    await waitFor(() =>
      expect(announcer()).toHaveTextContent(
        `Não deu para enviar: ${SUGGESTIONS[1]}`,
      ),
    )
    await waitFor(() => expect(target).not.toHaveAttribute("aria-busy"))
    await expect(target).not.toHaveAttribute("data-busy")
    await expect(
      canvas.getByRole("button", { name: SUGGESTIONS[0] }),
    ).not.toHaveAttribute("aria-disabled")
    const failures = warn.mock.calls.filter(([message]) =>
      String(message).includes("an action failed"),
    )
    warn.mockRestore()
    await expect(failures).toHaveLength(0)
    target.blur()
  },
}

/* O X tira a linha da conversa; o foco volta ao controle anterior, a barra de ações. */
export const Dismissed: Story = {
  name: "Dispensadas",
  play: async ({ args, canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Dispensar sugestões" }),
    )
    await waitFor(() => expect(group()).toBeNull())
    await expect(args.onOpenChange).toHaveBeenCalledWith(false)
    const more = canvas.getByRole("button", { name: "Mais ações" })
    await expect(more).toHaveFocus()
    await waitFor(() =>
      expect(announcer()).toHaveTextContent("Sugestões dispensadas"),
    )
    more.blur()
  },
}

const rowRef = React.createRef<HTMLFieldSetElement>()

/* Com o ref do app na linha, o X ainda devolve o foco ao controle anterior. */
export const DismissedWithRef: Story = {
  name: "Dispensadas, com o ref do app",
  render: (args) => (
    <Reply>
      <NextStepSuggestions ref={rowRef} {...args} />
    </Reply>
  ),
  play: async (context) => {
    await expect(rowRef.current).toBe(group())
    await Dismissed.play?.(context)
    await expect(rowRef.current).toBeNull()
  },
}

/* Num navegador sem `checkVisibility`, como o Safari antes do 17.4, o X ainda devolve o foco ao controle anterior. */
export const DismissedWithoutCheckVisibility: Story = {
  name: "Dispensadas, sem checkVisibility no navegador",
  play: async (context) => {
    const original = Element.prototype.checkVisibility
    Reflect.deleteProperty(Element.prototype, "checkVisibility")
    try {
      await Dismissed.play?.(context)
    } finally {
      Element.prototype.checkVisibility = original
    }
  },
}

/* Esc num chip dispensa a linha inteira, e o foco vai para onde o app pediu. */
export const DismissedWithEscape: Story = {
  name: "Dispensadas com Esc",
  render: function Render(args) {
    const composer = React.useRef<HTMLTextAreaElement>(null)
    return (
      <Reply>
        <NextStepSuggestions {...args} finalFocus={composer} />
        <textarea
          ref={composer}
          aria-label="Mensagem"
          rows={1}
          className="mt-4 w-full rounded-lg border border-input px-2.5 py-1.5 text-sm"
        />
      </Reply>
    )
  },
  play: async ({ args, canvas }) => {
    canvas.getByRole("button", { name: SUGGESTIONS[2] }).focus()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(group()).toBeNull())
    await expect(args.onOpenChange).toHaveBeenCalledWith(false)
    const composer = canvas.getByRole("textbox", { name: "Mensagem" })
    await expect(composer).toHaveFocus()
    await waitFor(() =>
      expect(announcer()).toHaveTextContent("Sugestões dispensadas"),
    )
    composer.blur()
  },
}

/* O app guarda o `open`: dispensar avisa por `onOpenChange`, e reabrir anuncia de novo. */
export const Controlled: Story = {
  name: "Controladas pelo app",
  render: function Render(args) {
    const [open, setOpen] = React.useState(true)
    return (
      <Reply>
        <NextStepSuggestions
          {...args}
          open={open}
          onOpenChange={(next) => {
            args.onOpenChange?.(next)
            setOpen(next)
          }}
        />
        {!open && (
          <Button
            variant="ghost"
            size="sm"
            className="mt-2 ml-1"
            onClick={() => setOpen(true)}
          >
            Mostrar as sugestões
          </Button>
        )}
      </Reply>
    )
  },
  play: async ({ args, canvas }) => {
    await waitFor(() =>
      expect(announcer()).toHaveTextContent("3 sugestões de próximo passo"),
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Dispensar sugestões" }),
    )
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
    await waitFor(() => expect(group()).toBeNull())
    await userEvent.click(
      canvas.getByRole("button", { name: "Mostrar as sugestões" }),
    )
    await expect(
      await canvas.findByRole("group", { name: "Sugestões de próximo passo" }),
    ).toBeVisible()
    await waitFor(() =>
      expect(announcer()).toHaveTextContent("3 sugestões de próximo passo"),
    )
    await entered()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* O app fecha a linha quando a pessoa começa a digitar ou quando um novo turno começa. */
export const HiddenWhileTyping: Story = {
  name: "Somem quando a pessoa digita",
  render: function Render(args) {
    const [draft, setDraft] = React.useState("")
    return (
      <Reply>
        <NextStepSuggestions {...args} open={draft === ""} />
        <textarea
          aria-label="Mensagem"
          rows={1}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="mt-4 w-full rounded-lg border border-input px-2.5 py-1.5 text-sm"
        />
      </Reply>
    )
  },
  play: async ({ canvas }) => {
    await entered()
    const composer = canvas.getByRole("textbox", { name: "Mensagem" })
    await userEvent.type(composer, "Agenda")
    await waitFor(() => expect(group()).toBeNull())
    await expect(composer).toHaveFocus()
    await userEvent.clear(composer)
    await waitFor(() => expect(group()).not.toBeNull())
    composer.blur()
  },
}
