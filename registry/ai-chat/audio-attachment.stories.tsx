import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { hydrateRoot, type Root } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test"

import {
  AudioAttachment,
  type AudioAttachmentHandle,
  AudioChip,
  AudioLimitNotice,
  AudioTimeLink,
} from "./audio-attachment"

function silentWav(seconds: number) {
  const rate = 8000
  const size = seconds * rate
  const view = new DataView(new ArrayBuffer(44 + size))
  const text = (offset: number, value: string) => {
    for (const [index, char] of [...value].entries())
      view.setUint8(offset + index, char.charCodeAt(0))
  }
  text(0, "RIFF")
  view.setUint32(4, 36 + size, true)
  text(8, "WAVEfmt ")
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, rate, true)
  view.setUint32(28, rate, true)
  view.setUint16(32, 1, true)
  view.setUint16(34, 8, true)
  text(36, "data")
  view.setUint32(40, size, true)
  new Uint8Array(view.buffer, 44).fill(128)
  return URL.createObjectURL(new Blob([view.buffer], { type: "audio/wav" }))
}

/* O play() do Chromium dos testes falha sem gesto real ou com a página ao fundo; o play simula a reprodução no próprio <audio>. */
function fakePlayback(canvasElement: HTMLElement, duration: number) {
  const audio = canvasElement.querySelector("audio")
  if (!audio) return
  let position = 0
  let timer: number | undefined
  const stop = () => {
    window.clearInterval(timer)
    timer = undefined
  }
  const tick = () => {
    if (!audio.isConnected) return stop()
    position = Math.min(duration, position + audio.playbackRate / 10)
    audio.dispatchEvent(new Event("timeupdate"))
    if (position < duration) return
    stop()
    audio.dispatchEvent(new Event("ended"))
  }
  Object.defineProperty(audio, "currentTime", {
    get: () => position,
    set: (value: number) => {
      position = value
    },
  })
  audio.play = () => {
    if (timer === undefined) {
      timer = window.setInterval(tick, 100)
      audio.dispatchEvent(new Event("play"))
    }
    return Promise.resolve()
  }
  audio.pause = () => {
    if (timer === undefined) return
    stop()
    audio.dispatchEvent(new Event("pause"))
  }
}

const peaks = (count: number, seed: number) =>
  Array.from({ length: count }, (_, index) =>
    Math.abs(
      Math.sin(index * 1.7 + seed) * Math.sin(index * 0.37 + seed * 2.3),
    ),
  ).map((peak) => 0.2 + 0.8 * peak)

const voice = {
  src: silentWav(42),
  duration: 42,
  peaks: peaks(56, 2),
  transcript: [
    { start: 0, text: "Oi, tudo bem? Aqui é a Carla, da Lumi." },
    { start: 5, text: "Vi a prévia do post do Kit Natal e gostei bastante." },
    {
      start: 18,
      text: "Queria que o post falasse do frete sem custo acima de R$ 150.",
    },
    { start: 29, text: "E, se der, que entrega em 2 dias úteis nas capitais." },
  ],
}

const player = {
  src: voice.src,
  duration: voice.duration,
  peaks: voice.peaks,
  transcript: voice.transcript,
  className: "items-end",
}

