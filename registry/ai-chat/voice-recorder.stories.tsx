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

import { Toaster } from "@/components/ui/toast"

import { Composer } from "./composer"
import { ComposerMenu } from "./composer-menu"
import { type ModelOption, ModelPicker } from "./model-picker"
import { SendButton } from "./send-button"
import {
  RecordingBar,
  type RecordingState,
  TranscriptionError,
  VoiceButton,
  type VoiceButtonProps,
} from "./voice-recorder"

const LABEL = "Mensagem para Mídia paga"
const PLACEHOLDER = "Peça algo à Mídia paga. Use @ para citar campanhas e posts"

const models: ModelOption[] = [
  { value: "opus-5.5", name: "Opus 5.5" },
  { value: "sonnet-4.6", name: "Sonnet 4.6" },
]

/* Níveis fixos para a captura não mudar; no app eles vêm do microfone a cada quadro. */
const levels = Array.from({ length: 140 }, (_, index) => {
  const voice = Math.abs(Math.sin(index * 0.9) * Math.sin(index * 0.23))
  return index % 23 < 4 ? 0.05 : 0.18 + voice * 0.82
})

type DemoArgs = VoiceButtonProps & {
  onCancel?: () => void
  onStop?: () => void
  onSend?: () => void
  onRetry?: () => void
  onDownload?: () => void
  onDiscard?: () => void
  autoFocus?: boolean
}

/* Na página de docs as barras montam juntas: nenhuma toma o foco, senão a página rola até a última. */
const barFocus = (args: DemoArgs, { viewMode }: { viewMode: string }) =>
  args.autoFocus ?? viewMode !== "docs"

const voiceArgs = ({
  status,
  warning,
  primary,
  touch,
  onStart,
  onPreferences,
}: DemoArgs) => ({ status, warning, primary, touch, onStart, onPreferences })

type FrameProps = {
  end: React.ReactNode
  overlay?: React.ReactNode
  notice?: React.ReactNode
  touch?: boolean
}

/* O microfone no lugar dele: na linha de ações do composer, ao lado do enviar. */
function Frame({ end, overlay, notice, touch }: FrameProps) {
  return (
    <Composer
      label={LABEL}
      placeholder={touch ? "Peça algo à Mídia paga" : PLACEHOLDER}
      shortcut={null}
      touch={touch}
      onCollapse={touch ? undefined : () => {}}
      start={
        <>
          <ComposerMenu touch={touch} />
          <ModelPicker models={models} touch={touch} />
        </>
      }
      end={end}
      overlay={overlay}
      notice={notice}
    />
  )
}

const meta = {
  title: "AI Chat/Composer/Microfone e gravação",
  component: VoiceButton,
  tags: ["autodocs"],
  args: {
    onStart: fn(),
    onPreferences: fn(),
    onCancel: fn(),
    onStop: fn(),
    onSend: fn(),
    onRetry: fn(),
    onDownload: fn(),
    onDiscard: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[min(728px,calc(100vw-2rem))] pt-20 pb-6">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <Frame
      end={
        <>
          <VoiceButton {...voiceArgs(args)} />
          <SendButton hasDraft={false} />
        </>
      }
    />
  ),
} satisfies Meta<DemoArgs>

export default meta
type Story = StoryObj<typeof meta>

const mic = () => screen.getByRole("button", { name: "Ditar" })

const tooltipSays = async (text: string) => {
  const tip = await screen.findByRole("tooltip", { name: text })
  await waitFor(() => expect(tip).toBeVisible())
}

const liveRegion = (canvasElement: HTMLElement) =>
  canvasElement.querySelector("[data-slot=composer-live]") as HTMLElement

