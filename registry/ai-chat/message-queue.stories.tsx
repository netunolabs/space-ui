import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { MentionPill } from "./mention-pill"

import {
  MessageQueue,
  type MessageQueueProps,
  type QueuedMessage,
} from "./message-queue"

const photo: QueuedMessage = {
  id: "foto",
  text: "Usa a foto 2 no carrossel",
  attachments: 1,
}
const friday: QueuedMessage = {
  id: "sexta",
  text: "Depois agenda para sexta às 18h",
}
const report: QueuedMessage = {
  id: "relatorio",
  text: "Manda o relatório da semana para a Ana",
  status: "scheduled",
  scheduledAt: "2026-12-13T15:00:00-03:00",
}
const carla: QueuedMessage = {
  id: "carla",
  text: "Responde a Carla nos comentários do Reels",
  status: "failed",
}

type SceneProps = MessageQueueProps & {
  /** Como o app: enviar agora passa a mensagem para "sending". */
  sendMarksSending?: boolean
  /** Como o app que espera o servidor: a mensagem enviada só sai da fila depois de tantos ms. */
  sendDelay?: number
  /** Uma mensagem que entra na fila logo depois de montar. */
  arriving?: QueuedMessage[]
}

const leave = (id: string) => (list: QueuedMessage[]) =>
  list.filter((message) => message.id !== id)

/* A fila é controlada: a cena guarda as mensagens como o app guardaria. */
function QueueScene({
  messages,
  onReorder,
  onDelete,
  onEdit,
  onSendNow,
  sendMarksSending,
  sendDelay,
  arriving,
  ...args
}: SceneProps) {
  const [list, setList] = React.useState(messages)
  const field = React.useRef<HTMLTextAreaElement>(null)
  const byId = new Map(list.map((message) => [message.id, message]))
  React.useEffect(() => {
    const timers = (arriving ?? []).map((message, index) =>
      window.setTimeout(
        () => setList((current) => [...current, message]),
        300 + index * 1800,
      ),
    )
    return () => {
      for (const timer of timers) window.clearTimeout(timer)
    }
  }, [arriving])
  return (
    <div className="w-[min(100%,46rem)] px-4 pt-10 pb-4">
      <MessageQueue
        finalFocus={() => field.current}
        {...args}
        messages={list}
        onSendNow={(message) => {
          if (sendDelay)
            window.setTimeout(() => setList(leave(message.id)), sendDelay)
          if (sendMarksSending)
            setList((current) =>
              current.map((m) =>
                m.id === message.id ? { ...m, status: "sending" } : m,
              ),
            )
          onSendNow?.(message)
        }}
        onReorder={(ids) => {
          setList(ids.flatMap((id) => byId.get(id) ?? []))
          onReorder?.(ids)
        }}
        onDelete={(message) => {
          setList(leave(message.id))
          onDelete?.(message)
        }}
        onEdit={(message, text) => {
          setList((current) =>
            current.map((m) => (m.id === message.id ? { ...m, text } : m)),
          )
          onEdit?.(message, text)
        }}
      />
      <textarea
        ref={field}
        aria-label="Mensagem para a Mídia paga"
        placeholder="Mande mais instruções ou espere terminar"
        className="relative block h-28 w-full resize-none rounded-xl bg-background px-4 pt-3 text-sm shadow-composer ring-1 ring-border outline-none placeholder:text-faint-foreground"
      />
    </div>
  )
}

const meta = {
  title: "AI Chat/Composer/Fila de mensagens",
  component: MessageQueue,
  tags: ["autodocs"],
  args: {
    messages: [photo, friday],
    agentName: "a Mídia paga",
    defaultOpen: true,
    now: "2026-12-13T14:48:00-03:00",
    onOpenChange: fn(),
    onReorder: fn(),
    onSendNow: fn(),
    onReschedule: fn(),
    onDelete: fn(),
    onEdit: fn(),
  },
  render: (args) => <QueueScene {...args} />,
  parameters: { a11y: { test: "error" } },
} satisfies Meta<typeof MessageQueue>

