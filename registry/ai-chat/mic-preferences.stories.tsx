import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconMicrophone } from "@tabler/icons-react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { IconAction } from "./icon-action"
import { type MicDevice, MicPreferences } from "./mic-preferences"
import { VoiceButton } from "./voice-recorder"

const devices: MicDevice[] = [
  { id: "default", label: "Padrão do sistema", kind: "system" },
  { id: "macbook", label: "Microfone do MacBook", kind: "microphone" },
  { id: "airpods", label: "AirPods da Ana", kind: "headset" },
]

const levels = Array.from({ length: 52 }, (_, index) =>
  Math.min(
    1,
    0.15 + Math.abs(Math.sin(index * 0.55)) * (0.3 + (index % 7) / 9),
  ),
)

const meta = {
  title: "AI Chat/Composer/Preferências do microfone",
  component: MicPreferences,
  tags: ["autodocs"],
  args: {
    devices,
    defaultValue: "airpods",
    status: "listening",
    levels,
    onValueChange: fn(),
    onOpenChange: fn(),
    children: (
      <IconAction label="Gravar mensagem de voz" icon={IconMicrophone} />
    ),
  },
  render: (args) => (
    <div className="flex w-[min(100%,46rem)] justify-end px-4 pt-[30rem] pb-4">
      <MicPreferences {...args} />
    </div>
  ),
  parameters: { a11y: { test: "error" } },
} satisfies Meta<typeof MicPreferences>

export default meta
type Story = StoryObj<typeof meta>

async function openWithKeyboard(canvasElement: HTMLElement) {
  const mic = within(canvasElement).getByRole("button", {
    name: "Gravar mensagem de voz",
  })
  mic.focus()
  await userEvent.keyboard("{Shift>}{F10}{/Shift}")
  const page = within(canvasElement.ownerDocument.body)
  const dialog = await page.findByRole("dialog", { name: "Microfone" })
  await waitFor(() => expect(dialog).toBeVisible())
  await waitFor(() =>
    expect(
      dialog.getAnimations().filter((motion) => motion.playState === "running"),
    ).toEqual([]),
  )
  await expect(mic.parentElement).toHaveAttribute("data-open")
  return { mic, dialog, panel: within(dialog) }
}

export const Connecting: Story = {
  name: "Conectando",
  args: { status: "connecting" },
  play: async ({ canvasElement, args, step }) => {
    const mic = within(canvasElement).getByRole("button", {
      name: "Gravar mensagem de voz",
    })
    await step("o clique direito abre", async () => {
      await userEvent.pointer({ keys: "[MouseRight]", target: mic })
      const page = within(canvasElement.ownerDocument.body)
      const dialog = await page.findByRole("dialog", { name: "Microfone" })
      await waitFor(() => expect(dialog).toBeVisible())
      await expect(within(dialog).getByRole("status")).toHaveTextContent(
        "Abrindo o microfone…",
      )
      await expect(dialog.querySelector("[data-slot=spinner]")).not.toBeNull()
      await expect(args.onOpenChange).toHaveBeenCalledWith(true)
    })
    await step("Esc fecha e devolve o foco ao microfone", async () => {
      await userEvent.keyboard("{Escape}")
      await waitFor(() => expect(mic).toHaveFocus())
    })
    await step("Shift+F10 abre de novo", async () => {
      await openWithKeyboard(canvasElement)
    })
  },
}

export const Listening: Story = {
  name: "Ouvindo",
  play: async ({ canvasElement, args, step }) => {
    const { panel, dialog } = await openWithKeyboard(canvasElement)
    const list = panel.getByRole("listbox", { name: "Entrada" })
    const airpods = within(list).getByRole("option", { name: "AirPods da Ana" })
    await step("o foco abre no aparelho escolhido", async () => {
      await expect(airpods).toHaveAttribute("aria-selected", "true")
      await waitFor(() => expect(airpods).toHaveFocus())
      await expect(panel.getByRole("status")).toHaveTextContent(
        "Fale para testar o microfone",
      )
      await expect(dialog).toHaveTextContent("Teste ao vivoAirPods da Ana")
    })
    await step("a onda ocupa a largura, a mais nova à direita", async () => {
      const wave = dialog.querySelector("[data-slot=waveform]") as HTMLElement
      const box = wave.parentElement as HTMLElement
      const inner =
        box.clientWidth -
        2 * Number.parseFloat(getComputedStyle(box).paddingLeft)
      await expect(wave.clientWidth).toBe(inner)
      await expect(wave.clientHeight).toBe(36)
      const bars = wave.querySelector("svg") as SVGSVGElement
      await expect(
        wave.getBoundingClientRect().right - bars.getBoundingClientRect().right,
      ).toBe(0)
    })
    await step("o clique troca o aparelho do teste", async () => {
      await userEvent.click(
        within(list).getByRole("option", { name: "Microfone do MacBook" }),
      )
      await expect(args.onValueChange).toHaveBeenLastCalledWith("macbook")
      await expect(dialog).toHaveTextContent(
        "Teste ao vivoMicrofone do MacBook",
      )
    })
    await step("as setas e Enter escolhem pelo teclado", async () => {
      await userEvent.keyboard("{ArrowDown}")
      await expect(airpods).toHaveFocus()
      await expect(args.onValueChange).toHaveBeenCalledTimes(1)
      await userEvent.keyboard("{Enter}")
      await expect(args.onValueChange).toHaveBeenLastCalledWith("airpods")
      await expect(dialog).toHaveTextContent("Teste ao vivoAirPods da Ana")
    })
  },
}