const meta = {
  title: "AI Chat/Mídia/Anexo de áudio",
  component: AudioAttachment,
  subcomponents: { AudioChip, AudioLimitNotice },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-[min(504px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AudioAttachment>

export default meta
type Story = StoryObj<typeof meta>
type ChipStory = StoryObj<typeof AudioChip>

const chipControls = {
  controls: {
    include: ["name", "status", "progress", "duration", "onRemove", "onRetry"],
  },
}

function Composer({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-2 rounded-xl bg-background p-2.5 shadow-composer">
      <div>{children}</div>
      <p className="px-1 py-0.5 text-sm text-faint-foreground">
        Peça algo ao Community manager…
      </p>
    </div>
  )
}

function Sent({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-end gap-2">
      <p className="rounded-xl bg-surface-recessed px-3.5 py-2 text-sm">
        Recado da Carla sobre o post do Natal
      </p>
      {children}
    </div>
  )
}

export const Uploading: ChipStory = {
  name: "Enviando",
  parameters: chipControls,
  args: {
    name: "audio-cliente-natal.m4a",
    status: "uploading",
    progress: 64,
    onRemove: fn(),
  },
  render: (args) => (
    <Composer>
      <AudioChip
        name={args.name}
        status={args.status}
        progress={args.progress}
        onRemove={args.onRemove}
      />
    </Composer>
  ),
  play: async ({ args, canvas }) => {
    const bar = canvas.getByRole("progressbar", {
      name: "Enviando audio-cliente-natal.m4a",
    })
    await expect(bar).toHaveAttribute("aria-valuenow", "64")
    await expect(bar).toHaveTextContent("64%")
    await userEvent.click(
      canvas.getByRole("button", { name: "Remover audio-cliente-natal.m4a" }),
    )
    await expect(args.onRemove).toHaveBeenCalledOnce()
  },
}

/* Já toca enquanto a transcrição não chega. */
export const Transcribing: Story = {
  name: "Transcrevendo",
  args: { ...player, transcript: undefined, transcribing: true },
  render: (args) => (
    <Sent>
      <AudioAttachment {...args} />
    </Sent>
  ),
  play: async ({ canvas, canvasElement }) => {
    fakePlayback(canvasElement, voice.duration)
    await expect(canvas.getByRole("status")).toHaveTextContent("Transcrevendo…")
    const toggle = canvas.getByRole("button", { name: "Tocar áudio" })
    await userEvent.click(toggle)
    await waitFor(() => expect(toggle).toHaveAccessibleName("Pausar áudio"))
    await userEvent.click(toggle)
    await waitFor(() => expect(toggle).toHaveAccessibleName("Tocar áudio"))
  },
}

/* Na onda: setas andam 5 s, Home e End vão às pontas. A velocidade gira entre 1x, 1,5x e 2x. */
export const Ready: Story = {
  name: "Pronto",
  args: { ...player, onTranscriptOpenChange: fn() },
  render: (args) => (
    <Sent>
      <AudioAttachment {...args} />
    </Sent>
  ),
  play: async ({ args, canvas, canvasElement }) => {
    fakePlayback(canvasElement, voice.duration)
    const track = canvas.getByRole("slider", { name: "Posição no áudio" })
    await expect(track).toHaveAttribute("aria-valuetext", "0:00 de 0:42")
    track.focus()
    await userEvent.keyboard("{ArrowRight}{ArrowRight}")
    await expect(track).toHaveAttribute("aria-valuenow", "10")
    await userEvent.keyboard("{ArrowLeft}")
    await expect(track).toHaveAttribute("aria-valuetext", "0:05 de 0:42")
    await userEvent.keyboard("{End}")
    await expect(track).toHaveAttribute("aria-valuenow", "42")
    await userEvent.keyboard("{Home}")
    await expect(track).toHaveAttribute("aria-valuenow", "0")
    const toggle = canvas.getByRole("button", { name: "Tocar áudio" })
    await userEvent.keyboard(" ")
    await waitFor(() => expect(toggle).toHaveAccessibleName("Pausar áudio"))
    await userEvent.keyboard(" ")
    await waitFor(() => expect(toggle).toHaveAccessibleName("Tocar áudio"))
    await waitFor(() =>
      expect(track.getBoundingClientRect().width).toBeGreaterThan(100),
    )
    const box = track.getBoundingClientRect()
    await userEvent.pointer({
      keys: "[MouseLeft]",
      target: track,
      coords: { clientX: box.left + box.width / 2, clientY: box.top + 4 },
    })
    await waitFor(() => expect(track).toHaveAttribute("aria-valuenow", "21"))
    track.focus()
    await userEvent.keyboard("{Home}")

    const speed = canvas.getByRole("button", { name: "Velocidade 1x" })
    await userEvent.click(speed)
    await expect(speed).toHaveAccessibleName("Velocidade 1,5x")
    await expect(canvasElement.querySelector("audio")?.playbackRate).toBe(1.5)
    await userEvent.click(speed)
    await expect(speed).toHaveAccessibleName("Velocidade 2x")
    await userEvent.click(speed)
    await expect(speed).toHaveAccessibleName("Velocidade 1x")

    const disclosure = canvas.getByRole("button", { name: "Transcrição" })
    await expect(disclosure).toHaveAttribute("aria-expanded", "false")
    await userEvent.click(disclosure)
    await expect(canvas.getByText(/frete sem custo/)).toBeVisible()
    await userEvent.click(disclosure)
    await expect(args.onTranscriptOpenChange).toHaveBeenLastCalledWith(false)
    await expect(canvas.queryByText(/frete sem custo/)).not.toBeInTheDocument()
  },
}

/* Dois trechos que começam no mesmo segundo são duas linhas, sem chave repetida para o React. */
export const SameSecond: Story = {
  name: "Trechos no mesmo segundo",
  args: {
    ...player,
    transcript: [
      { start: 0, text: "Oi, tudo bem?" },
      { start: 0, text: "Aqui é a Carla, da Lumi." },
      ...voice.transcript.slice(1),
    ],
  },
  render: (args) => (
    <Sent>
      <AudioAttachment {...args} />
    </Sent>
  ),
  play: async ({ canvas }) => {
    const error = spyOn(console, "error")
    try {
      await userEvent.click(canvas.getByRole("button", { name: "Transcrição" }))
      await expect(canvas.getByText("Aqui é a Carla, da Lumi.")).toBeVisible()
      const repeated = error.mock.calls.filter(([message]) =>
        String(message).includes("same key"),
      )
      await expect(repeated).toHaveLength(0)
    } finally {
      error.mockRestore()
    }
  },
}

/* A onda sem largura, como num layout que recolhe no meio do arraste: o ponteiro não leva o tempo a NaN. */
export const NoWidth: Story = {
  name: "Onda sem largura",
  args: { ...player, transcript: undefined },
  render: (args) => (
    <div className="w-0">
      <AudioAttachment {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const track = canvas.getByRole("slider", { name: "Posição no áudio" })
    await expect(track.getBoundingClientRect().width).toBe(0)
    const box = track.getBoundingClientRect()
    await userEvent.pointer({
      keys: "[MouseLeft]",
      target: track,
      coords: { clientX: box.left, clientY: box.top + 4 },
    })
    await expect(track).toHaveAttribute("aria-valuenow", "0")
    await expect(track).toHaveAttribute("aria-valuetext", "0:00 de 0:42")
  },
}

/* Sem `src` não há o que tocar: o Tocar desliga e diz o motivo, sem fingir que toca; a barra e as linhas ainda levam a um ponto. */
export const NoSource: Story = {
  name: "Sem arquivo ainda",
  args: { ...player, src: undefined, defaultTranscriptOpen: true },
  render: (args) => (
    <Sent>
      <AudioAttachment {...args} />
    </Sent>
  ),
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole("button", { name: "Tocar áudio" })
    await expect(toggle).toHaveAttribute("aria-disabled", "true")
    toggle.focus()
    await waitFor(() =>
      expect(toggle).toHaveAccessibleDescription(
        "O áudio ainda não está disponível",
      ),
    )
    await userEvent.click(canvas.getByRole("button", { name: /Vi a prévia/ }))
    const track = canvas.getByRole("slider", { name: "Posição no áudio" })
    await expect(track).toHaveAttribute("aria-valuetext", "0:05 de 0:42")
    track.focus()
    await userEvent.keyboard(" ")
    await expect(toggle).toHaveAccessibleName("Tocar áudio")
    await expect(
      canvas.getByRole("button", { name: "Velocidade 1x" }),
    ).toBeVisible()
  },
}

const brokenSrc = "data:audio/wav,nao-e-audio"

/* O arquivo que não carrega desliga o Tocar, troca a hora e a velocidade pelo aviso e para a barra e as linhas; a transcrição segue para ler. */
export const LoadError: Story = {
  name: "Áudio que não carrega",
  args: { ...player, src: brokenSrc },
  render: (args) => (
    <Sent>
      <AudioAttachment {...args} />
    </Sent>
  ),
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole("button", { name: "Tocar áudio" })
    await waitFor(() => expect(toggle).toHaveAttribute("aria-disabled", "true"))
    await expect(toggle).not.toHaveFocus()
    toggle.focus()
    await waitFor(() =>
      expect(toggle).toHaveAccessibleDescription(
        "Não deu para carregar o áudio",
      ),
    )
    await expect(canvas.getByText("Não carregou")).toBeVisible()
    await expect(canvas.queryByText("0:00 / 0:42")).toBeNull()
    await expect(
      canvas.queryByRole("button", { name: /^Velocidade/ }),
    ).toBeNull()
    const track = canvas.getByRole("slider", { name: "Posição no áudio" })
    await expect(track).toHaveAttribute("aria-disabled", "true")
    await expect(track).not.toHaveAttribute("tabindex")
    await userEvent.tab()
    await expect(track).not.toHaveFocus()
    const box = track.getBoundingClientRect()
    await userEvent.pointer({
      keys: "[MouseLeft]",
      target: track,
      coords: { clientX: box.left + box.width / 2, clientY: box.top + 4 },
    })
    await expect(track).toHaveAttribute("aria-valuenow", "0")
    await userEvent.click(canvas.getByRole("button", { name: "Transcrição" }))
    const line = canvas.getByRole("button", { name: /Vi a prévia/ })
    await expect(line).toBeVisible()
    await expect(line).toBeDisabled()
  },
}

/* No HTML do servidor, o arquivo pode falhar antes da hidratação, quando o React ainda não ouve o `error`: o Tocar desliga do mesmo jeito. */
export const LoadErrorBeforeHydration: Story = {
  name: "Áudio que falha antes da hidratação",
  args: { ...player, src: brokenSrc },
  render: () => <div data-testid="ssr" />,
  play: async ({ canvas }) => {
    const host = canvas.getByTestId("ssr")
    const errors: unknown[] = []
    let root: Root | undefined
    try {
      const tree = <AudioAttachment {...player} src={brokenSrc} />
      host.innerHTML = renderToString(tree)
      const audio = host.querySelector("audio")
      await waitFor(() => expect(audio?.error).not.toBeNull())
      root = hydrateRoot(host, tree, {
        onRecoverableError: (error) => errors.push(error),
      })
      const toggle = within(host).getByRole("button", { name: "Tocar áudio" })
      await waitFor(() =>
        expect(toggle).toHaveAttribute("aria-disabled", "true"),
      )
      await expect(errors).toEqual([])
    } finally {
      root?.unmount()
    }
  },
}

/* O erro no meio do uso tira a velocidade, a barra e as linhas do Tab: o foco que estava nelas vai ao Tocar, e o da Transcrição fica. */
export const FailsMidway: Story = {
  name: "Áudio que falha no meio",
  args: { ...player, defaultTranscriptOpen: true },
  render: (args) => (
    <Sent>
      <AudioAttachment {...args} />
    </Sent>
  ),
  play: async ({ canvas, canvasElement }) => {
    const audio = canvasElement.querySelector("audio") as HTMLAudioElement
    await waitFor(() => expect(audio.readyState).toBeGreaterThan(0))
    const toggle = canvas.getByRole("button", { name: "Tocar áudio" })
    const failFrom = async (target: HTMLElement) => {
      target.focus()
      audio.dispatchEvent(new Event("error"))
      await waitFor(() =>
        expect(toggle).toHaveAttribute("aria-disabled", "true"),
      )
      const landed = document.activeElement
      audio.dispatchEvent(new Event("loadstart"))
      await waitFor(() =>
        expect(toggle).not.toHaveAttribute("aria-disabled", "true"),
      )
      return landed
    }
    const speed = canvas.getByRole("button", { name: /^Velocidade/ })
    await expect(await failFrom(speed)).toBe(toggle)
    const track = canvas.getByRole("slider", { name: "Posição no áudio" })
    await expect(await failFrom(track)).toBe(toggle)
    const line = canvas.getByRole("button", { name: /Vi a prévia/ })
    await expect(await failFrom(line)).toBe(toggle)
    const trigger = canvas.getByRole("button", { name: "Transcrição" })
    await expect(await failFrom(trigger)).toBe(trigger)
    trigger.blur()
  },
}

/* O "0:18" da resposta leva o player ao trecho e toca; a linha do trecho fica acesa. */
export const Playing: Story = {
  name: "Tocando",
  args: { ...player, defaultTranscriptOpen: true, defaultSpeed: 1.5 },
  render: function Render(args) {
    const player = React.useRef<AudioAttachmentHandle>(null)
    return (
      <div className="grid gap-4">
        <Sent>
          <AudioAttachment {...args} ref={player} />
        </Sent>
        <p className="text-sm leading-[22px]">
          A Carla pede o frete sem custo acima de R$ 150 (em{" "}
          <AudioTimeLink
            seconds={18}
            onSeek={(seconds) => player.current?.seek(seconds, { play: true })}
          />
          ). Quer que eu ajuste a legenda?
        </p>
      </div>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    fakePlayback(canvasElement, voice.duration)
    const track = canvas.getByRole("slider", { name: "Posição no áudio" })
    const line = canvas.getByRole("button", { name: /Vi a prévia/ })
    await userEvent.click(line)
    await waitFor(() => expect(line).toHaveAttribute("aria-current", "true"))
    const now = Number(track.getAttribute("aria-valuenow"))
    await expect(now >= 5 && now < 18).toBe(true)
    await userEvent.click(
      canvas.getByRole("button", { name: "Ouvir a partir de 0:18" }),
    )
    const toggle = canvas.getByRole("button", { name: /áudio$/ })
    await waitFor(() => expect(toggle).toHaveAccessibleName("Pausar áudio"))
    await waitFor(
      () =>
        expect(Number(track.getAttribute("aria-valuenow"))).toBeGreaterThan(18),
      { timeout: 4000 },
    )
    await expect(
      canvas.getByRole("button", { name: /frete sem custo/ }),
    ).toHaveAttribute("aria-current", "true")
    await expect(
      canvas.getByRole("button", { name: "Velocidade 1,5x" }),
    ).toBeVisible()
  },
}

/* O app troca o estado: a nova tentativa volta a enviar e, aqui, falha de novo. O foco vai para Remover. */
export const Failed: ChipStory = {
  name: "Falhou",
  parameters: chipControls,
  args: {
    name: "audio-cliente-natal.m4a",
    status: "failed",
    onRetry: fn(),
    onRemove: fn(),
  },
  render: function Render(args) {
    const [status, setStatus] = React.useState(args.status)
    return (
      <Composer>
        <AudioChip
          name={args.name}
          status={status}
          onRetry={() => {
            args.onRetry?.()
            setStatus("uploading")
            window.setTimeout(() => setStatus("failed"), 300)
          }}
          onRemove={args.onRemove}
        />
      </Composer>
    )
  },
  play: async ({ args, canvas, canvasElement }) => {
    const chip = canvasElement.querySelector("[data-slot=audio-chip]")
    await expect(chip).toHaveAttribute("data-status", "failed")
    await expect(canvas.getByText("Não enviou")).toBeVisible()
    await waitFor(() =>
      expect(canvas.getByRole("status")).toHaveTextContent(
        "audio-cliente-natal.m4a não foi enviado",
      ),
    )
    await userEvent.click(
      canvas.getByRole("button", {
        name: "Tentar de novo o envio de audio-cliente-natal.m4a",
      }),
    )
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await expect(chip).toHaveAttribute("data-status", "uploading")
    const remove = canvas.getByRole("button", {
      name: "Remover audio-cliente-natal.m4a",
    })
    await expect(remove).toHaveFocus()
    await waitFor(() => expect(chip).toHaveAttribute("data-status", "failed"))
    remove.blur()
  },
}

/* Pronto para enviar: a onda do áudio, o nome e a duração; Remover tira o chip. */
export const ChipReady: ChipStory = {
  name: "Pronto no composer (chip com onda)",
  parameters: chipControls,
  args: {
    name: "audio-cliente-natal.m4a",
    duration: 42,
    peaks: peaks(20, 2),
    onRemove: fn(),
  },
  render: (args) => (
    <Composer>
      <AudioChip {...args} />
    </Composer>
  ),
  play: async ({ args, canvas, canvasElement }) => {
    const chip = canvasElement.querySelector("[data-slot=audio-chip]")
    await expect(chip).toHaveAttribute("data-status", "ready")
    const wave = chip?.querySelector("[aria-hidden=true]")
    await expect(wave?.children).toHaveLength(20)
    await expect(canvas.getByText("0:42")).toBeVisible()
    await expect(canvas.getByTitle("audio-cliente-natal.m4a")).toBeVisible()
    await expect(chip?.querySelector(".tabler-icon-alert-triangle")).toBeNull()
    await userEvent.click(
      canvas.getByRole("button", { name: "Remover audio-cliente-natal.m4a" }),
    )
    await expect(args.onRemove).toHaveBeenCalledOnce()
  },
}

/* Acima de 10 min o chip fica âmbar e a linha de baixo diz o que fazer, em palavra e não só em cor. */
export const TooLong: ChipStory = {
  name: "Longo demais",
  parameters: chipControls,
  args: {
    name: "reuniao-briefing.m4a",
    duration: 872,
    peaks: peaks(20, 3),
    onRemove: fn(),
  },
  render: (args) => (
    <div className="grid gap-2">
      <Composer>
        <AudioChip {...args} />
      </Composer>
      <AudioLimitNotice duration={args.duration ?? 0} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("14:32")).toBeVisible()
    await expect(
      canvas.getByText(", acima do limite de 10 min", { exact: false }),
    ).toHaveClass("sr-only")
    await expect(
      canvasElement.querySelector("[data-slot=audio-chip]"),
    ).toHaveAttribute("data-status", "too-long")
    await expect(
      canvas.getByText(/Áudio de até 10 min. Este tem 14:32/),
    ).toBeVisible()
  },
}
