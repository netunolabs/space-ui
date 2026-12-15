import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { CollapsibleComposer, CompactComposer } from "./compact-composer"
import { Composer } from "./composer"
import { ComposerMenu } from "./composer-menu"
import { type ModelEffort, type ModelOption, ModelPicker } from "./model-picker"
import { SendButton } from "./send-button"
import { RecordingBar, VoiceButton } from "./voice-recorder"

const LABEL = "Mensagem para Mídia paga"
const PLACEHOLDER = "Peça algo à Mídia paga. Use @ para citar campanhas e posts"
const SHORT = "Pergunte algo à Mídia paga"
const DRAFT =
  "Pausa os anúncios com CPA acima de R$ 30 e me mostra o que sobrou."

const models: ModelOption[] = [
  { value: "opus-5.5", name: "Opus 5.5" },
  { value: "sonnet-4.6", name: "Sonnet 4.6" },
]

const levels = Array.from({ length: 140 }, (_, index) => {
  const voice = Math.abs(Math.sin(index * 0.7) * Math.sin(index * 0.19))
  return index % 29 < 3 ? 0.05 : 0.2 + voice * 0.8
})

type DemoProps = {
  draft?: string
  conversation?: string
  defaultCollapsed?: boolean
  auto?: boolean
  touch?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
}

/* O rascunho e o modelo moram aqui: os dois modos se trocam por inteiro e não guardam estado. */
function Demo({ draft = "", touch, ...props }: DemoProps) {
  const [text, setText] = React.useState(draft)
  const [model, setModel] = React.useState("opus-5.5")
  const [effort, setEffort] = React.useState<ModelEffort>("medium")
  const hasDraft = text.trim() !== ""
  return (
    <CollapsibleComposer
      touch={touch}
      {...props}
      expanded={({ collapse }) => (
        <Composer
          label={LABEL}
          placeholder={PLACEHOLDER}
          value={text}
          onValueChange={setText}
          onCollapse={touch ? undefined : collapse}
          shortcut={null}
          touch={touch}
          start={
            <>
              <ComposerMenu touch={touch} />
              <ModelPicker
                models={models}
                value={model}
                onValueChange={setModel}
                effort={effort}
                onEffortChange={setEffort}
                touch={touch}
              />
            </>
          }
          end={
            <>
              <VoiceButton touch={touch} />
              <SendButton hasDraft={hasDraft} touch={touch} />
            </>
          }
        />
      )}
      compact={({ expand }) => (
        <CompactComposer
          label={LABEL}
          placeholder={SHORT}
          value={text}
          onValueChange={setText}
          onExpand={expand}
          touch={touch}
          end={
            touch && !hasDraft ? (
              <VoiceButton primary touch />
            ) : (
              <>
                <VoiceButton touch={touch} />
                <SendButton hasDraft={hasDraft} touch={touch} />
              </>
            )
          }
        />
      )}
    />
  )
}

