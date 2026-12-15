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

import { sampleImages } from "../.storybook/samples"
import { AgentMessage } from "./agent-message"
import { MessageAttachments } from "./message-attachments"
import { MessageEditor } from "./message-editor"
import { VersionSwitcher } from "./message-versions"
import { UserMessage, UserMessageActions } from "./user-message"

const meta = {
  title: "AI Chat/Mensagens/Editar mensagem",
  component: MessageEditor,
  tags: ["autodocs"],
  args: { defaultValue: "", onResend: fn() },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))] pb-12">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MessageEditor>

export default meta
type Story = StoryObj<typeof meta>

const NOW = "2026-12-10T14:40:00-03:00"
const SENT = "2026-12-10T14:31:00-03:00"
const REQUEST =
  "Cria 3 opções de legenda para o carrossel do Kit Natal da @lumicosmeticos, tom leve, até 150 caracteres, com #presentedenatal."
const EDITED = REQUEST.replace("tom leve", "tom divertido")
const FREIGHT = "Inclui o frete grátis acima de R$ 150,00 nas três."

const resend = fn()
const failing = fn(() => Promise.reject(new Error("rede")))

/* A primeira tentativa falha na hora; as outras ficam pendentes até o play decidir. */
const attempts = { count: 0, settle: (_ok: boolean) => {} }
const flaky = fn(() => {
  attempts.count += 1
  if (attempts.count === 1) return Promise.reject(new Error("rede"))
  return new Promise<void>((resolve, reject) => {
    attempts.settle = (ok) => (ok ? resolve() : reject(new Error("rede")))
  })
})

type FlowProps = {
  defaultEditing?: boolean
  defaultText?: string
  sending?: boolean
  onResend?: (value: string) => unknown
  editDisabledReason?: string
  /** O app guarda o rascunho (`value` e `onValueChange`). */
  controlled?: boolean
  attachments?: React.ReactNode
}

const REPLIES = [
  "Fiz três opções. A primeira puxa pelo presente, a segunda pelo frete e a terceira pela urgência.",
  "Refiz as três opções com o tom novo. A primeira brinca com a dúvida do presente.",
]

/* O lápis abre o editor no lugar do balão, e a resposta de baixo esmaece. Reenviar guarda a versão antiga. */
function EditFlow({
  defaultEditing = false,
  defaultText = REQUEST,
  sending,
  onResend = resend,
  editDisabledReason,
  controlled,
  attachments,
}: FlowProps) {
  const [editing, setEditing] = React.useState(defaultEditing)
  const [history, setHistory] = React.useState([defaultText])
  const [version, setVersion] = React.useState(0)
  const [draft, setDraft] = React.useState(defaultText)
  const text = history[version]
  return (
    <div className="flex flex-col gap-5">
      <UserMessage
        text={text}
        editing={editing}
        versions={
          <VersionSwitcher
            value={version}
            count={history.length}
            onValueChange={setVersion}
          />
        }
        editor={
          <MessageEditor
            {...(controlled
              ? { value: draft, onValueChange: setDraft }
              : { defaultValue: text })}
            sending={sending}
            attachments={attachments}
            onCancel={() => setEditing(false)}
            onResend={async (value) => {
              await onResend(value)
              setHistory((all) => [...all, value])
              setVersion(history.length)
              setEditing(false)
            }}
          />
        }
        actions={
          <UserMessageActions
            text={text}
            time={SENT}
            now={NOW}
            reveal="always"
            onEdit={() => setEditing(true)}
            editDisabledReason={editDisabledReason}
          />
        }
      />
      <AgentMessage agentName="Community manager" dimmed={editing}>
        <p>{REPLIES[Math.min(version, REPLIES.length - 1)]}</p>
      </AgentMessage>
    </div>
  )
}

const toasts = () =>
  within(screen.getByRole("region", { name: "Notificações", hidden: true }))

const FAILURE = "Não deu para editar a mensagem"

const failureToast = () => {
  const region = screen.queryByRole("region", { name: "Notificações" })
  return region && within(region).queryByText(FAILURE)
}