export default meta
type Story = StoryObj<typeof meta>

const rows = (canvasElement: HTMLElement) =>
  within(canvasElement).queryAllByRole("listitem")

/* A captura sai sem o anel de foco, como no protótipo; o foco já foi conferido antes. */
const blur = () => (document.activeElement as HTMLElement | null)?.blur()

export const Collapsed: Story = {
  name: "Recolhida (Fila · 2)",
  args: { defaultOpen: false },
  play: async ({ canvasElement, args }) => {
    const header = within(canvasElement).getByRole("button", {
      name: "Fila 2 mensagens",
    })
    await expect(header).toHaveAttribute("aria-expanded", "false")
    await expect(rows(canvasElement)).toHaveLength(0)
    await userEvent.click(header)
    await expect(args.onOpenChange).toHaveBeenCalledWith(true)
    await waitFor(() => expect(rows(canvasElement)).toHaveLength(2))
    await userEvent.keyboard("{Enter}")
    await expect(header).toHaveAttribute("aria-expanded", "false")
    blur()
  },
}

export const Open: Story = {
  name: "Aberta",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const [first, second] = rows(canvasElement)
    await expect(first).toHaveTextContent(
      "Usa a foto 2 no carrossel11 anexoVai quando a Mídia paga terminar",
    )
    await expect(
      within(first).getByText("Usa a foto 2 no carrossel"),
    ).toHaveClass("truncate")
    await expect(second).toHaveTextContent("Vai quando a Mídia paga terminar")
    await expect(
      canvas.getByRole("button", { name: "Mover: Usa a foto 2 no carrossel" }),
    ).toHaveAccessibleDescription(/Espaço pega a mensagem/)
    await expect(canvas.getByRole("list")).toBeVisible()
  },
}

export const HoverActions: Story = {
  name: "Hover com ações",
  play: async ({ canvasElement }) => {
    const first = rows(canvasElement)[0]
    const row = within(first)
    const names = row
      .getAllByRole("button")
      .map((button) => button.getAttribute("aria-label"))
    await expect(names).toEqual([
      "Mover: Usa a foto 2 no carrossel",
      "Enviar agora: Usa a foto 2 no carrossel",
      "Editar: Usa a foto 2 no carrossel",
      "Mudar horário: Usa a foto 2 no carrossel",
      "Excluir: Usa a foto 2 no carrossel",
    ])
    await expect(
      within(rows(canvasElement)[1]).getByRole("button", {
        name: "Excluir: Depois agenda para sexta às 18h",
      }),
    ).toBeInTheDocument()
    await userEvent.hover(first)
    const send = row.getByRole("button", { name: /^Enviar agora/ })
    const bar = send.parentElement as HTMLElement
    const handle = row.getByRole("button", { name: /^Mover/ })
    await waitFor(() => expect(getComputedStyle(bar).opacity).toBe("1"))
    await waitFor(() => expect(getComputedStyle(handle).opacity).toBe("1"))
    await userEvent.hover(send)
    const tip = await within(document.body).findByRole("tooltip")
    await waitFor(() => expect(tip).toBeVisible())
    await expect(tip).toHaveTextContent(/^Enviar agora$/)
    await userEvent.unhover(send)
    await userEvent.hover(first)
    await waitFor(() =>
      expect(within(document.body).queryByRole("tooltip")).toBeNull(),
    )
    await expect(document.activeElement).toBe(document.body)
  },
}