const meta = {
  title: "AI Chat/Composer/Composer compacto",
  subcomponents: { CollapsibleComposer, CompactComposer },
  tags: ["autodocs"],
  args: { onCollapsedChange: fn() },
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

const textarea = () => screen.queryByRole("textbox", { name: LABEL })
const isCompact = (canvasElement: HTMLElement) =>
  canvasElement
    .querySelector("[data-slot=collapsible-composer]")
    ?.hasAttribute("data-compact")

/* A captura sai depois que a troca termina de animar. */
const settle = () =>
  waitFor(() => {
    const running = document
      .getAnimations()
      .filter(
        (motion) =>
          motion.playState === "running" &&
          motion.effect?.getTiming().iterations !== Infinity,
      )
    expect(running).toHaveLength(0)
  })

/* O "Recolher" troca pelo compacto e leva o foco ao campo dele, sem abrir de novo; o clique abre. */
export const Open: Story = {
  name: "Aberto",
  play: async ({ args, canvasElement }) => {
    const collapse = screen.getByRole("button", { name: "Recolher" })
    await expect(collapse).toHaveAttribute("aria-expanded", "true")
    await userEvent.click(collapse)
    await expect(args.onCollapsedChange).toHaveBeenLastCalledWith(true)
    await waitFor(() => expect(isCompact(canvasElement)).toBe(true))
    const field = screen.getByRole("textbox", { name: LABEL })
    await expect(field.tagName).toBe("INPUT")
    await waitFor(() => expect(field).toHaveFocus())
    await expect(isCompact(canvasElement)).toBe(true)
    await settle()
    await userEvent.click(field)
    await expect(args.onCollapsedChange).toHaveBeenLastCalledWith(false)
    await waitFor(() => expect(textarea()?.tagName).toBe("TEXTAREA"))
    await waitFor(() => expect(textarea()).toHaveFocus())
    await userEvent.click(document.body)
    await settle()
  },
}

/* O rascunho continua no compacto; apertar o microfone ou o enviar não abre o composer. */
export const CollapsedByPerson: Story = {
  name: "Recolhido pela pessoa",
  args: { defaultCollapsed: true, draft: DRAFT },
  play: async ({ args, canvasElement }) => {
    await expect(isCompact(canvasElement)).toBe(true)
    await expect(screen.getByRole("textbox", { name: LABEL })).toHaveValue(
      DRAFT,
    )
    await userEvent.click(screen.getByRole("button", { name: "Ditar" }))
    await expect(isCompact(canvasElement)).toBe(true)
    await expect(screen.getByRole("button", { name: "Enviar" })).toBeEnabled()
    await expect(args.onCollapsedChange).not.toHaveBeenCalled()
  },
}

/* No celular, sem foco, a pílula de 56px com o microfone; o toque espera o teclado subir (até 350 ms) para abrir. */
export const MobileIdle: Story = {
  name: "Compacto no celular sem foco",
  args: { touch: true },
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    await expect(isCompact(canvasElement)).toBe(true)
    const pill = canvasElement.querySelector<HTMLElement>(
      "[data-slot=compact-composer]",
    )
    await expect(pill?.offsetHeight).toBe(56)
    const mic = screen.getByRole("button", { name: "Ditar" })
    await expect(mic).toHaveAttribute("data-variant", "default")
    await userEvent.click(screen.getByRole("textbox", { name: LABEL }))
    await expect(isCompact(canvasElement)).toBe(true)
    await waitFor(() => expect(textarea()?.tagName).toBe("TEXTAREA"))
    await waitFor(() => expect(textarea()).toHaveFocus())
    await userEvent.click(document.body)
    await waitFor(() => expect(isCompact(canvasElement)).toBe(true))
    await settle()
  },
}

/* Com até 480px compacta sozinho; o foco abre, e sair do composer volta ao compacto. */
export const Narrow: Story = {
  name: "Compacto por falta de espaço",
  decorators: [
    (Story) => (
      <div className="w-[480px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ args, canvasElement }) => {
    await expect(isCompact(canvasElement)).toBe(true)
    await userEvent.tab()
    await waitFor(() => expect(textarea()?.tagName).toBe("TEXTAREA"))
    await waitFor(() => expect(textarea()).toHaveFocus())
    await userEvent.keyboard("Oi")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(isCompact(canvasElement)).toBe(true))
    await expect(screen.getByRole("textbox", { name: LABEL })).toHaveValue("Oi")
    await expect(args.onCollapsedChange).not.toHaveBeenCalled()
    await userEvent.tab()
    await waitFor(() => expect(textarea()).toHaveFocus())
    await userEvent.clear(textarea() as HTMLElement)
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(isCompact(canvasElement)).toBe(true))
    await settle()
  },
}

/* Uma tela de até 416px de altura (o celular deitado) também compacta, mesmo com largura de sobra. */
export const Short: Story = {
  name: "Compacto em tela baixa",
  play: async ({ canvasElement }) => {
    await expect(isCompact(canvasElement)).toBe(false)
    const original = Object.getOwnPropertyDescriptor(window, "innerHeight")
    try {
      Object.defineProperty(window, "innerHeight", {
        configurable: true,
        value: 400,
      })
      window.dispatchEvent(new Event("resize"))
      await waitFor(() => expect(isCompact(canvasElement)).toBe(true))
    } finally {
      if (original) Object.defineProperty(window, "innerHeight", original)
    }
    await settle()
  },
}

function ConversationDemo(props: DemoProps) {
  const [conversation, setConversation] = React.useState(1)
  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        className="self-start rounded-md px-2 py-1 text-sm text-muted-foreground ring-1 ring-border"
        onClick={() => setConversation((current) => current + 1)}
      >
        Nova conversa
      </button>
      <Demo {...props} conversation={String(conversation)} />
    </div>
  )
}

/* O recolhido vale para a conversa: abrir outra traz o composer inteiro de volta. */
export const NewConversation: Story = {
  name: "Conversa nova reabre",
  args: { defaultCollapsed: true },
  render: (args) => <ConversationDemo {...args} />,
  play: async ({ args, canvasElement }) => {
    await expect(isCompact(canvasElement)).toBe(true)
    await userEvent.click(screen.getByRole("button", { name: "Nova conversa" }))
    await waitFor(() => expect(isCompact(canvasElement)).toBe(false))
    await expect(args.onCollapsedChange).toHaveBeenLastCalledWith(false)
    await settle()
  },
}