const fieldOf = () =>
  screen.getByRole("textbox", {
    name: "Editar mensagem",
  }) as HTMLTextAreaElement

/* O lápis abre o editor com o cursor no fim; Esc no campo ou nos botões fecha e devolve o foco ao lápis. */
export const Editable: Story = {
  name: "Editável",
  render: () => <EditFlow />,
  play: async ({ canvas }) => {
    await userEvent.tab()
    await userEvent.tab()
    const pencil = canvas.getByRole("button", { name: "Editar" })
    await expect(pencil).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    const field = fieldOf()
    await waitFor(() => expect(field).toHaveFocus())
    await expect(field.selectionStart).toBe(REQUEST.length)
    await userEvent.keyboard("{Escape}")
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Editar" })).toHaveFocus(),
    )
    await expect(canvas.queryByRole("textbox")).toBeNull()
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(fieldOf()).toHaveFocus())
    await userEvent.tab()
    await expect(canvas.getByRole("button", { name: "Cancelar" })).toHaveFocus()
    await userEvent.keyboard("{Escape}")
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Editar" })).toHaveFocus(),
    )
    await expect(canvas.queryByRole("textbox")).toBeNull()
    const tip = await screen.findByRole("tooltip", { name: "Editar" })
    await waitFor(() => expect(tip).toBeVisible())
  },
}

/* Shift+Enter quebra a linha; com o campo vazio, o "Reenviar" fica desligado. */
export const Editing: Story = {
  name: "Editando",
  render: () => <EditFlow defaultEditing controlled />,
  play: async ({ canvas, canvasElement }) => {
    const field = fieldOf()
    await waitFor(() => expect(field).toHaveFocus())
    await expect(
      canvas.getByText("Editando · a conversa recomeça daqui"),
    ).toBeVisible()
    const send = canvas.getByRole("button", { name: "Reenviar" })
    await userEvent.clear(field)
    await expect(send).toHaveAttribute("aria-disabled", "true")
    await userEvent.paste(REQUEST)
    await expect(send).not.toHaveAttribute("aria-disabled")
    const start = REQUEST.indexOf("leve")
    field.setSelectionRange(start, start + 4)
    await userEvent.keyboard("divertido")
    await expect(field).toHaveValue(EDITED)
    await userEvent.keyboard("{Shift>}{Enter}{/Shift}")
    await expect(field.value).toContain("divertido\n")
    await userEvent.keyboard("{Backspace}")
    await expect(field).toHaveValue(EDITED)
    const prose = canvasElement.querySelectorAll("[data-slot=chat-prose]")
    await expect(getComputedStyle(prose[0] as HTMLElement).opacity).toBe("0.6")
    await expect(getComputedStyle(send).height).toBe("28px")
  },
}

/* Enviando: o texto fica só leitura, o botão gira a 70% e Enter não manda de novo. */
export const Sending: Story = {
  name: "Enviando a edição",
  render: () => (
    <EditFlow defaultEditing defaultText={EDITED} sending onResend={resend} />
  ),
  play: async ({ canvas }) => {
    resend.mockClear()
    const field = fieldOf()
    await expect(field).toHaveAttribute("readonly")
    const send = canvas.getByRole("button", { name: "Reenviando" })
    await expect(send).toHaveAttribute("aria-disabled", "true")
    await expect(getComputedStyle(send).opacity).toBe("0.7")
    await expect(send.querySelector("[data-slot=spinner]")).toBeTruthy()
    await userEvent.click(field)
    await userEvent.keyboard("{Enter}")
    send.focus()
    await userEvent.keyboard("{Enter}")
    await expect(resend).not.toHaveBeenCalled()
    field.focus()
  },
}

function LateEditor() {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="flex flex-col items-end gap-3">
      <Button variant="raised" size="compact" onClick={() => setOpen(true)}>
        Mostrar o editor
      </Button>
      {open ? (
        <MessageEditor
          defaultValue={REQUEST}
          autoFocus={false}
          onResend={resend}
        />
      ) : null}
    </div>
  )
}

const editorRef = React.createRef<HTMLDivElement>()

