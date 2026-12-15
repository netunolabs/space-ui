import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBulb,
  IconChartBar,
  IconMessageCircle,
  IconPencil,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import { ShineText } from "./activity-motion"
import {
  type ConnectedAccount,
  EmptyConversation,
  type EmptyConversationSuggestion,
} from "./empty-conversation"
import { SceneComposerField } from "./fixtures/chat-scene"
import { withHover } from "./fixtures/css-state"

const SUGGESTIONS: EmptyConversationSuggestion[] = [
  {
    id: "weekly",
    icon: IconChartBar,
    title: "Resumo da semana no Instagram",
    hint: "Alcance, salvamentos e top 3 posts",
    prompt:
      "Resumo da semana no Instagram: alcance, salvamentos e os 3 posts que mais renderam.",
    requires: "Instagram",
  },
  {
    id: "comments",
    icon: IconMessageCircle,
    title: "Responder comentários pendentes",
    hint: "32 novos desde ontem",
    prompt:
      "Responder comentários pendentes: são 32 novos desde ontem. Me mostre as respostas antes de publicar.",
    requires: "Instagram",
  },
  {
    id: "ideas",
    icon: IconBulb,
    title: "Ideias de posts para o Natal",
    hint: "5 pautas com legenda",
    prompt:
      "Ideias de posts para o Natal: 5 pautas, cada uma com legenda e hashtags.",
  },
  {
    id: "review",
    icon: IconPencil,
    title: "Revisar a legenda de um post",
    hint: "Cole o texto ou cite com @",
    prompt: "Revisar a legenda de um post: ",
  },
]

const ACCOUNTS: ConnectedAccount[] = [
  { label: "@lumicosmeticos no Instagram", platform: "Instagram" },
  { label: "Meta Ads", platform: "Meta Ads" },
]

const onSuggestionSelect = fn()
const onSuggestionSend = fn()
const onConnect = fn()
const onManageAccounts = fn()

type DemoProps = {
  width?: 360 | 640
  accounts?: ConnectedAccount[]
  loading?: boolean
  tall?: boolean
}

function Demo({
  width = 640,
  accounts = ACCOUNTS,
  loading,
  tall = false,
}: DemoProps) {
  const [value, setValue] = React.useState("")
  const [sent, setSent] = React.useState<string | null>(null)
  const input = React.useRef<HTMLTextAreaElement>(null)
  const fill = (suggestion: EmptyConversationSuggestion) => {
    onSuggestionSelect(suggestion)
    setValue(suggestion.prompt)
  }
  const send = (text: string) => {
    if (!text.trim()) return
    setSent(text.trim())
    setValue("")
  }
  const composer = (
    <SceneComposerField
      editorRef={input}
      label="Mensagem para o Community manager"
      placeholder="Peça algo ao Community manager…"
      value={value}
      working={sent !== null}
      onValueChange={setValue}
      onSend={send}
    />
  )
  return (
    <div
      data-testid="pane"
      className={`flex max-w-[calc(100vw-2rem)] flex-col rounded-xl bg-background ring-1 ring-border ${width === 360 ? "w-[360px]" : "w-[640px]"} ${tall ? "h-[640px]" : ""}`}
    >
      {sent === null ? (
        <EmptyConversation
          name="Community manager"
          description="Cuida do Instagram da Lumi: posts, comentários e mensagens."
          suggestions={SUGGESTIONS}
          accounts={accounts}
          loading={loading}
          typing={value.trim().length > 0}
          composer={composer}
          composerRef={input}
          onSuggestionSelect={fill}
          onSuggestionSend={(suggestion) => {
            onSuggestionSend(suggestion)
            send(suggestion.prompt)
          }}
          onConnect={onConnect}
          onManageAccounts={onManageAccounts}
        />
      ) : (
        <div className="grid gap-5 px-4 pt-8 pb-4 text-sm">
          <p className="ml-auto w-fit max-w-[75%] rounded-[14px] bg-surface-recessed px-3.5 py-2 leading-[22px]">
            {sent}
          </p>
          <p className="flex min-h-7 items-center px-2">
            <ShineText>Trabalhando…</ShineText>
          </p>
          {composer}
        </div>
      )}
    </div>
  )
}

const backgroundOf = (element: Element) =>
  getComputedStyle(element).backgroundColor

/* Fora do `waitFor`: a sonda mexe no DOM, e o observador dele rodaria o teste de novo sem parar. */
function accentIn(canvasElement: HTMLElement) {
  const probe = document.createElement("span")
  probe.className = "bg-accent"
  canvasElement.append(probe)
  const accent = backgroundOf(probe)
  probe.remove()
  return accent
}

const TRANSPARENT = "rgba(0, 0, 0, 0)"

const meta = {
  title: "AI Chat/Estados/Conversa vazia",
  component: EmptyConversation,
  tags: ["autodocs"],
  args: { name: "Community manager" },
} satisfies Meta<typeof EmptyConversation>

