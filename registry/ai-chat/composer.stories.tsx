import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconBrandMeta, IconHandStop } from "@tabler/icons-react"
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

import { Composer, type ComposerApi, type ComposerProps } from "./composer"
import { ComposerMenu } from "./composer-menu"
import { type ModelOption, ModelPicker } from "./model-picker"
import { SendButton } from "./send-button"
import { VoiceButton } from "./voice-recorder"

const LABEL = "Mensagem para Mídia paga"
const PLACEHOLDER = "Peça algo à Mídia paga. Use @ para citar campanhas e posts"
const WORKING = "Mande mais instruções ou espere terminar"
const DRAFT =
  "Pausa os anúncios com CPA acima de R$ 30 e me mostra o que sobrou."
const BRIEFING = [
  "Briefing do Kit Natal 2026",
  "",
  "Objetivo: vender 1.200 kits até 24 de dezembro, com CPA abaixo de R$ 28.",
  "Público: mulheres de 25 a 44 anos que compraram nos últimos 180 dias e seguidoras que salvaram posts de skincare.",
  "Orçamento: R$ 1.200 por dia até 20 de dezembro, depois R$ 600 por dia até o Natal.",
  "Criativos: carrossel com as 4 peças do kit, Reels de unboxing com a Carla e um estático com o preço de R$ 189,90.",
  "Tom: caloroso, sem exagero, sem a palavra “imperdível”.",
  "Não usar: fotos com fundo vermelho, que ficam para a campanha de Ano Novo.",
  "Medir: CPA, ROAS e salvamentos por dia, com relatório toda segunda às 9h.",
  "",
  "Calendário: carrossel na qui, 10 dez, Reels no sáb, 12 dez, e o estático no seg, 14 dez, sempre às 19h.",
  "Aprovação: tudo passa por mim antes de publicar.",
].join("\n")

const models: ModelOption[] = [
  {
    value: "opus-5.5",
    name: "Opus 5.5",
    description: "Melhor para estratégia e textos longos",
  },
  {
    value: "sonnet-4.6",
    name: "Sonnet 4.6",
    description: "Equilíbrio entre qualidade e velocidade",
  },
  { value: "haiku-4.5", name: "Haiku 4.5", description: "Respostas rápidas" },
]

const manyModels: ModelOption[] = [
  ...models,
  { value: "opus-5", name: "Opus 5", description: "Para textos longos" },
  { value: "sonnet-5", name: "Sonnet 5", description: "Rápido e preciso" },
  { value: "haiku-4", name: "Haiku 4", description: "O mais barato" },
  { value: "sonnet-4", name: "Sonnet 4", description: "Para comparar" },
]

type DemoProps = ComposerProps & {
  working?: boolean
  pendingRequest?: boolean
  pickerModels?: ModelOption[]
  onStop?: () => void
  onConnect?: () => void
}

/* O composer montado como no app: menu +, modelo, microfone e enviar, com o rascunho no estado. */
function Demo({
  working,
  pendingRequest,
  pickerModels = models,
  onStop,
  defaultValue = "",
  onSubmit,
  touch,
  ...props
}: DemoProps) {
  const [text, setText] = React.useState(defaultValue)
  const send = (value: string, now = false) => {
    onSubmit?.(value, { now })
    setText("")
  }
  return (
    <Composer
      placeholder={working ? WORKING : PLACEHOLDER}
      value={text}
      onValueChange={setText}
      onSubmit={(value, details) => send(value, details.now)}
      onCollapse={touch ? undefined : () => {}}
      touch={touch}
      start={
        <>
          <ComposerMenu touch={touch} />
          <ModelPicker
            models={pickerModels}
            defaultValue="opus-5.5"
            touch={touch}
          />
        </>
      }
      end={
        <>
          <VoiceButton onPreferences={() => {}} touch={touch} />
          <SendButton
            hasDraft={text.trim() !== ""}
            working={working}
            pendingRequest={pendingRequest}
            stopHint="Parar a Mídia paga"
            touch={touch}
            onSend={() => send(text.trim())}
            onStop={onStop}
          />
        </>
      }
      {...props}
    />
  )
}