/* Com o ref do app no editor, o Esc no campo ainda cancela. */
export const WithRef: Story = {
  name: "Com o ref do app",
  args: { defaultValue: REQUEST, onCancel: fn() },
  render: (args) => <MessageEditor ref={editorRef} {...args} />,
  play: async ({ args, canvasElement }) => {
    await expect(editorRef.current).toBe(
      canvasElement.querySelector("[data-slot=message-editor]"),
    )
    const field = fieldOf()
    await waitFor(() => expect(field).toHaveFocus())
    await userEvent.keyboard("{Escape}")
    await expect(args.onCancel).toHaveBeenCalledOnce()
    field.blur()
  },
}

/* O Esc que fecha a janela de candidatos do IME (japonês, chinês, coreano) não cancela a edição. */
export const EscapeWhileComposing: Story = {
  name: "Esc durante a composição do IME",
  args: { defaultValue: REQUEST, onCancel: fn() },
  play: async ({ args }) => {
    const field = fieldOf()
    await waitFor(() => expect(field).toHaveFocus())
    fireEvent.keyDown(field, { key: "Escape", isComposing: true })
    await expect(args.onCancel).not.toHaveBeenCalled()
    await userEvent.keyboard("{Escape}")
    await expect(args.onCancel).toHaveBeenCalledOnce()
    field.blur()
  },
}

const keptFailing = fn(() => Promise.reject(new Error("rede")))