export default meta
type Story = StoryObj<typeof meta>

/* O agente se apresenta e oferece 4 começos com base nas contas conectadas; o foco começa no composer. */
export const WithAccounts: Story = {
  name: "Com contas conectadas",
  render: () => <Demo />,
  play: async ({ canvas, canvasElement }) => {
    const heading = canvas.getByRole("heading", {
      level: 1,
      name: "Community manager",
    })
    await waitFor(() => expect(heading).toBeVisible())
    await waitFor(() => expect(canvas.getByRole("textbox")).toHaveFocus())
    const list = canvas.getByRole("list", { name: "Sugestões para começar" })
    const buttons = Array.from(list.querySelectorAll("button"))
    await expect(buttons).toHaveLength(4)
    await expect(buttons[0]).toHaveAccessibleName(
      /^Resumo da semana no Instagram\s*Alcance, salvamentos e top 3 posts$/,
    )
    await expect(buttons[0]).toHaveAccessibleDescription(SUGGESTIONS[0].prompt)
    await expect(buttons.map((b) => b.tabIndex)).toEqual([0, -1, -1, -1])
    await expect(buttons[0].getBoundingClientRect().height).toBe(54)
    await expect(backgroundOf(buttons[0])).toBe(TRANSPARENT)
    const accent = accentIn(canvasElement)
    await withHover(buttons[0], () =>
      waitFor(() => expect(backgroundOf(buttons[0])).toBe(accent)),
    )
    await expect(
      getComputedStyle(list).gridTemplateColumns.split(" "),
    ).toHaveLength(2)
    await expect(
      canvas.getByText(/Conectado: @lumicosmeticos no Instagram, Meta Ads/),
    ).toBeVisible()
    const manage = canvas.getByRole("button", { name: "Gerenciar" })
    await userEvent.click(manage)
    await expect(onManageAccounts).toHaveBeenCalled()
    manage.blur()
  },
}

/* Sem contas, a primeira sugestão conecta e as que pedem dados ficam travadas e não acendem no hover (celular, 360px). */
export const NoAccounts: Story = {
  name: "Sem contas (sugestões pedem conexão)",
  render: () => <Demo width={360} accounts={[]} />,
  play: async ({ canvas, canvasElement }) => {
    const connect = canvas.getByRole("button", {
      name: /^Conectar uma conta\s*Instagram, Facebook ou Meta Ads$/,
    })
    const locked = canvas.getByRole("button", {
      name: /^Resumo da semana no Instagram\s*Precisa do Instagram$/,
    })
    await expect(locked).not.toHaveAccessibleDescription()
    await expect(locked).toHaveAttribute("aria-disabled", "true")
    await expect(canvas.getAllByText("Precisa do Instagram")).toHaveLength(2)
    await withHover(locked, async () => {
      await new Promise((resolve) => setTimeout(resolve, 200))
      await expect(backgroundOf(locked)).toBe(TRANSPARENT)
    })
    const accent = accentIn(canvasElement)
    await withHover(connect, () =>
      waitFor(() => expect(backgroundOf(connect)).toBe(accent)),
    )
    await userEvent.click(locked)
    await expect(onSuggestionSelect).not.toHaveBeenCalled()
    await userEvent.click(connect)
    await expect(onConnect).toHaveBeenCalledTimes(1)
    await expect(
      canvas.getByText(/Nenhuma conta conectada ainda/),
    ).toBeVisible()
    connect.blur()
  },
}

/* Quatro linhas de 44px no lugar das sugestões, com o nome para o leitor de tela. */
export const Loading: Story = {
  name: "Sugestões carregando",
  render: () => <Demo loading />,
  play: async ({ canvas }) => {
    const status = canvas.getByRole("status", { name: "Carregando sugestões" })
    const bones = status.querySelectorAll("[data-slot=skeleton]")
    await expect(bones).toHaveLength(4)
    await expect(bones[0].getBoundingClientRect().height).toBe(44)
    await expect(canvas.queryByRole("list")).toBeNull()
  },
}

/* Enter preenche o composer com o pedido inteiro; de volta à grade, um Tab entra e as setas andam. */
export const FocusedSuggestion: Story = {
  name: "Foco numa sugestão",
  render: () => <Demo />,
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list")
    const [first, second, , fourth] = list.querySelectorAll("button")
    second.focus()
    await userEvent.keyboard("{Enter}")
    const input = canvas.getByRole<HTMLTextAreaElement>("textbox")
    await waitFor(() => expect(input).toHaveFocus())
    await expect(input).toHaveValue(SUGGESTIONS[1].prompt)
    await expect(input.selectionStart).toBe(SUGGESTIONS[1].prompt.length)
    await expect(onSuggestionSelect).toHaveBeenCalledWith(SUGGESTIONS[1])
    await userEvent.clear(input)
    await expect(list).not.toHaveAttribute("data-typing")
    await userEvent.tab({ shift: true })
    await expect(second).toHaveFocus()
    await userEvent.keyboard("{ArrowLeft}")
    await expect(first).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}{ArrowDown}")
    await expect(fourth).toHaveFocus()
    await userEvent.keyboard("{ArrowUp}")
    await expect(second).toHaveFocus()
    await expect(second).toHaveAttribute("tabindex", "0")
    await expect(first).toHaveAttribute("tabindex", "-1")
  },
}