const meta = {
  title: "AI Chat/Composer/Caixa do composer",
  component: Composer,
  tags: ["autodocs"],
  args: { label: LABEL, onSubmit: fn(), onFiles: fn() },
  decorators: [
    (Story) => (
      <div className="w-[min(728px,calc(100vw-2rem))] pt-24 pb-6">
        <Story />
      </div>
    ),
  ],
  render: (args) => <Demo {...args} />,
} satisfies Meta<DemoProps>

export default meta
type Story = StoryObj<typeof meta>

const field = () =>
  screen.getByRole("textbox", { name: LABEL }) as HTMLTextAreaElement

const liveRegion = (canvasElement: HTMLElement) =>
  canvasElement.querySelector("[data-slot=composer-live]") as HTMLElement

/* Vazio, o enviar fica a 50%; apertá-lo diz o que falta na região viva das ações. */
export const Empty: Story = {
  name: "Vazio com placeholder",
  play: async ({ canvasElement }) => {
    await expect(field()).toHaveAttribute("placeholder", PLACEHOLDER)
    await expect(field().getBoundingClientRect().height).toBe(68)
    const send = screen.getByRole("button", { name: "Enviar" })
    await expect(send).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(send)
    await waitFor(() =>
      expect(liveRegion(canvasElement)).toHaveTextContent(
        "Escreva uma mensagem",
      ),
    )
    await userEvent.unhover(send)
    send.blur()
  },
}

/* Um clique na moldura vazia leva o cursor ao fim do texto; a moldura não ganha anel. */
export const Focused: Story = {
  name: "Focado",
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector("[data-slot=composer]") as Element
    const shadow = getComputedStyle(form).boxShadow
    const row = canvasElement.querySelector(
      "[data-slot=composer-actions]",
    ) as HTMLElement
    await userEvent.click(row)
    await expect(field()).toHaveFocus()
    await expect(getComputedStyle(form).boxShadow).toBe(shadow)
    await userEvent.keyboard("Usa a foto 2")
    field().setSelectionRange(0, 0)
    field().blur()
    await userEvent.click(row)
    await expect(field().selectionStart).toBe("Usa a foto 2".length)
    await userEvent.clear(field())
    await expect(field()).toHaveFocus()
  },
}

/* O campo cresce com uma linha a mais e volta ao apagá-la; o enviar acende com o segmento das opções. */
export const Typing: Story = {
  name: "Digitando (cresce)",
  play: async () => {
    await userEvent.click(field())
    await userEvent.keyboard(
      "Pausa os anúncios com CPA acima de R$ 30 e me mostra o que sobrou.{Shift>}{Enter}{/Shift}Depois sobe 20% no conjunto de recompra, se o CPA dele estiver abaixo de R$ 18.",
    )
    const twoLines = field().getBoundingClientRect().height
    await userEvent.keyboard("{Shift>}{Enter}{/Shift}E me avisa.")
    await waitFor(() =>
      expect(field().getBoundingClientRect().height).toBeGreaterThan(twoLines),
    )
    await userEvent.keyboard("{Backspace}".repeat(12))
    await waitFor(() =>
      expect(field().getBoundingClientRect().height).toBe(twoLines),
    )
    const send = screen.getByRole("button", { name: "Enviar" })
    await expect(send).not.toHaveAttribute("aria-disabled")
    await expect(
      screen.getByRole("button", { name: "Mais opções de envio" }),
    ).not.toHaveAttribute("inert")
  },
}

/* As peças da linha de ações levam o próprio data-slot até o botão, mesmo dentro dos gatilhos do ui-sdk. */
export const Slots: Story = {
  name: "Peças com data-slot",
  args: { defaultValue: DRAFT },
  play: async ({ canvasElement }) => {
    const slot = (name: string) =>
      canvasElement.querySelector(`[data-slot=${name}]`)
    await expect(slot("composer-menu")).toBe(
      screen.getByRole("button", { name: "Adicionar ao pedido" }),
    )
    await expect(slot("model-picker")).toBe(
      screen.getByRole("button", { name: /^Modelo e raciocínio/ }),
    )
    await expect(slot("voice-button")).toBe(
      screen.getByRole("button", { name: "Ditar" }),
    )
    await expect(slot("send-options")).toBe(
      screen.getByRole("button", { name: "Mais opções de envio" }),
    )
  },
}