/* Clicar começa a ditar; o botão direito e Shift+F10 abrem as preferências do microfone. */
export const Idle: Story = {
  name: "Parado",
  play: async ({ args }) => {
    await expect(mic()).toHaveAttribute("data-slot", "voice-button")
    await userEvent.click(mic())
    await expect(args.onStart).toHaveBeenCalledOnce()
    fireEvent.contextMenu(mic())
    await expect(args.onPreferences).toHaveBeenCalledOnce()
    mic().focus()
    await userEvent.keyboard("{Shift>}{F10}{/Shift}")
    await expect(args.onPreferences).toHaveBeenCalledTimes(2)
    mic().blur()
    await userEvent.unhover(mic())
    await userEvent.hover(mic())
    await tooltipSays("Ditar · botão direito para escolher o microfone")
  },
}

/* Desligado sem sair do Tab: a dica diz por quê, e o clique não faz nada. */
export const Unsupported: Story = {
  name: "Sem suporte (desabilitado)",
  args: { status: "unsupported" },
  play: async ({ args }) => {
    await expect(mic()).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(mic())
    fireEvent.contextMenu(mic())
    await expect(args.onStart).not.toHaveBeenCalled()
    await expect(args.onPreferences).not.toHaveBeenCalled()
    await userEvent.unhover(mic())
    await userEvent.hover(mic())
    await tooltipSays("O navegador não deixa usar o microfone aqui")
  },
}

/* O selo de alerta fica no canto; a dica aparece no foco pelo teclado, e ditar continua possível. */
export const Warning: Story = {
  name: "Aviso (nenhum áudio)",
  args: { status: "warning" },
  play: async ({ args }) => {
    mic().focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onStart).toHaveBeenCalledOnce()
    screen.getByRole("button", { name: "Enviar" }).focus()
    await userEvent.tab({ shift: true })
    await expect(mic()).toHaveFocus()
    await tooltipSays("Não ouvimos nada no último ditado. Confira o microfone")
  },
}

const recordingRender =
  (state: RecordingState, elapsed: number) =>
  (args: DemoArgs, context: { viewMode: string }) => (
    <Frame
      end={
        <>
          <VoiceButton {...voiceArgs(args)} />
          <SendButton hasDraft={false} />
        </>
      }
      overlay={
        <RecordingBar
          state={state}
          levels={levels}
          elapsed={elapsed}
          autoFocus={barFocus(args, context)}
          onCancel={args.onCancel}
          onStop={args.onStop}
          onSend={args.onSend}
        />
      }
    />
  )

/* A barra cobre as ações, que ficam inertes; Esc cancela, parar põe no rascunho, a seta envia. */
export const Recording: Story = {
  name: "Gravando (onda ao vivo)",
  render: recordingRender("recording", 43),
  play: async ({ args, canvasElement }) => {
    const bar = screen.getByRole("group", { name: "Gravação" })
    await waitFor(() => expect(within(bar).getByText("0:43")).toBeVisible())
    await waitFor(() =>
      expect(liveRegion(canvasElement)).toHaveTextContent("Gravando"),
    )
    await expect(mic().closest("[inert]")).not.toBeNull()
    const stop = within(bar).getByRole("button", {
      name: "Parar e pôr no rascunho",
    })
    await waitFor(() => expect(stop).toHaveFocus())
    await userEvent.keyboard("{Escape}")
    await expect(args.onCancel).toHaveBeenCalledOnce()
    await userEvent.click(stop)
    await expect(args.onStop).toHaveBeenCalledOnce()
    await userEvent.click(within(bar).getByRole("button", { name: "Enviar" }))
    await expect(args.onSend).toHaveBeenCalledOnce()
    await userEvent.click(
      within(bar).getByRole("button", { name: "Cancelar gravação" }),
    )
    await expect(args.onCancel).toHaveBeenCalledTimes(2)
    stop.blur()
  },
}