/* O app pode manter o editor montado depois do Cancelar, como ao pedir confirmação: o reenvio seguinte volta a avisar a falha. */
export const KeptAfterCancel: Story = {
  name: "Mantido aberto depois de cancelar",
  args: { defaultValue: REQUEST, onCancel: fn(), onResend: keptFailing },
  render: (args) => (
    <>
      <MessageEditor {...args} />
      <Toaster />
    </>
  ),
  play: async ({ args, canvas }) => {
    keptFailing.mockClear()
    await waitFor(() => expect(fieldOf()).toHaveFocus())
    await userEvent.keyboard("{Escape}")
    await expect(args.onCancel).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole("button", { name: "Reenviar" }))
    await expect(keptFailing).toHaveBeenCalledWith(REQUEST)
    await waitFor(() => expect(failureToast()).toBeVisible())
    await userEvent.click(
      await screen.findByRole("button", { name: "Tentar de novo" }),
    )
    await waitFor(() => expect(keptFailing).toHaveBeenCalledTimes(2))
    await userEvent.click(canvas.getByRole("button", { name: "Cancelar" }))
    await waitFor(() => expect(failureToast()).toBeNull())
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* Com autoFocus={false}, o editor que monta não tira o foco de quem o tem. */
export const WithoutFocus: Story = {
  name: "Aberto sem tomar o foco",
  render: () => <LateEditor />,
  play: async ({ canvas }) => {
    const opener = canvas.getByRole("button", { name: "Mostrar o editor" })
    await userEvent.click(opener)
    const field = await canvas.findByRole("textbox")
    await expect(field).toHaveValue(REQUEST)
    await expect(opener).toHaveFocus()
    await expect(field).not.toHaveFocus()
    opener.blur()
  },
}

/* Se o envio falha, o editor continua aberto; o "Tentar de novo" do toast manda o texto que está no campo. */
export const Failed: Story = {
  name: "Falhou ao enviar",
  render: () => (
    <>
      <EditFlow defaultEditing controlled onResend={failing} />
      <Toaster />
    </>
  ),
  play: async ({ canvas }) => {
    failing.mockClear()
    const field = fieldOf()
    await waitFor(() => expect(field).toHaveFocus())
    const start = REQUEST.indexOf("leve")
    field.setSelectionRange(start, start + 4)
    await userEvent.keyboard("divertido")
    await userEvent.click(canvas.getByRole("button", { name: "Reenviar" }))
    await expect(failing).toHaveBeenCalledWith(EDITED)
    await expect(await toasts().findByText(FAILURE)).toBeVisible()
    await expect(fieldOf()).toHaveValue(EDITED)
    const changed = EDITED.replace("3 opções", "4 opções")
    await userEvent.clear(fieldOf())
    await userEvent.paste(changed)
    await userEvent.click(
      await screen.findByRole("button", { name: "Tentar de novo" }),
    )
    await waitFor(() => expect(failing).toHaveBeenCalledTimes(2))
    await expect(failing).toHaveBeenLastCalledWith(changed)
    await waitFor(() => expect(toasts().getAllByText(FAILURE)).toHaveLength(1))
    await expect(toasts().getByText(FAILURE)).toBeVisible()
    const send = await canvas.findByRole("button", { name: "Reenviar" })
    await expect(send).toBeVisible()
    send.blur()
  },
}

/* O toast de uma falha antiga não reenvia por cima de um envio pendente nem depois de cancelar. */
export const RetryGuard: Story = {
  name: "Tentar de novo sem envio duplo",
  render: () => (
    <>
      <EditFlow defaultEditing onResend={flaky} />
      <Toaster />
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    flaky.mockClear()
    attempts.count = 0
    await waitFor(() => expect(fieldOf()).toHaveFocus())
    await userEvent.click(canvas.getByRole("button", { name: "Reenviar" }))
    const first = await screen.findByRole("button", { name: "Tentar de novo" })
    await userEvent.click(canvas.getByRole("button", { name: "Reenviar" }))
    await expect(flaky).toHaveBeenCalledTimes(2)
    await expect(
      canvas.getByRole("button", { name: "Reenviando" }),
    ).toBeVisible()
    await expect(
      canvasElement.querySelector("[data-slot=user-message-announcer]"),
    ).toHaveTextContent("Reenviando a mensagem")
    first.click()
    await expect(flaky).toHaveBeenCalledTimes(2)
    await waitFor(() => expect(failureToast()).toBeNull())
    attempts.settle(false)
    const second = await screen.findByRole("button", { name: "Tentar de novo" })
    await userEvent.click(canvas.getByRole("button", { name: "Cancelar" }))
    await expect(canvas.queryByRole("textbox")).toBeNull()
    second.click()
    await expect(flaky).toHaveBeenCalledTimes(2)
    await waitFor(() => expect(failureToast()).toBeNull())
  },
}

/* Reenviar troca o texto, fecha o editor, devolve o foco ao lápis e o leitor de tela ouve o sucesso. */
export const Resent: Story = {
  name: "Reenviada",
  render: () => <EditFlow defaultEditing onResend={resend} />,
  play: async ({ canvas, canvasElement }) => {
    resend.mockClear()
    const field = fieldOf()
    await waitFor(() => expect(field).toHaveFocus())
    const start = REQUEST.indexOf("leve")
    field.setSelectionRange(start, start + 4)
    await userEvent.keyboard("divertido{Enter}")
    await expect(resend).toHaveBeenCalledWith(EDITED)
    await waitFor(() => expect(canvas.getByText(EDITED)).toBeVisible())
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Editar" })).toHaveFocus(),
    )
    await expect(
      canvasElement.querySelector("[data-slot=user-message-announcer]"),
    ).toHaveTextContent("Mensagem reenviada")
    const switcher = canvasElement.querySelector(
      "[data-slot=version-switcher]",
    ) as HTMLElement
    await expect(switcher).toHaveTextContent("2/2")
    await expect(canvas.getByText(REPLIES[1])).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Versão anterior" }),
    )
    await expect(canvas.getByText(REQUEST)).toBeVisible()
    await expect(canvas.getByText(REPLIES[0])).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Próxima versão" }),
    )
    await expect(canvas.getByText(EDITED)).toBeVisible()
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* O play decide quando o envio do app termina e se deu certo. */
const appSend = { finish: (_ok: boolean) => {} }