/* Excluir ou enviar tira os botões da linha: o foco vai para a vizinha, e o leitor de tela ouve o que houve. */
export const FocusAfterLeaving: Story = {
  name: "Foco depois de excluir ou enviar",
  args: { messages: [photo, friday, report] },
  render: (args) => <QueueScene {...args} sendMarksSending />,
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement)
    const announcer = () => canvasElement.querySelector("[data-slot=announcer]")
    await step("Excluir passa o foco ao Excluir da próxima", async () => {
      canvas.getByRole("button", { name: `Excluir: ${photo.text}` }).focus()
      await userEvent.keyboard("{Enter}")
      await expect(args.onDelete).toHaveBeenCalledWith(photo)
      await waitFor(() =>
        expect(
          canvas.getByRole("button", { name: `Excluir: ${friday.text}` }),
        ).toHaveFocus(),
      )
      await expect(announcer()).toHaveTextContent("Mensagem excluída da fila")
    })
    await step(
      "Enviar agora passa o foco à próxima que ainda espera",
      async () => {
        canvas
          .getByRole("button", { name: `Enviar agora: ${friday.text}` })
          .focus()
        await userEvent.keyboard("{Enter}")
        await expect(args.onSendNow).toHaveBeenCalledWith(friday)
        await waitFor(() =>
          expect(
            canvas.getByRole("button", {
              name: `Enviar agora: ${report.text}`,
            }),
          ).toHaveFocus(),
        )
        await expect(announcer()).toHaveTextContent(`Enviando: ${friday.text}`)
      },
    )
    await step("sem outra linha, o foco vai ao cabeçalho", async () => {
      await userEvent.keyboard("{Enter}")
      await waitFor(() =>
        expect(
          canvas.getByRole("button", { name: "Fila 2 mensagens" }),
        ).toHaveFocus(),
      )
    })
    blur()
  },
}

const settle = () => new Promise((resolve) => window.setTimeout(resolve, 150))

/* A última sai e o foco volta ao campo; o envio que espera o servidor não tira o foco de quem já foi para o campo. */
export const QueueEmpties: Story = {
  name: "A fila esvazia: o foco volta ao campo",
  args: { messages: [photo, friday, report] },
  render: (args) => <QueueScene {...args} sendDelay={400} />,
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement)
    const field = canvas.getByRole("textbox", {
      name: "Mensagem para a Mídia paga",
    })
    const spoken = () =>
      canvasElement.querySelector("[data-slot=announcer]")?.lastElementChild
    await step("o envio que espera o servidor não rouba o foco", async () => {
      canvas
        .getByRole("button", { name: `Enviar agora: ${photo.text}` })
        .focus()
      await userEvent.keyboard("{Enter}")
      await expect(args.onSendNow).toHaveBeenCalledWith(photo)
      await userEvent.click(field)
      await waitFor(() => expect(rows(canvasElement)).toHaveLength(2))
      await settle()
      await expect(field).toHaveFocus()
    })
    await step("duas exclusões seguidas são lidas duas vezes", async () => {
      canvas.getByRole("button", { name: `Excluir: ${friday.text}` }).focus()
      await userEvent.keyboard("{Enter}")
      await waitFor(() =>
        expect(
          canvas.getByRole("button", { name: `Excluir: ${report.text}` }),
        ).toHaveFocus(),
      )
      const first = spoken()
      await expect(first).toHaveTextContent("Mensagem excluída da fila")
      await userEvent.keyboard("{Enter}")
      await waitFor(() => expect(spoken()).not.toBe(first))
      await expect(spoken()).toHaveTextContent("Mensagem excluída da fila")
    })
    await step("sem mensagens, o foco vai para o campo", async () => {
      await waitFor(() => expect(field).toHaveFocus())
      await expect(
        canvas.queryByRole("region", { name: "Fila de mensagens" }),
      ).toBeNull()
      await expect(args.onDelete).toHaveBeenCalledTimes(2)
    })
  },
}

const ARRIVALS = [friday, report]

/* O número pisca invertido por 1,2 s a cada chegada; a captura sai no meio do segundo pisca, como no protótipo. */
export const Arrival: Story = {
  name: "Chegou mais uma",
  args: { messages: [photo], defaultOpen: false },
  render: (args) => <QueueScene {...args} arriving={ARRIVALS} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const flash = (header: HTMLElement) => header.querySelector("[data-flash]")
    const first = await canvas.findByRole("button", {
      name: "Fila 2 mensagens",
    })
    await waitFor(() => expect(flash(first)).not.toBeNull())
    await waitFor(() => expect(flash(first)).toBeNull(), { timeout: 2000 })
    const second = await canvas.findByRole(
      "button",
      { name: "Fila 3 mensagens" },
      { timeout: 2500 },
    )
    await waitFor(() => expect(flash(second)).not.toBeNull())
  },
}