/* Na metade do painel (aqui 240px) o texto rola por dentro e a borda de cima esmaece. */
export const MaxHeight: Story = {
  name: "Na altura máxima (rola)",
  args: {
    defaultValue: BRIEFING,
    style: { "--composer-max-height": "240px" } as React.CSSProperties,
  },
  play: async () => {
    const node = field()
    await waitFor(() => expect(node.clientHeight).toBeLessThanOrEqual(240))
    await expect(node.scrollHeight).toBeGreaterThan(node.clientHeight)
    await expect(getComputedStyle(node).scrollPaddingBottom).toBe("12px")
    node.scrollTop = node.scrollHeight
    fireEvent.scroll(node)
    await waitFor(() => expect(node).toHaveAttribute("data-scrolled"))
  },
}

const dragWith = (target: Element, type: string, files: File[]) => {
  const dataTransfer = new DataTransfer()
  for (const file of files) dataTransfer.items.add(file)
  target.dispatchEvent(
    new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }),
  )
}

const photo = () => new File(["foto"], "foto-kit-1.jpg", { type: "image/jpeg" })

/* Só um arrasto com arquivo acende a área; sair apaga e soltar entrega os arquivos. */
export const Dragging: Story = {
  name: "Arrastando arquivo por cima",
  args: { defaultValue: DRAFT },
  play: async ({ canvasElement, args }) => {
    const form = canvasElement.querySelector("[data-slot=composer]") as Element
    dragWith(form, "dragenter", [photo()])
    await expect(await screen.findByText("Solte para anexar")).toBeVisible()
    dragWith(form, "dragleave", [photo()])
    await waitFor(() =>
      expect(screen.queryByText("Solte para anexar")).toBeNull(),
    )
    dragWith(form, "dragenter", [photo()])
    dragWith(form, "drop", [photo()])
    await waitFor(() => expect(args.onFiles).toHaveBeenCalledOnce())
    await expect(screen.queryByText("Solte para anexar")).toBeNull()
    dragWith(form, "dragenter", [photo()])
    await screen.findByText("Solte para anexar")
  },
}

/* Os handlers que o app passa ao form rodam junto com os do composer: foco, dica do atalho e arrasto seguem. */
export const OwnHandlers: Story = {
  name: "Com handlers do app no form",
  args: {
    onPointerDown: fn(),
    onFocus: fn(),
    onBlur: fn(),
    onDragEnter: fn(),
    onDrop: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const user = userEvent.setup()
    const row = canvasElement.querySelector(
      "[data-slot=composer-actions]",
    ) as HTMLElement
    await user.click(row)
    await expect(args.onPointerDown).toHaveBeenCalled()
    await expect(field()).toHaveFocus()
    await expect(args.onFocus).toHaveBeenCalled()
    const mod = field().getAttribute("aria-keyshortcuts")?.split("+")[0]
    await user.keyboard(`{${mod}>}`)
    await expect(
      within(canvasElement).queryByText(/L/, { selector: "kbd" }),
    ).toBeNull()
    await user.keyboard(`{/${mod}}`)
    const form = canvasElement.querySelector("[data-slot=composer]") as Element
    dragWith(form, "dragenter", [photo()])
    await expect(await screen.findByText("Solte para anexar")).toBeVisible()
    await expect(args.onDragEnter).toHaveBeenCalled()
    dragWith(form, "drop", [photo()])
    await waitFor(() => expect(args.onFiles).toHaveBeenCalledOnce())
    await expect(args.onDrop).toHaveBeenCalled()
    field().blur()
    await expect(args.onBlur).toHaveBeenCalled()
  },
}

/* O texto de ajuda muda e o enviar vira parar, que para o trabalho. */
export const Working: Story = {
  name: "Agente trabalhando",
  args: { working: true, onStop: fn() },
  play: async ({ args }) => {
    await expect(field()).toHaveAttribute("placeholder", WORKING)
    await userEvent.click(screen.getByRole("button", { name: "Parar" }))
    await expect(args.onStop).toHaveBeenCalledOnce()
  },
}