/* A barra que já nasce gravando (estado restaurado) com autoFocus={false} deixa o foco no editor, também quando passa a transcrever. */
export const RestoredRecording: Story = {
  name: "Já gravando, sem tomar o foco",
  args: { autoFocus: false },
  render: function Render(args) {
    const [state, setState] = React.useState<RecordingState>("recording")
    return (
      <Frame
        end={
          <>
            <VoiceButton {...voiceArgs(args)} />
            <SendButton hasDraft={false} />
          </>
        }
        overlay={
          <RecordingBar
            state={state}
            levels={levels}
            elapsed={43}
            autoFocus={args.autoFocus}
            onCancel={args.onCancel}
            onStop={() => {
              args.onStop?.()
              setState("transcribing")
            }}
          />
        }
      />
    )
  },
  play: async ({ args }) => {
    const bar = screen.getByRole("group", { name: "Gravação" })
    await waitFor(() => expect(within(bar).getByText("0:43")).toBeVisible())
    await expect(bar).not.toContainElement(
      document.activeElement as HTMLElement | null,
    )
    const editor = screen.getByRole("textbox", { name: LABEL })
    await userEvent.click(editor)
    await userEvent.click(
      within(bar).getByRole("button", { name: "Parar e pôr no rascunho" }),
    )
    await expect(args.onStop).toHaveBeenCalledOnce()
    await expect(
      within(bar).getByRole("button", {
        name: "Transcrevendo para o rascunho",
      }),
    ).toHaveAttribute("aria-busy", "true")
    await expect(editor).toHaveFocus()
    await userEvent.unhover(bar)
  },
}

/* Menos de 1 s não vira texto: avisa num toast e cancela. */
export const TooShort: Story = {
  name: "Gravação curta demais",
  decorators: [
    (Story) => (
      <>
        <Story />
        <Toaster />
      </>
    ),
  ],
  render: recordingRender("recording", 0.6),
  play: async ({ args }) => {
    await userEvent.click(
      screen.getByRole("button", { name: "Parar e pôr no rascunho" }),
    )
    await expect(args.onStop).not.toHaveBeenCalled()
    await expect(args.onCancel).toHaveBeenCalledOnce()
    await waitFor(() => {
      const shown = screen.getAllByText("Gravação curta demais (mínimo 1 s)")
      expect(
        shown.some((node) => node.checkVisibility({ opacityProperty: true })),
      ).toBe(true)
    })
  },
}

/* A captura sai depois que a barra termina de entrar (o `both` a mantém na lista, já parada). */
const settled = (element: Element) =>
  waitFor(() =>
    expect(
      element
        .getAnimations()
        .filter((motion) => motion.playState === "running"),
    ).toHaveLength(0),
  )

/* A onda congela sob o brilho; parar gira, enviar espera e o foco vai para o cancelar. */
export const TranscribingToDraft: Story = {
  name: "Transcrevendo para o rascunho",
  render: recordingRender("transcribing", 14),
  play: async ({ args, canvasElement }) => {
    const bar = screen.getByRole("group", { name: "Gravação" })
    const stop = within(bar).getByRole("button", {
      name: "Transcrevendo para o rascunho",
    })
    await expect(stop).toHaveAttribute("aria-busy", "true")
    const cancel = within(bar).getByRole("button", {
      name: "Cancelar transcrição",
    })
    await waitFor(() => expect(cancel).toHaveFocus())
    const send = within(bar).getByRole("button", { name: "Enviar" })
    await expect(send).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(send)
    await expect(args.onSend).not.toHaveBeenCalled()
    await userEvent.unhover(send)
    await waitFor(() =>
      expect(liveRegion(canvasElement)).toHaveTextContent("Transcrevendo"),
    )
    await userEvent.click(cancel)
    await expect(args.onCancel).toHaveBeenCalledOnce()
    await userEvent.unhover(cancel)
    cancel.blur()
  },
}