export const Dragging: Story = {
  name: "Arrastando",
  args: { messages: [photo, friday, report] },
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement)
    const handle = canvas.getByRole("button", {
      name: "Mover: Usa a foto 2 no carrossel",
    })
    await step("Espaço pega, a seta desce e Espaço solta", async () => {
      handle.focus()
      await userEvent.keyboard(" ")
      await expect(rows(canvasElement)[0]).toHaveAttribute("data-moving")
      await userEvent.keyboard("{ArrowDown}")
      await userEvent.keyboard(" ")
      await expect(args.onReorder).toHaveBeenCalledWith([
        "sexta",
        "foto",
        "relatorio",
      ])
      await expect(rows(canvasElement)[1]).toHaveTextContent(photo.text)
      await waitFor(() =>
        expect(
          canvas.getByRole("button", { name: `Mover: ${photo.text}` }),
        ).toHaveFocus(),
      )
    })
    await step("Esc cancela: a ordem volta e o foco fica", async () => {
      await userEvent.keyboard(" ")
      await userEvent.keyboard("{ArrowDown}")
      await expect(rows(canvasElement)[2]).toHaveTextContent(photo.text)
      await userEvent.keyboard("{Escape}")
      await expect(rows(canvasElement)[1]).toHaveTextContent(photo.text)
      await expect(args.onReorder).toHaveBeenCalledOnce()
      await expect(
        canvas.getByRole("button", { name: `Mover: ${photo.text}` }),
      ).toHaveFocus()
    })
    await step("o arrasto com o ponteiro também reordena", async () => {
      const grip = canvas.getByRole("button", { name: `Mover: ${report.text}` })
      const box = grip.getBoundingClientRect()
      const at = (dy: number) => ({
        pointerId: 7,
        pointerType: "mouse",
        isPrimary: true,
        button: 0,
        buttons: 1,
        clientX: box.x + 4,
        clientY: box.y + 4 + dy,
      })
      fireEvent.pointerDown(grip, at(0))
      for (const dy of [-12, -40, -80])
        fireEvent.pointerMove(grip.ownerDocument, at(dy))
      await waitFor(() =>
        expect(rows(canvasElement)[0]).toHaveTextContent(report.text),
      )
      fireEvent.pointerUp(grip.ownerDocument, { ...at(-80), buttons: 0 })
      await waitFor(() =>
        expect(args.onReorder).toHaveBeenLastCalledWith([
          "relatorio",
          "sexta",
          "foto",
        ]),
      )
    })
    await step("pega de novo para a captura", async () => {
      canvas.getByRole("button", { name: `Mover: ${photo.text}` }).focus()
      await userEvent.keyboard(" ")
      await expect(rows(canvasElement)[2]).toHaveAttribute("data-moving")
      await userEvent.keyboard("{ArrowUp}")
      await expect(rows(canvasElement)[1]).toHaveAttribute("data-moving")
    })
  },
}

export const Sending: Story = {
  name: "Enviando",
  args: { messages: [{ ...photo, status: "sending" }, friday] },
  play: async ({ canvasElement }) => {
    const row = within(rows(canvasElement)[0])
    await expect(rows(canvasElement)[0]).toHaveTextContent("Enviando…")
    await expect(row.queryAllByRole("button")).toEqual([])
    await expect(
      rows(canvasElement)[0].querySelector("[data-slot=spinner]"),
    ).not.toBeNull()
  },
}