/* O app liga o `sending` no onResend, sem Promise, e fecha o editor no sucesso. `late` o liga uma tarefa depois; `closeAtOnce` fecha no onResend. */
function AppSendFlow({
  late = false,
  closeAtOnce = false,
}: {
  late?: boolean
  closeAtOnce?: boolean
}) {
  const [editing, setEditing] = React.useState(true)
  const [sending, setSending] = React.useState(false)
  const [text, setText] = React.useState(REQUEST)
  const draft = React.useRef(text)
  const timer = React.useRef(0)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])
  React.useEffect(() => {
    appSend.finish = (ok) => {
      setSending(false)
      if (!ok) return
      setText(draft.current)
      setEditing(false)
    }
  })
  return (
    <UserMessage
      text={text}
      editing={editing}
      editor={
        <MessageEditor
          defaultValue={text}
          sending={sending}
          onCancel={() => setEditing(false)}
          onResend={(value) => {
            draft.current = value
            if (late) timer.current = window.setTimeout(() => setSending(true))
            else setSending(true)
            if (!closeAtOnce) return
            setText(value)
            setEditing(false)
          }}
        />
      }
      actions={
        <UserMessageActions
          text={text}
          time={SENT}
          now={NOW}
          reveal="always"
          onEdit={() => setEditing(true)}
        />
      }
    />
  )
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 100))

/* Guarda tudo o que passou pela região: um anúncio trocado logo depois não some do teste. */
function listen(region: Element) {
  const heard: string[] = []
  const observer = new MutationObserver(() => {
    if (region.textContent) heard.push(region.textContent)
  })
  observer.observe(region, { childList: true, subtree: true })
  return { heard, stop: () => observer.disconnect() }
}

async function playAppSend({
  canvas,
  canvasElement,
}: {
  canvas: ReturnType<typeof within>
  canvasElement: HTMLElement
}) {
  const region = canvasElement.querySelector(
    "[data-slot=user-message-announcer]",
  ) as Element
  const { heard, stop } = listen(region)
  await waitFor(() => expect(fieldOf()).toHaveFocus())
  await userEvent.keyboard("{Enter}")
  await expect(
    await canvas.findByRole("button", { name: "Reenviando" }),
  ).toBeVisible()
  await settle()
  await expect(heard).toContain("Reenviando a mensagem")
  appSend.finish(false)
  await expect(
    await canvas.findByRole("button", { name: "Reenviar" }),
  ).toBeVisible()
  await userEvent.click(canvas.getByRole("button", { name: "Cancelar" }))
  await expect(canvas.queryByRole("textbox")).toBeNull()
  await settle()
  await expect(heard).not.toContain("Mensagem reenviada")
  await userEvent.click(canvas.getByRole("button", { name: "Editar" }))
  const field = await waitFor(() => fieldOf())
  await waitFor(() => expect(field).toHaveFocus())
  const start = REQUEST.indexOf("leve")
  field.setSelectionRange(start, start + 4)
  await userEvent.keyboard("divertido{Enter}")
  await expect(
    await canvas.findByRole("button", { name: "Reenviando" }),
  ).toBeVisible()
  await settle()
  await expect(heard).not.toContain("Mensagem reenviada")
  appSend.finish(true)
  await waitFor(() => expect(canvas.getByText(EDITED)).toBeVisible())
  await waitFor(() => expect(heard.at(-1)).toBe("Mensagem reenviada"))
  stop()
  ;(document.activeElement as HTMLElement).blur()
}

/* Com o envio no app, "Mensagem reenviada" só sai quando o editor fecha sem Cancelar; a falha e o Cancelar não anunciam. */
export const AppTrackedSend: Story = {
  name: "Envio acompanhado pelo app",
  render: () => <AppSendFlow />,
  play: playAppSend,
}

/* O `sending` chega depois de o onResend voltar: passar a prop basta para o editor esperar. */
export const AppTrackedSendLate: Story = {
  name: "Envio acompanhado pelo app, com o sending atrasado",
  render: () => <AppSendFlow late />,
  play: playAppSend,
}