export const TranscribingToSend: Story = {
  name: "Transcrevendo para enviar",
  render: recordingRender("sending", 14),
  play: async ({ args }) => {
    const bar = screen.getByRole("group", { name: "Gravação" })
    await expect(
      within(bar).getByRole("button", { name: "Transcrevendo para enviar" }),
    ).toHaveAttribute("aria-busy", "true")
    const stop = within(bar).getByRole("button", {
      name: "Parar e pôr no rascunho",
    })
    await expect(stop).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(stop)
    await expect(args.onStop).not.toHaveBeenCalled()
    await userEvent.unhover(stop)
    await settled(bar)
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* A gravação fica guardada acima do editor: tentar de novo, baixar o áudio ou descartar. */
export const Failed: Story = {
  name: "Transcrição falhou (gravação guardada)",
  render: (args) => (
    <Frame
      end={
        <>
          <VoiceButton {...voiceArgs(args)} />
          <SendButton hasDraft={false} />
        </>
      }
      notice={
        <TranscriptionError
          reason="rede instável"
          onRetry={args.onRetry}
          onDownload={args.onDownload}
          onDiscard={args.onDiscard}
        />
      }
    />
  ),
  play: async ({ args, canvas }) => {
    const alert = canvas.getByRole("alert")
    await expect(alert).toHaveTextContent(
      "Não deu para transcrever · rede instável",
    )
    const retry = within(alert).getByRole("button", { name: "Tentar de novo" })
    await userEvent.click(retry)
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await userEvent.click(
      within(alert).getByRole("button", { name: "Baixar o áudio" }),
    )
    await expect(args.onDownload).toHaveBeenCalledOnce()
    const discard = within(alert).getByRole("button", {
      name: "Descartar a gravação",
    })
    await userEvent.click(discard)
    await expect(args.onDiscard).toHaveBeenCalledOnce()
    await userEvent.unhover(discard)
    discard.blur()
  },
}

/* No celular, com o rascunho vazio, o microfone toma o lugar do enviar: Aurora, 40px. */
export const MobilePrimary: Story = {
  name: "Principal no celular (rascunho vazio)",
  args: { primary: true, touch: true },
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  render: (args) => <Frame touch end={<VoiceButton {...voiceArgs(args)} />} />,
  play: async ({ args, canvasElement }) => {
    const button = mic()
    await expect(button.getBoundingClientRect().width).toBe(40)
    await expect(button).toHaveAttribute("data-variant", "default")
    const box = canvasElement.querySelector("[data-slot=composer]") as Element
    await expect(box.getBoundingClientRect().height).toBe(116)
    await userEvent.click(button)
    await expect(args.onStart).toHaveBeenCalledOnce()
    await expect(screen.queryByRole("button", { name: "Enviar" })).toBeNull()
  },
}

type DictationArgs = Pick<DemoArgs, "onCancel" | "onStop">

/* O app liga a barra pelo estado: Esc cancela até com o foco no editor, e o foco volta ao editor. */
function Dictation({ onCancel, onStop }: DictationArgs) {
  const [recording, setRecording] = React.useState(false)
  return (
    <Frame
      end={
        <>
          <VoiceButton onStart={() => setRecording(true)} />
          <SendButton hasDraft={false} />
        </>
      }
      overlay={
        recording && (
          <RecordingBar
            levels={levels}
            elapsed={12}
            onCancel={() => {
              onCancel?.()
              setRecording(false)
            }}
            onStop={() => {
              onStop?.()
              setRecording(false)
            }}
          />
        )
      }
    />
  )
}

export const Dictate: Story = {
  name: "Ditar pelo composer",
  render: (args) => <Dictation onCancel={args.onCancel} onStop={args.onStop} />,
  play: async ({ args }) => {
    const editor = screen.getByRole("textbox", { name: LABEL })
    await userEvent.click(editor)
    await userEvent.click(mic())
    const bar = await screen.findByRole("group", { name: "Gravação" })
    const stop = within(bar).getByRole("button", {
      name: "Parar e pôr no rascunho",
    })
    await waitFor(() => expect(stop).toHaveFocus())
    await userEvent.click(editor)
    await userEvent.keyboard("{Escape}")
    await expect(args.onCancel).toHaveBeenCalledOnce()
    await waitFor(() =>
      expect(screen.queryByRole("group", { name: "Gravação" })).toBeNull(),
    )
    await expect(editor).toHaveFocus()
    await userEvent.click(mic())
    await userEvent.click(
      await screen.findByRole("button", { name: "Parar e pôr no rascunho" }),
    )
    await expect(args.onStop).toHaveBeenCalledOnce()
    await waitFor(() => expect(editor).toHaveFocus())
  },
}