export const Failed: Story = {
  name: "Falhou",
  args: { messages: [carla, friday] },
  play: async ({ canvasElement, args }) => {
    const row = within(rows(canvasElement)[0])
    await expect(rows(canvasElement)[0]).toHaveTextContent(
      "Não deu para enviar. Tente de novo",
    )
    await expect(
      rows(canvasElement)[0].querySelector("[data-slot=queue-row-status]"),
    ).toHaveClass("group-data-[status=failed]/row:text-status-danger-text")
    await userEvent.click(
      row.getByRole("button", { name: `Enviar agora: ${carla.text}` }),
    )
    await expect(args.onSendNow).toHaveBeenCalledWith(carla)
    await userEvent.unhover(rows(canvasElement)[0])
    await waitFor(() =>
      expect(rows(canvasElement)[0]).not.toHaveAttribute("data-hovered"),
    )
    blur()
  },
}

export const Scheduled: Story = {
  name: "Agendada",
  args: { messages: [photo, report] },
  play: async ({ canvasElement, args }) => {
    const row = within(rows(canvasElement)[1])
    await expect(rows(canvasElement)[1]).toHaveTextContent(
      "Agendada para 15:00 · em 12 min",
    )
    await userEvent.click(row.getByRole("button", { name: /^Mudar horário/ }))
    await expect(args.onReschedule).toHaveBeenCalledWith(report)
    blur()
  },
}

export const Editing: Story = {
  name: "Editando uma",
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement)
    const edit = () =>
      within(rows(canvasElement)[0]).getByRole("button", { name: /^Editar/ })
    const field = () =>
      canvas.getByRole("textbox", {
        name: "Editar mensagem da fila",
      }) as HTMLTextAreaElement
    await step("Esc cancela, não vaza para fora e devolve o foco", async () => {
      const outside = fn()
      canvasElement.ownerDocument.addEventListener("keydown", (event) => {
        if (event.key === "Escape") outside()
      })
      await userEvent.click(edit())
      await expect(field()).toHaveFocus()
      await expect(field()).toHaveValue(photo.text)
      await expect(field().selectionStart).toBe(photo.text.length)
      await expect(field().selectionEnd).toBe(photo.text.length)
      await userEvent.keyboard("{Escape}")
      await waitFor(() => expect(edit()).toHaveFocus())
      await expect(outside).not.toHaveBeenCalled()
    })
    await step("Shift+Enter quebra a linha e Enter salva", async () => {
      await userEvent.click(edit())
      await userEvent.keyboard(", e a 4 no lugar da 3")
      await userEvent.keyboard("{Shift>}{Enter}{/Shift}")
      await expect(field().value.endsWith("\n")).toBe(true)
      await userEvent.keyboard("{Backspace}{Enter}")
      await expect(args.onEdit).toHaveBeenCalledWith(
        photo,
        "Usa a foto 2 no carrossel, e a 4 no lugar da 3",
      )
      await waitFor(() => expect(edit()).toHaveFocus())
    })
    await step("Salvar também salva", async () => {
      await userEvent.click(edit())
      await userEvent.click(canvas.getByRole("button", { name: "Salvar" }))
      await expect(args.onEdit).toHaveBeenCalledTimes(2)
      await waitFor(() => expect(edit()).toHaveFocus())
    })
    await step("abre de novo para a captura", async () => {
      await userEvent.click(edit())
      await expect(field()).toHaveValue(
        "Usa a foto 2 no carrossel, e a 4 no lugar da 3",
      )
    })
  },
}