function PendingCard() {
  return (
    <section
      aria-label="Pedido pendente"
      className="mb-2 flex h-9 items-center gap-2 rounded-xl bg-surface-raised px-3 text-[13px] shadow-composer"
    >
      <IconHandStop
        aria-hidden="true"
        className="size-3.5 text-status-warning-text"
      />
      <b className="font-medium">Aprovação necessária</b>
      <span className="truncate text-muted-foreground">
        Publicar o carrossel Kit Natal no Instagram @lumicosmeticos
      </span>
    </section>
  )
}

/* Com um pedido esperando, o que se escreve vai depois da resposta. */
export const PendingRequest: Story = {
  name: "Com pedido pendente (enfileira)",
  args: {
    defaultValue: "Usa a foto 2, não a 1",
    pendingRequest: true,
  },
  decorators: [
    (Story) => (
      <>
        <PendingCard />
        <Story />
      </>
    ),
  ],
  play: async () => {
    const send = screen.getByRole("button", { name: "Enviar quando terminar" })
    await userEvent.hover(send)
    const tip = await screen.findByRole("tooltip", {
      name: "Enviar depois que você responder o pedido (Enter)",
    })
    await waitFor(() => expect(tip).toBeVisible())
  },
}

/* Sem a conta do Meta Ads o campo fica cinza e o único caminho é conectar. */
export const Disabled: Story = {
  name: "Desabilitado (agente sem conta)",
  args: { onConnect: fn() },
  render: (args) => (
    <Composer
      label={LABEL}
      disabled
      placeholder="A Mídia paga precisa do Meta Ads conectado para conversar"
      end={
        <Button
          variant="raised"
          size="sm"
          onClick={args.onConnect}
          className="px-2.5 text-[13px]"
        >
          <IconBrandMeta aria-hidden="true" className="size-3.5" />
          Conectar o Meta Ads
        </Button>
      }
    />
  ),
  play: async ({ args }) => {
    await expect(field()).toBeDisabled()
    await userEvent.click(
      screen.getByRole("button", { name: "Conectar o Meta Ads" }),
    )
    await expect(args.onConnect).toHaveBeenCalledOnce()
  },
}

/* Enter envia, Shift+Enter quebra a linha, ⌘↩ manda agora, ↑ no vazio traz a última e Esc sai.
   A troca entre parar e enfileirar é dita na região viva. */
export const Keyboard: Story = {
  name: "Teclado",
  args: { onRecall: () => DRAFT, working: true },
  play: async ({ args, canvasElement }) => {
    await userEvent.click(field())
    await userEvent.keyboard("Usa a foto 2{Shift>}{Enter}{/Shift}não a 1")
    await expect(field().value).toBe("Usa a foto 2\nnão a 1")
    await waitFor(() =>
      expect(liveRegion(canvasElement)).toHaveTextContent(
        "Enviar quando terminar",
      ),
    )
    await userEvent.keyboard("{Enter}")
    await expect(args.onSubmit).toHaveBeenLastCalledWith(
      "Usa a foto 2\nnão a 1",
      { now: false },
    )
    await expect(field().value).toBe("")
    await waitFor(() =>
      expect(liveRegion(canvasElement)).toHaveTextContent("Parar"),
    )
    await userEvent.keyboard("{ArrowUp}")
    await expect(field().value).toBe(DRAFT)
    await userEvent.keyboard("{Meta>}{Enter}{/Meta}")
    await expect(args.onSubmit).toHaveBeenLastCalledWith(DRAFT, { now: true })
    await userEvent.keyboard("{Escape}")
    await expect(field()).not.toHaveFocus()
  },
}