export const Silent: Story = {
  name: "Sem áudio",
  args: { status: "silent" },
  play: async ({ canvasElement }) => {
    const { panel } = await openWithKeyboard(canvasElement)
    await expect(panel.getByRole("status")).toHaveTextContent(
      "Não ouvimos nada. Tente outro microfone",
    )
  },
}

export const PermissionDenied: Story = {
  name: "Permissão negada",
  args: { status: "denied" },
  play: async ({ canvasElement }) => {
    const { panel, dialog } = await openWithKeyboard(canvasElement)
    await expect(panel.getByRole("status")).toHaveTextContent(
      "Permita o microfone nas configurações do navegador",
    )
    await expect(dialog).toHaveTextContent("Teste ao vivoSem acesso")
    await expect(dialog.querySelector("[data-slot=waveform]")).toBeNull()
  },
}

export const DeviceError: Story = {
  name: "Erro no dispositivo",
  args: { status: "device-error", defaultValue: "macbook" },
  play: async ({ canvasElement }) => {
    const { panel, dialog } = await openWithKeyboard(canvasElement)
    await expect(panel.getByRole("status")).toHaveTextContent(
      "Não deu para abrir este microfone",
    )
    await expect(dialog).toHaveTextContent("Teste ao vivoMicrofone do MacBook")
  },
}

export const PreferredMissing: Story = {
  name: "Microfone preferido ausente",
  args: {
    devices: [
      ...devices,
      {
        id: "rode",
        label: "Rode NT-USB",
        kind: "microphone",
        available: false,
      },
    ],
    defaultValue: "default",
  },
  play: async ({ canvasElement }) => {
    const { panel } = await openWithKeyboard(canvasElement)
    const missing = panel.getByRole("option", {
      name: "Rode NT-USB (indisponível)",
    })
    await expect(missing).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(missing)
    await expect(
      panel.getByRole("option", { name: "Padrão do sistema" }),
    ).toHaveAttribute("aria-selected", "true")
  },
}

export const MobileSheet: Story = {
  name: "Folha no celular",
  args: {
    presentation: "sheet",
    className:
      "data-[presentation=sheet]:mx-auto data-[presentation=sheet]:w-90",
  },
  render: (args) => (
    <div className="mx-auto flex h-dvh w-90 items-end justify-end bg-surface-recessed p-4">
      <MicPreferences {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const { mic, dialog, panel } = await openWithKeyboard(canvasElement)
    await expect(dialog).toHaveAttribute("data-presentation", "sheet")
    await userEvent.click(panel.getByRole("button", { name: "Fechar" }))
    await waitFor(() => expect(mic).toHaveFocus())
    await openWithKeyboard(canvasElement)
  },
}

/* No composer, o filho é o `VoiceButton`: o clique direito ou Shift+F10 nele abrem as preferências. */
export const WithVoiceButton: Story = {
  name: "Com o botão Ditar do composer",
  args: { children: <VoiceButton onPreferences={() => {}} /> },
  play: async ({ canvasElement, args }) => {
    const page = within(canvasElement.ownerDocument.body)
    const mic = within(canvasElement).getByRole("button", { name: "Ditar" })
    await userEvent.pointer({ keys: "[MouseRight]", target: mic })
    const dialog = await page.findByRole("dialog", { name: "Microfone" })
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true)
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    await waitFor(() => expect(mic).toHaveFocus())
    await userEvent.keyboard("{Shift>}{F10}{/Shift}")
    await waitFor(() =>
      expect(page.getByRole("dialog", { name: "Microfone" })).toBeVisible(),
    )
    await expect(mic.parentElement).toHaveAttribute("data-open")
  },
}

const hint = "Ditar · botão direito para escolher o microfone"

const pause = (ms: number) =>
  new Promise((resolve) => window.setTimeout(resolve, ms))

/* O clique direito antes dos 0,4 s da dica: ela não abre por cima do painel, e um Esc fecha o painel. */
export const RightClickBeforeHint: Story = {
  name: "Clique direito antes da dica",
  args: { children: <VoiceButton onPreferences={() => {}} /> },
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body)
    const mic = within(canvasElement).getByRole("button", { name: "Ditar" })
    const tip = page.getByText(hint)
    const tone = getComputedStyle(tip).backgroundColor
    await userEvent.hover(mic)
    await userEvent.pointer({ keys: "[MouseRight]", target: mic })
    const dialog = await page.findByRole("dialog", { name: "Microfone" })
    await pause(600)
    await expect(tip).not.toBeVisible()
    await expect(getComputedStyle(tip).backgroundColor).toBe(tone)
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    await waitFor(() => expect(mic).toHaveFocus())
  },
}

/* Com a dica já aberta, o clique direito a fecha; com o painel fechado, ela volta no hover. */
export const RightClickAfterHint: Story = {
  name: "Clique direito depois da dica",
  args: { children: <VoiceButton onPreferences={() => {}} /> },
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body)
    const mic = within(canvasElement).getByRole("button", { name: "Ditar" })
    await userEvent.hover(mic)
    const tip = await page.findByRole("tooltip", { name: hint })
    await waitFor(() => expect(tip).toBeVisible())
    await userEvent.pointer({ keys: "[MouseRight]", target: mic })
    const dialog = await page.findByRole("dialog", { name: "Microfone" })
    await waitFor(() => expect(tip).not.toBeVisible())
    await pause(600)
    await expect(tip).not.toBeVisible()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    await userEvent.unhover(mic)
    await userEvent.hover(mic)
    await waitFor(() => expect(tip).toBeVisible())
  },
}