/* No toque, cada linha tem só o botão "Ações", que revela as quatro; Esc esconde e devolve o foco a ele. */
export const Touch: Story = {
  name: "No celular (ações atrás do botão)",
  args: { touch: true, messages: [photo, friday, report] },
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement)
    const more = (message: QueuedMessage) =>
      canvas.getByRole("button", { name: `Ações: ${message.text}` })
    await step("as ações ficam escondidas atrás do botão", async () => {
      await expect(
        canvas.queryByRole("button", { name: /^Enviar agora/ }),
      ).toBeNull()
      await expect(
        getComputedStyle(more(photo).parentElement as HTMLElement).opacity,
      ).toBe("1")
      await userEvent.click(more(photo))
      await expect(more(photo)).toHaveAttribute("aria-expanded", "true")
      await expect(
        within(rows(canvasElement)[0])
          .getAllByRole("button")
          .map((button) => button.getAttribute("aria-label")),
      ).toEqual([
        `Mover: ${photo.text}`,
        `Enviar agora: ${photo.text}`,
        `Editar: ${photo.text}`,
        `Mudar horário: ${photo.text}`,
        `Excluir: ${photo.text}`,
        `Ações: ${photo.text}`,
      ])
    })
    await step("Esc esconde e o foco volta ao botão", async () => {
      canvas.getByRole("button", { name: `Editar: ${photo.text}` }).focus()
      await userEvent.keyboard("{Escape}")
      await expect(more(photo)).toHaveAttribute("aria-expanded", "false")
      await expect(more(photo)).toHaveFocus()
    })
    await step("excluir leva o foco ao botão da vizinha", async () => {
      await userEvent.click(more(photo))
      await userEvent.click(
        canvas.getByRole("button", { name: `Excluir: ${photo.text}` }),
      )
      await expect(args.onDelete).toHaveBeenCalledWith(photo)
      await waitFor(() => expect(more(friday)).toHaveFocus())
    })
    await step("abre a vizinha para a captura", async () => {
      await userEvent.click(more(friday))
      await expect(
        canvas.getByRole("button", { name: `Enviar agora: ${friday.text}` }),
      ).toBeVisible()
    })
  },
}

/* Um envio que espera o servidor mais de 3 s desarma a saída: quando a linha some, o foco não pula para a vizinha. */
export const DepartureExpires: Story = {
  name: "A saída armada expira em 3 s",
  args: { messages: [photo, friday] },
  render: (args) => <QueueScene {...args} sendDelay={3400} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    canvas.getByRole("button", { name: `Enviar agora: ${photo.text}` }).focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onSendNow).toHaveBeenCalledWith(photo)
    await waitFor(() => expect(rows(canvasElement)).toHaveLength(1), {
      timeout: 5000,
    })
    await expect(
      canvas.getByRole("button", { name: `Enviar agora: ${friday.text}` }),
    ).not.toHaveFocus()
    await expect(document.activeElement).toBe(document.body)
  },
}

/* A prévia guarda as pílulas de menção; o nome das ações continua com o texto puro. */
export const MentionPreview: Story = {
  name: "Prévia com menção",
  args: {
    messages: [
      {
        id: "natal",
        text: "Compara o @Natal 2026 com o mês passado",
        preview: (
          <>
            Compara o{" "}
            <MentionPill kind="campaign" label="Natal 2026" status="active" />{" "}
            com o mês passado
          </>
        ),
      },
      friday,
    ],
  },
  play: async ({ canvasElement }) => {
    const first = rows(canvasElement)[0]
    await expect(first.querySelector("[data-slot=mention-pill]")).not.toBeNull()
    await expect(
      within(first).getByRole("button", {
        name: "Excluir: Compara o @Natal 2026 com o mês passado",
      }),
    ).toBeInTheDocument()
  },
}

/* O HTML do servidor hidrata 1 min depois: o tempo até a agendada só aparece depois de montar, sem divergir. */
export const Hydrated: Story = {
  name: "Agendada, hidratada depois do servidor",
  render: () => <div data-testid="ssr" />,
  play: async ({ canvas }) => {
    const scheduledAt = Date.now() + 30 * 60_000 + 30_000
    const queue = (
      <MessageQueue defaultOpen messages={[{ ...report, scheduledAt }]} />
    )
    const host = canvas.getByTestId("ssr")
    host.innerHTML = renderToString(queue)
    const later = Date.now() + 60_000
    const realNow = Date.now
    Date.now = () => later
    const errors: unknown[] = []
    const root = hydrateRoot(host, queue, {
      onRecoverableError: (error) => errors.push(error),
    })
    try {
      await waitFor(() =>
        expect(
          host.querySelector("[data-slot=queue-row-status]"),
        ).toHaveTextContent(/· em 29 min$/),
      )
      await expect(errors).toEqual([])
    } finally {
      Date.now = realNow
      root.unmount()
    }
  },
}