/* Com ⌘ apertado e o foco fora, aparece a dica; ⌘L leva ao editor, e a dica some com o foco dentro. */
export const Shortcut: Story = {
  name: "Atalho para focar",
  play: async ({ canvasElement }) => {
    const user = userEvent.setup()
    const hint = () =>
      within(canvasElement).queryByText(/L/, { selector: "kbd" })
    // `mod` é ⌘ no Mac e Ctrl no Linux da CI: a tecla sai do aria-keyshortcuts que o campo anuncia.
    const mod = field().getAttribute("aria-keyshortcuts")?.split("+")[0]
    await expect(mod).toMatch(/^(Meta|Control)$/)
    await user.keyboard(`{${mod}>}`)
    await waitFor(() => expect(hint()).toBeVisible())
    await user.keyboard(`l{/${mod}}`)
    await waitFor(() => expect(field()).toHaveFocus())
    await user.keyboard(`{${mod}>}`)
    await expect(hint()).toBeNull()
    await user.keyboard(`{/${mod}}{Escape}`)
    await expect(field()).not.toHaveFocus()
    await user.keyboard(`{${mod}>}`)
    await waitFor(() => expect(hint()).toBeVisible())
  },
}

/* Pedir um plano troca o comando do começo sem apagar um caminho que a pessoa escreveu nem a quebra de linha depois dele. */
export const CommandAtStart: Story = {
  name: "Comando no começo do pedido",
  args: { defaultValue: "/briefing Ver @" },
  play: async () => {
    const askPlan = async () => {
      await userEvent.click(
        screen.getByRole("button", { name: "Adicionar ao pedido" }),
      )
      await userEvent.click(
        await screen.findByRole("menuitem", { name: "Pedir um plano antes" }),
      )
      await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    }
    await askPlan()
    await expect(field()).toHaveValue("/plano Ver @")
    await userEvent.clear(field())
    await userEvent.type(field(), "/usr/bin ficou sem espaço")
    await askPlan()
    await expect(field()).toHaveValue("/plano /usr/bin ficou sem espaço")
    await userEvent.clear(field())
    await userEvent.type(field(), "/briefing{Shift>}{Enter}{/Shift}Ver")
    await askPlan()
    await expect(field()).toHaveValue("/plano \nVer")
    field().blur()
  },
}

/* Texto colado de 5.000 caracteres ou mais vira arquivo, e arquivo colado vira anexo; desfazer é tirar
   o anexo, com o `onRestore` da bandeja. */
export const LongPaste: Story = {
  name: "Colar texto longo",
  play: async ({ args }) => {
    await userEvent.click(field())
    await userEvent.paste("a".repeat(5000))
    await expect(field().value).toBe("")
    const calls = (args.onFiles as ReturnType<typeof fn>).mock.calls as [
      File[],
    ][]
    await expect(calls[0]?.[0][0]?.name).toBe("Texto colado.txt")
    const clipboard = new DataTransfer()
    clipboard.items.add(photo())
    await userEvent.paste(clipboard)
    await expect(calls[1]?.[0][0]?.name).toBe("foto-kit-1.jpg")
    await expect(field().value).toBe("")
    await userEvent.paste("Pausa o remarketing")
    await expect(field().value).toBe("Pausa o remarketing")
  },
}

/* Sem `onFiles`, um texto colado enorme continua texto e arrastar um arquivo não acende a área. */
export const WithoutFiles: Story = {
  name: "Sem anexos (colar e soltar desligados)",
  render: ({ onFiles: _, ...args }) => <Demo {...args} />,
  play: async ({ canvasElement }) => {
    await userEvent.click(field())
    await userEvent.paste("a".repeat(5000))
    await expect(field().value).toHaveLength(5000)
    await userEvent.clear(field())
    const form = canvasElement.querySelector("[data-slot=composer]") as Element
    dragWith(form, "dragenter", [photo()])
    await expect(form).not.toHaveAttribute("data-dragging")
    await expect(screen.queryByText("Solte para anexar")).toBeNull()
  },
}