/* Com texto no composer, as sugestões apagam e a grade vira uma coluna no celular. */
export const Typing: Story = {
  name: "Pessoa digitando (sugestões apagadas)",
  render: () => <Demo width={360} />,
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list")
    const input = canvas.getByRole<HTMLTextAreaElement>("textbox")
    await userEvent.click(input)
    await userEvent.type(
      input,
      "Quero um post de Natal com foco em presente para mãe",
    )
    await expect(list).toHaveAttribute("data-typing")
    await expect(onSuggestionSelect).not.toHaveBeenCalled()
    const title = canvas.getByText(SUGGESTIONS[0].title)
    const muted = canvas.getByText(/^Cuida do Instagram da Lumi/)
    await expect(getComputedStyle(title).color).toBe(
      getComputedStyle(muted).color,
    )
    await expect(
      getComputedStyle(list).gridTemplateColumns.split(" "),
    ).toHaveLength(1)
    await expect(canvas.getByRole("button", { name: "Enviar" })).toBeEnabled()
  },
}

/* Num painel mais alto que o conteúdo, a coluna fica no meio da altura. */
export const CenteredInTallPane: Story = {
  name: "Centrada num painel alto",
  render: () => <Demo tall />,
  play: async ({ canvas }) => {
    const pane = canvas.getByTestId("pane").getBoundingClientRect()
    const column = canvas
      .getByRole("heading", { level: 1 })
      .closest("[data-slot=empty-conversation]")
    if (!column) throw new Error("a conversa vazia não renderizou")
    const box = column.getBoundingClientRect()
    await expect(box.top - pane.top).toBeGreaterThan(40)
    await expect(
      Math.abs(box.top - pane.top - (pane.bottom - box.bottom)),
    ).toBeLessThan(2)
  },
}

function FieldWithoutSelection() {
  const [value, setValue] = React.useState("")
  const field = React.useRef<HTMLInputElement>(null)
  return (
    <div className="w-[640px] max-w-[calc(100vw-2rem)] rounded-xl bg-background ring-1 ring-border">
      <EmptyConversation
        name="Community manager"
        suggestions={SUGGESTIONS.slice(2)}
        composer={
          <input
            ref={field}
            type="email"
            aria-label="Mensagem para o Community manager"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            className="h-10 rounded-lg px-3 ring-1 ring-border"
          />
        }
        composerRef={field}
        autoFocusComposer={false}
        onSuggestionSelect={(suggestion) => setValue(suggestion.prompt)}
      />
    </div>
  )
}

/* Num input sem seleção, como email ou number, a sugestão foca o campo sem lançar erro no quadro seguinte. */
export const FieldWithoutTextSelection: Story = {
  name: "Campo do composer sem seleção de texto",
  render: () => <FieldWithoutSelection />,
  play: async ({ canvas }) => {
    const errors: unknown[] = []
    const record = (event: ErrorEvent) => errors.push(event.error)
    window.addEventListener("error", record)
    try {
      await userEvent.click(
        canvas.getByRole("button", { name: /^Ideias de posts para o Natal/ }),
      )
      const field = canvas.getByRole("textbox", {
        name: "Mensagem para o Community manager",
      })
      await waitFor(() => expect(field).toHaveFocus())
      await new Promise((resolve) => requestAnimationFrame(resolve))
      await expect(errors).toEqual([])
    } finally {
      window.removeEventListener("error", record)
    }
  },
}

/* ⌘ Enter numa sugestão envia: o vazio some, a conversa começa e o foco fica no composer. */
export const GoneAfterFirstMessage: Story = {
  name: "Some depois da primeira mensagem",
  render: () => <Demo width={360} />,
  play: async ({ canvas }) => {
    const [, comments] = canvas.getByRole("list").querySelectorAll("button")
    comments.focus()
    await userEvent.keyboard("{Control>}{Enter}{/Control}")
    await expect(onSuggestionSend).toHaveBeenCalledWith(SUGGESTIONS[1])
    await expect(canvas.queryByRole("heading")).toBeNull()
    await expect(canvas.getByText(SUGGESTIONS[1].prompt)).toBeVisible()
    await expect(canvas.getByRole("button", { name: "Parar" })).toBeVisible()
    await waitFor(() => expect(canvas.getByRole("textbox")).toHaveFocus())
  },
}