type RecordingArgs = { onCancel?: () => void; onStop?: () => void }

/* A barra de gravação cobre a linha inteira; o campo embaixo fica inerte e Esc cancela. */
export const Recording: StoryObj<RecordingArgs> = {
  name: "Gravando no modo compacto",
  args: { onCancel: fn(), onStop: fn() },
  render: (args) => (
    <CompactComposer
      label={LABEL}
      placeholder={SHORT}
      end={<SendButton hasDraft={false} />}
      overlay={
        <RecordingBar
          levels={levels}
          elapsed={38}
          onCancel={args.onCancel}
          onStop={args.onStop}
          className="rounded-xl px-3"
        />
      }
    />
  ),
  play: async ({ args, canvas }) => {
    const bar = canvas.getByRole("group", { name: "Gravação" })
    await waitFor(() => expect(within(bar).getByText("0:38")).toBeVisible())
    await expect(await within(bar).findByText("Gravando")).toBeInTheDocument()
    await expect(canvas.getByRole("textbox", { name: LABEL })).toHaveAttribute(
      "inert",
    )
    within(bar).getByRole("button", { name: "Parar e pôr no rascunho" }).focus()
    await userEvent.keyboard("{Escape}")
    await expect(args.onCancel).toHaveBeenCalledOnce()
    await userEvent.click(
      within(bar).getByRole("button", { name: "Parar e pôr no rascunho" }),
    )
    await expect(args.onStop).toHaveBeenCalledOnce()
    await settle()
  },
}

type TouchArgs = { onExpand?: () => void }

const pause = (ms: number) => new Promise((done) => window.setTimeout(done, ms))

/* No toque, sair do campo antes do teclado subir desiste de abrir; as teclas da espera não abrem de novo. */
export const TouchLeavesEarly: StoryObj<TouchArgs> = {
  name: "Toque que sai antes do teclado",
  args: { onExpand: fn() },
  render: (args) => (
    <CompactComposer
      label={LABEL}
      placeholder={SHORT}
      touch
      onExpand={args.onExpand}
    />
  ),
  play: async ({ args, canvas }) => {
    const field = canvas.getByRole("textbox", { name: LABEL })
    field.focus()
    field.blur()
    await pause(450)
    await expect(args.onExpand).not.toHaveBeenCalled()
    field.focus()
    await userEvent.keyboard("abc")
    await waitFor(() => expect(args.onExpand).toHaveBeenCalledOnce())
    await pause(450)
    await expect(args.onExpand).toHaveBeenCalledOnce()
  },
}

function RecordingThenTap({ onExpand }: TouchArgs) {
  const [recording, setRecording] = React.useState(true)
  return (
    <CompactComposer
      label={LABEL}
      placeholder={SHORT}
      touch
      onExpand={onExpand}
      overlay={
        recording && (
          <button type="button" onClick={() => setRecording(false)}>
            Parar
          </button>
        )
      }
    />
  )
}

/* A gravação acaba e devolve o foco ao campo sem abrir; o toque seguinte nele abre, como o primeiro. */
export const TouchPressFocused: StoryObj<TouchArgs> = {
  name: "Toque no campo que já tem o foco",
  args: { onExpand: fn() },
  render: (args) => <RecordingThenTap {...args} />,
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Parar" }))
    const field = canvas.getByRole("textbox", { name: LABEL })
    await waitFor(() => expect(field).toHaveFocus())
    await pause(450)
    await expect(args.onExpand).not.toHaveBeenCalled()
    await userEvent.pointer({ keys: "[MouseLeft]", target: field })
    await waitFor(() => expect(args.onExpand).toHaveBeenCalledOnce())
    field.blur()
  },
}

type PointerArgs = { onPointerDown?: (event: React.PointerEvent) => void }

/* O onPointerDown do app roda junto: o clique na moldura continua levando o foco ao campo. */
export const OwnPointerDown: StoryObj<PointerArgs> = {
  name: "Com onPointerDown do app",
  args: { onPointerDown: fn() },
  render: (args) => (
    <CompactComposer
      label={LABEL}
      placeholder={SHORT}
      onPointerDown={args.onPointerDown}
    />
  ),
  play: async ({ args, canvasElement, canvas }) => {
    const pill = canvasElement.querySelector(
      "[data-slot=compact-composer]",
    ) as HTMLElement
    await userEvent.pointer({ keys: "[MouseLeft]", target: pill })
    await expect(args.onPointerDown).toHaveBeenCalledOnce()
    await expect(canvas.getByRole("textbox", { name: LABEL })).toHaveFocus()
    canvas.getByRole("textbox", { name: LABEL }).blur()
  },
}