/* As props do textarea chegam a ele, e o handler de quem chama roda antes: um preventDefault no Enter segura o envio. */
export const EditorProps: Story = {
  name: "Props do editor",
  args: {
    defaultValue: DRAFT,
    editorProps: {
      "aria-describedby": "composer-help",
      onKeyDown: fn((event: React.KeyboardEvent) => {
        if (event.key === "Enter") event.preventDefault()
      }),
    },
  },
  decorators: [
    (Story) => (
      <>
        <p id="composer-help" hidden>
          Enter quebra a linha nesta conversa
        </p>
        <Story />
      </>
    ),
  ],
  play: async ({ args }) => {
    await expect(field()).toHaveAccessibleDescription(
      "Enter quebra a linha nesta conversa",
    )
    await userEvent.click(field())
    await userEvent.keyboard("{Enter}")
    await expect(args.editorProps?.onKeyDown).toHaveBeenCalled()
    await expect(args.onSubmit).not.toHaveBeenCalled()
    await expect(field()).toHaveValue(DRAFT)
    field().blur()
  },
}

/* Enter na busca do seletor escolhe o primeiro modelo e não manda o rascunho do composer. */
export const SearchInside: Story = {
  name: "Buscar modelo sem enviar",
  args: { defaultValue: DRAFT, pickerModels: manyModels },
  play: async ({ args }) => {
    await userEvent.click(
      screen.getByRole("button", { name: /^Modelo e raciocínio/ }),
    )
    const search = await screen.findByRole("searchbox", {
      name: "Buscar modelo",
    })
    await userEvent.type(search, "sonnet{Enter}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await expect(args.onSubmit).not.toHaveBeenCalled()
    await expect(field()).toHaveValue(DRAFT)
    await expect(
      screen.getByRole("button", { name: /^Modelo e raciocínio/ }),
    ).toHaveAccessibleName("Modelo e raciocínio: Sonnet 4.6, médio")
  },
}

const insertApi = React.createRef<ComposerApi>()

/* O insert separa o trecho da palavra seguinte, sem dobrar o espaço de um trecho que já termina nele. */
export const InsertFromApi: Story = {
  name: "Inserir pela API",
  args: { defaultValue: "Compara com a semana passada", apiRef: insertApi },
  play: async () => {
    field().focus()
    field().setSelectionRange(8, 8)
    insertApi.current?.insert("Natal 2026 ")
    await expect(field()).toHaveValue("Compara Natal 2026 com a semana passada")
    await expect(field().selectionStart).toBe(19)
    insertApi.current?.insert("de")
    await expect(field()).toHaveValue(
      "Compara Natal 2026 de com a semana passada",
    )
    await expect(field().selectionStart).toBe(21)
    field().blur()
  },
}

/* Na conversa vazia o campo começa mais alto. */
export const Hero: Story = {
  name: "Na conversa vazia",
  args: { hero: true },
  play: async () => {
    await expect(field().getBoundingClientRect().height).toBe(88)
  },
}

/* No toque, Enter quebra a linha e o texto tem 16px (o iOS não dá zoom); ⌘↩ ou Ctrl+Enter ainda mandam. */
export const Touch: Story = {
  name: "No celular (Enter quebra a linha)",
  args: { touch: true },
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ args }) => {
    await expect(getComputedStyle(field()).fontSize).toBe("16px")
    await expect(field().offsetHeight).toBeGreaterThanOrEqual(64)
    await userEvent.click(field())
    await userEvent.keyboard("Usa a foto 2{Enter}não a 1")
    await expect(field().value).toBe("Usa a foto 2\nnão a 1")
    await expect(args.onSubmit).not.toHaveBeenCalled()
    await userEvent.keyboard("{Control>}{Enter}{/Control}")
    await expect(args.onSubmit).toHaveBeenLastCalledWith(
      "Usa a foto 2\nnão a 1",
      { now: true },
    )
    await userEvent.keyboard(DRAFT)
    field().blur()
  },
}

/* Enter durante a composição de um IME (japonês, chinês, acentos montados) confirma a palavra, não envia. */
export const Ime: Story = {
  name: "Compondo com IME",
  play: async ({ args }) => {
    await userEvent.click(field())
    await userEvent.keyboard("Pausa o remarketing")
    fireEvent.keyDown(field(), { key: "Enter", isComposing: true })
    await expect(args.onSubmit).not.toHaveBeenCalled()
    await expect(field()).toHaveValue("Pausa o remarketing")
    await userEvent.keyboard("{Enter}")
    await expect(args.onSubmit).toHaveBeenCalledWith("Pausa o remarketing", {
      now: false,
    })
  },
}