/* O editor sai no mesmo tique do onResend, antes de ele voltar: o anúncio sai do mesmo jeito. */
export const AppTrackedSendClosedAtOnce: Story = {
  name: "Envio acompanhado pelo app, com o editor fechado no onResend",
  render: () => <AppSendFlow closeAtOnce />,
  play: async ({ canvas, canvasElement }) => {
    const region = canvasElement.querySelector(
      "[data-slot=user-message-announcer]",
    ) as Element
    const { heard, stop } = listen(region)
    const field = fieldOf()
    await waitFor(() => expect(field).toHaveFocus())
    const start = REQUEST.indexOf("leve")
    field.setSelectionRange(start, start + 4)
    await userEvent.keyboard("divertido{Enter}")
    await waitFor(() => expect(canvas.getByText(EDITED)).toBeVisible())
    await waitFor(() => expect(heard).toContain("Mensagem reenviada"))
    stop()
    ;(document.activeElement as HTMLElement).blur()
  },
}

const [canyon] = sampleImages

/* No celular o editor ocupa a coluna inteira e traz os anexos da mensagem entre o texto e os botões. */
export const Mobile: Story = {
  name: "No celular, com anexos (360px)",
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <EditFlow
      defaultEditing
      attachments={
        <MessageAttachments
          from="agent"
          media={[
            { ...canyon, name: "kit-natal-1.jpg", width: 560, height: 384 },
          ]}
          files={[
            {
              name: "briefing-natal-2026.pdf",
              size: Math.round(2.4 * 1024 * 1024),
              type: "application/pdf",
            },
          ]}
        />
      }
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const editor = canvasElement.querySelector(
      "[data-slot=message-editor]",
    ) as HTMLElement
    const box = editor.firstElementChild as HTMLElement
    await expect(box.getBoundingClientRect().width).toBe(360)
    const field = fieldOf()
    await waitFor(() => expect(field).toHaveFocus())
    const files = editor.querySelector(
      "[data-slot=message-attachments]",
    ) as HTMLElement
    const send = canvas.getByRole("button", { name: "Reenviar" })
    await expect(files.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      field.getBoundingClientRect().bottom,
    )
    await expect(files.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      send.getBoundingClientRect().top,
    )
    await expect(
      canvas.getByText("briefing-natal-2026.pdf · 2,4 MB"),
    ).toBeVisible()
    await expect(editor.scrollWidth).toBeLessThanOrEqual(360)
  },
}

/* Com o envio anterior ainda saindo, o lápis fica no Tab, mas não abre: a dica diz por quê. */
export const PendingSend: Story = {
  name: "Bloqueada enquanto outro envio está pendente",
  render: () => (
    <div className="flex flex-col gap-5">
      <EditFlow editDisabledReason="Espere a próxima mensagem terminar de enviar" />
      <UserMessage text={FREIGHT} delivery="sending" />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.tab()
    await userEvent.tab()
    const pencil = canvas.getByRole("button", { name: "Editar" })
    await expect(pencil).toHaveFocus()
    await expect(pencil).toHaveAttribute("aria-disabled", "true")
    await expect(pencil).toHaveAccessibleDescription(
      "Espere a próxima mensagem terminar de enviar",
    )
    await userEvent.keyboard("{Enter}")
    await expect(canvas.queryByRole("textbox")).toBeNull()
    pencil.blur()
  },
}

/* Depois que o agente publicou, o lápis fica no Tab, mas não abre: a dica diz por quê, alinhada à direita. */
export const Blocked: Story = {
  name: "Bloqueada",
  render: () => (
    <EditFlow editDisabledReason="Depois desta mensagem o agente publicou um post" />
  ),
  play: async ({ canvas }) => {
    await userEvent.tab()
    await userEvent.tab()
    const pencil = canvas.getByRole("button", { name: "Editar" })
    await expect(pencil).toHaveFocus()
    await expect(pencil).toHaveAttribute("aria-disabled", "true")
    await expect(pencil).toHaveAccessibleDescription(
      "Depois desta mensagem o agente publicou um post",
    )
    await userEvent.keyboard("{Enter}")
    await expect(canvas.queryByRole("textbox")).toBeNull()
    const tip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tip).toBeVisible())
    await expect(tip.dataset.align).toBe("end")
    await expect(tip.getBoundingClientRect().right).toBeCloseTo(
      pencil.getBoundingClientRect().right,
      0,
    )
  },
}
