import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconArrowsMaximize } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"

import { sampleImages } from "../.storybook/samples"
import { ImageViewer, type MediaItem } from "./image-viewer"

const [canyon, , springs, peak, , , moonlight, arch] = sampleImages

const gallery: MediaItem[] = [
  { ...peak, caption: "Kit Natal em pé, luz da manhã" },
  { ...canyon, caption: "Kit Natal sobre mesa de madeira, luz quente" },
  { ...arch, caption: "Kit Natal na pedra, com o mar ao fundo" },
  { ...springs, caption: "Kit Natal com vapor e luz suave" },
]

const video: MediaItem = {
  kind: "video",
  poster: moonlight.src,
  alt: "Vídeo: unboxing do Kit Natal",
  caption: "Unboxing do Kit Natal",
  duration: 24,
  width: 1920,
  height: 1080,
}

/* O quadro faz o papel da prévia: o visualizador inline abre dentro dele e o cobre, sem deixar o texto de baixo aparecer. */
function Frame({
  phone,
  motion,
  children,
}: {
  phone?: boolean
  motion?: "reduce"
  children: React.ReactNode
}) {
  return (
    <div
      data-motion={motion}
      className={cn(
        "relative overflow-hidden bg-background ring-1 ring-border",
        phone
          ? "h-[640px] w-[360px] rounded-[28px]"
          : "h-[440px] w-[512px] rounded-xl",
      )}
    >
      <div aria-hidden="true" className="grid gap-3 px-10 py-8">
        {["w-4/5", "w-3/5", "mb-3.5 w-2/5", "w-4/5", "w-3/5", "w-2/5"].map(
          (width, index) => (
            <span
              key={`${index}-${width}`}
              className={cn("h-2 rounded-sm bg-border", width)}
            />
          ),
        )}
      </div>
      {children}
    </div>
  )
}

const meta = {
  title: "AI Chat/Mídia/Visualizador de imagens",
  component: ImageViewer,
  tags: ["autodocs"],
  args: { items: gallery, inline: true, defaultOpen: true, onDownload: fn() },
  decorators: [
    /* Na página de docs os visualizadores montam juntos: nenhum toma o foco nem prende o Tab. */
    (Story, { args, viewMode }) => (
      <Story
        args={{ ...args, autoFocus: args.autoFocus ?? viewMode !== "docs" }}
      />
    ),
  ],
  render: (args) => (
    <Frame>
      <ImageViewer {...args} />
    </Frame>
  ),
} satisfies Meta<typeof ImageViewer>

export default meta
type Story = StoryObj<typeof meta>

const nextFrame = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

/* A roda e os dedos vão direto ao palco, como o navegador entrega; um quadro entre cada passo deixa o zoom assentar. */
async function wheel(stage: Element, deltaY: number, times = 1) {
  for (let step = 0; step < times; step++) {
    stage.dispatchEvent(
      new WheelEvent("wheel", { deltaY, bubbles: true, cancelable: true }),
    )
    await nextFrame()
  }
}

async function touch(
  target: Element,
  type: "pointerdown" | "pointermove" | "pointerup",
  pointerId: number,
  [clientX, clientY]: [number, number],
) {
  target.dispatchEvent(
    new PointerEvent(type, {
      pointerId,
      pointerType: "touch",
      clientX,
      clientY,
      bubbles: true,
    }),
  )
  await nextFrame()
}

/* O conteúdo entra com fade: espera ele aparecer antes de olhar o que tem dentro. */
async function opened() {
  const dialog = await screen.findByRole("dialog", {
    name: "Imagens da conversa",
  })
  await waitFor(() => expect(dialog).toBeVisible())
  return within(dialog)
}

/* Sem setas nem contador; o foco começa no Fechar, o Tab não sai do visualizador e o Baixar entrega a imagem. */
export const Single: Story = {
  name: "Imagem única",
  args: { items: [gallery[1]] },
  play: async ({ args }) => {
    const view = await opened()
    const dialog = screen.getByRole("dialog", { name: "Imagens da conversa" })
    await expect(getComputedStyle(dialog).backgroundColor).toMatch(/^rgb\(/)
    await expect(dialog).toHaveAttribute("aria-modal", "true")
    await expect(dialog).toHaveAccessibleDescription(
      "+ e - mudam o zoom e 0 ajusta à tela.",
    )
    await expect(getComputedStyle(dialog).transitionProperty).toBe("opacity")
    await expect(getComputedStyle(dialog).transitionDuration).toBe("0.15s")
    const close = view.getByRole("button", { name: "Fechar" })
    await expect(close).toHaveClass(
      "bg-media-control",
      "hover:bg-media-control-hover",
    )
    await waitFor(() => expect(close).toHaveFocus())
    await userEvent.tab({ shift: true })
    await expect(dialog).toContainElement(document.activeElement as HTMLElement)
    await userEvent.tab()
    await userEvent.tab()
    await expect(dialog).toContainElement(document.activeElement as HTMLElement)
    close.focus()
    await expect(
      view.queryByRole("button", { name: "Próxima imagem" }),
    ).toBeNull()
    await expect(view.queryByRole("status")).toBeNull()
    await expect(
      view.getByText("Kit Natal sobre mesa de madeira, luz quente"),
    ).toBeVisible()
    await userEvent.click(view.getByRole("button", { name: "Baixar" }))
    await expect(args.onDownload).toHaveBeenCalledWith(gallery[1], 0)
  },
}

/* Montado aberto com autoFocus={false} (demo, estado restaurado), o foco fica onde está e o Tab sai; a próxima abertura prende. */
export const WithoutFocus: Story = {
  name: "Aberto sem tomar o foco",
  args: { items: [gallery[1]], autoFocus: false },
  render: function Render(args) {
    const [open, setOpen] = React.useState(true)
    return (
      <div className="grid justify-items-start gap-2">
        <Frame>
          <ImageViewer {...args} open={open} onOpenChange={setOpen} />
        </Frame>
        <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
          Abrir de novo
        </Button>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const view = await opened()
    const dialog = screen.getByRole("dialog", { name: "Imagens da conversa" })
    await expect(dialog).not.toHaveAttribute("aria-modal")
    await expect(dialog).not.toContainElement(
      document.activeElement as HTMLElement | null,
    )
    const close = view.getByRole("button", { name: "Fechar" })
    close.focus()
    await userEvent.tab()
    await expect(view.getByRole("button", { name: "Baixar" })).toHaveFocus()
    await userEvent.tab()
    const reopen = canvas.getByRole("button", { name: "Abrir de novo" })
    await expect(reopen).toHaveFocus()
    await userEvent.click(close)
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await userEvent.click(reopen)
    const again = await opened()
    await waitFor(() =>
      expect(again.getByRole("button", { name: "Fechar" })).toHaveFocus(),
    )
    await expect(
      screen.getByRole("dialog", { name: "Imagens da conversa" }),
    ).toHaveAttribute("aria-modal", "true")
    await userEvent.tab({ shift: true })
    await expect(
      screen.getByRole("dialog", { name: "Imagens da conversa" }),
    ).toContainElement(document.activeElement as HTMLElement)
  },
}

/* As setas e o teclado passam por todas; "Ver em tela cheia" abre na mesma imagem e devolve o foco. */
export const Gallery: Story = {
  name: "Galeria com anterior e próxima",
  render: function Render(args) {
    const [index, setIndex] = React.useState(1)
    const [full, setFull] = React.useState(false)
    return (
      <div className="grid justify-items-start gap-2">
        <Frame>
          <ImageViewer {...args} index={index} onIndexChange={setIndex} />
        </Frame>
        <Button variant="raised" size="sm" onClick={() => setFull(true)}>
          <IconArrowsMaximize aria-hidden="true" />
          Ver em tela cheia
        </Button>
        <ImageViewer
          items={args.items}
          index={index}
          onIndexChange={setIndex}
          open={full}
          onOpenChange={setFull}
        />
      </div>
    )
  },
  play: async ({ canvas }) => {
    const view = await opened()
    const count = view.getByRole("status")
    await expect(count).toHaveTextContent("2 / 4")
    await userEvent.click(view.getByRole("button", { name: "Próxima imagem" }))
    await expect(count).toHaveTextContent("3 / 4")
    await expect(
      view.getByText("Kit Natal na pedra, com o mar ao fundo"),
    ).toBeVisible()
    await userEvent.keyboard("{ArrowRight}")
    await expect(count).toHaveTextContent("4 / 4")
    await userEvent.keyboard("{ArrowRight}")
    await expect(count).toHaveTextContent("1 / 4")
    await userEvent.keyboard("{ArrowLeft}")
    await expect(count).toHaveTextContent("4 / 4")
    await userEvent.click(view.getByRole("button", { name: "Imagem anterior" }))
    await userEvent.click(view.getByRole("button", { name: "Imagem anterior" }))
    await expect(count).toHaveTextContent("2 / 4")

    const opener = canvas.getByRole("button", { name: "Ver em tela cheia" })
    await userEvent.click(opener)
    const dialogs = await screen.findAllByRole("dialog", {
      name: "Imagens da conversa",
    })
    const full = dialogs[dialogs.length - 1]
    await waitFor(() => expect(full).toBeVisible())
    await expect(getComputedStyle(full).backgroundColor).toBe(
      "rgba(10, 10, 10, 0.7)",
    )
    await expect(within(full).getByRole("status")).toHaveTextContent("2 / 4")
    await userEvent.keyboard("{Escape}")
    await waitFor(() =>
      expect(screen.getAllByRole("dialog")).toHaveLength(dialogs.length - 1),
    )
    await waitFor(() => expect(opener).toHaveFocus())
  },
}

/* Play no centro e a barra própria com a duração; as setas dentro do vídeo não trocam de item. */
export const Video: Story = {
  name: "Vídeo",
  args: { items: [...gallery.slice(0, 3), video], defaultIndex: 3 },
  play: async () => {
    const view = await opened()
    const count = view.getByRole("status")
    await expect(count).toHaveTextContent("4 / 4")
    await expect(count).toHaveTextContent("Vídeo 4 de 4")
    await expect(
      view.getByLabelText("Vídeo: unboxing do Kit Natal"),
    ).not.toHaveAttribute("controls")
    await expect(view.getByText("0:00 / 0:24")).toBeVisible()
    await expect(view.getByText("Unboxing do Kit Natal · 0:24")).toBeVisible()
    await expect(
      view.getByRole("button", { name: "Tocar vídeo" }),
    ).toBeVisible()
    await userEvent.click(view.getByRole("button", { name: "Tirar o som" }))
    await expect(
      view.getByLabelText("Vídeo: unboxing do Kit Natal"),
    ).toHaveProperty("muted", true)
    await userEvent.click(view.getByRole("button", { name: "Ligar o som" }))
    const position = view.getByRole("slider", { name: "Posição do vídeo" })
    position.focus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(count).toHaveTextContent("4 / 4")
    await expect(view.getByText("0:01 / 0:24")).toBeVisible()
    await userEvent.keyboard("{Home}")
    await expect(view.getByText("0:00 / 0:24")).toBeVisible()
  },
}

/* No Safari do iPhone o vídeo não tem `requestFullscreen`: o Tela cheia usa o `webkitEnterFullscreen`. */
export const VideoFullscreenIphone: Story = {
  name: "Vídeo em tela cheia no iPhone",
  args: { items: [video] },
  play: async () => {
    const view = await opened()
    const player = view.getByLabelText("Vídeo: unboxing do Kit Natal")
    const enter = fn()
    Object.defineProperty(player, "requestFullscreen", { value: undefined })
    Object.defineProperty(player, "webkitEnterFullscreen", { value: enter })
    await userEvent.click(view.getByRole("button", { name: "Tela cheia" }))
    await expect(enter).toHaveBeenCalledOnce()
  },
}

/* Antes dos metadados, o `webkitEnterFullscreen` lança InvalidStateError: o toque não vira erro solto e o visualizador segue aberto. */
export const VideoFullscreenIphoneNoMetadata: Story = {
  name: "Vídeo sem metadados em tela cheia no iPhone",
  args: { items: [video] },
  play: async () => {
    const view = await opened()
    const player = view.getByLabelText("Vídeo: unboxing do Kit Natal")
    const enter = fn(() => {
      throw new DOMException("Sem metadados", "InvalidStateError")
    })
    Object.defineProperty(player, "requestFullscreen", { value: undefined })
    Object.defineProperty(player, "webkitEnterFullscreen", { value: enter })
    const errors: unknown[] = []
    const record = (event: ErrorEvent) => {
      errors.push(event.error)
      event.preventDefault()
    }
    window.addEventListener("error", record)
    try {
      await userEvent.click(view.getByRole("button", { name: "Tela cheia" }))
    } finally {
      window.removeEventListener("error", record)
    }
    await expect(enter).toHaveBeenCalledOnce()
    await expect(errors).toEqual([])
    await expect(
      screen.getByRole("dialog", { name: "Imagens da conversa" }),
    ).toBeVisible()
  },
}

/* A imagem que ainda chega mostra o quadro com o spinner, sem texto visível e sem a legenda dela. */
export const Loading: Story = {
  name: "Carregando",
  args: {
    items: gallery.map((item, index) =>
      index === 2 ? { ...item, pending: true } : item,
    ),
    defaultIndex: 2,
  },
  play: async () => {
    const view = await opened()
    await expect(
      view.getByRole("img", { name: "Carregando imagem" }),
    ).toBeVisible()
    await expect(view.getByRole("status")).toHaveTextContent("3 / 4")
    await expect(
      view.queryByText("Kit Natal na pedra, com o mar ao fundo"),
    ).toBeNull()
  },
}

/* + amplia, arrastar move, 0 volta; "Ajustar à tela" só aparece com zoom, e fechar volta o zoom. */
export const Zoomed: Story = {
  name: "Com zoom (arrastar)",
  args: { items: [gallery[2]] },
  render: function Render(args) {
    const [open, setOpen] = React.useState(true)
    return (
      <div className="grid justify-items-start gap-2">
        <Frame>
          <ImageViewer {...args} open={open} onOpenChange={setOpen} />
        </Frame>
        <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
          Abrir de novo
        </Button>
      </div>
    )
  },
  play: async ({ canvas }) => {
    let view = await opened()
    const zoomedIn = view.getByRole("img", { name: arch.alt })
    await waitFor(() => expect(zoomedIn).toHaveStyle({ opacity: "1" }))
    await expect(getComputedStyle(zoomedIn).backgroundImage).toContain(
      "repeating-conic-gradient",
    )
    await userEvent.keyboard("++")
    await expect(zoomedIn.style.transform).toContain("scale(1.5625)")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await userEvent.click(canvas.getByRole("button", { name: "Abrir de novo" }))
    view = await opened()
    const image = view.getByRole("img", { name: arch.alt })
    await waitFor(() => expect(image).toHaveStyle({ opacity: "1" }))
    await expect(image.style.transform).toContain("scale(1)")
    await waitFor(() => expect(image).toHaveStyle({ opacity: "1" }))
    await expect(
      view.queryByRole("button", { name: "Ajustar à tela" }),
    ).toBeNull()
    await userEvent.keyboard("++")
    await expect(image.style.transform).toContain("scale(1.5625)")
    const fit = view.getByRole("button", { name: "Ajustar à tela" })
    await userEvent.keyboard("0")
    await expect(image.style.transform).toContain("scale(1)")
    await expect(fit).not.toBeInTheDocument()
    await userEvent.keyboard("+++")
    const box = image.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    await userEvent.pointer([
      {
        keys: "[MouseLeft>]",
        target: image,
        coords: { clientX: x, clientY: y },
      },
      { target: image, coords: { clientX: x - 40, clientY: y + 24 } },
      { keys: "[/MouseLeft]", target: image },
    ])
    await expect(image.style.transform).toContain("translate(-40px, 24px)")
    await expect(
      view.getByRole("button", { name: "Ajustar à tela" }),
    ).toBeVisible()
    await userEvent.keyboard("-")
    await expect(image.style.transform).toContain("scale(1.5625)")
    await userEvent.keyboard("--")
    await expect(image.style.transform).toContain("scale(1)")
    await expect(
      view.queryByRole("button", { name: "Ajustar à tela" }),
    ).toBeNull()
    await userEvent.keyboard("+++")
  },
}

/* A roda amplia até 8x e volta a 1x; a pinça de dois dedos amplia e move junto. */
export const WheelAndPinch: Story = {
  name: "Zoom pela roda e pela pinça (de 1x a 8x)",
  args: { items: [gallery[2]] },
  play: async () => {
    const view = await opened()
    const image = view.getByRole("img", { name: arch.alt })
    await waitFor(() => expect(image).toHaveStyle({ opacity: "1" }))
    const stage = image.closest("[data-slot=image-viewer-stage]") as HTMLElement
    await wheel(stage, -100)
    await waitFor(() => expect(image.style.transform).toContain("scale(1.15)"))
    await wheel(stage, -100, 20)
    await waitFor(() => expect(image.style.transform).toContain("scale(8)"))
    await expect(
      view.getByRole("button", { name: "Ajustar à tela" }),
    ).toBeVisible()
    await wheel(stage, 100, 20)
    await waitFor(() =>
      expect(image.style.transform).toBe("translate(0px, 0px) scale(1)"),
    )
    stage.setPointerCapture = () => undefined
    const box = image.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    await touch(image, "pointerdown", 21, [x - 20, y])
    await touch(image, "pointerdown", 22, [x + 20, y])
    await touch(image, "pointermove", 22, [x + 60, y])
    await touch(image, "pointerup", 22, [x + 60, y])
    await touch(image, "pointerup", 21, [x - 20, y])
    await waitFor(() =>
      expect(image.style.transform).toBe("translate(20px, 0px) scale(2)"),
    )
  },
}

/* Com movimento reduzido (do sistema ou do app), o visualizador aparece e some sem o fade. */
export const ReducedMotion: Story = {
  name: "Movimento reduzido (sem fade)",
  args: { items: [gallery[0]] },
  render: (args) => (
    <Frame motion="reduce">
      <ImageViewer {...args} />
    </Frame>
  ),
  play: async () => {
    await opened()
    const dialog = screen.getByRole("dialog", { name: "Imagens da conversa" })
    await expect(getComputedStyle(dialog).transitionProperty).toBe("none")
  },
}

/* Fora de um quadro, o véu cobre a tela inteira e os botões respeitam a área segura do aparelho. */
export const FullScreen: Story = {
  name: "Tela cheia (área segura)",
  args: { inline: false, items: [gallery[0]] },
  render: (args) => <ImageViewer {...args} />,
  play: async () => {
    const view = await opened()
    const dialog = screen.getByRole("dialog", { name: "Imagens da conversa" })
    await expect(getComputedStyle(dialog).position).toBe("fixed")
    const box = dialog.getBoundingClientRect()
    await expect([box.width, box.height]).toEqual([
      window.innerWidth,
      window.innerHeight,
    ])
    await expect(dialog.className).toContain("env(safe-area-inset-top)")
    await expect(dialog.className).toContain("env(safe-area-inset-bottom)")
    const close = view.getByRole("button", { name: "Fechar" })
    await expect(close.getBoundingClientRect().top).toBe(16)
  },
}

/* No celular o visualizador ocupa a tela toda; a imagem alta enche o quadro e as setas ficam ao alcance do polegar. */
export const Phone: Story = {
  name: "Celular",
  args: { defaultIndex: 0 },
  render: (args) => (
    <Frame phone>
      <ImageViewer {...args} />
    </Frame>
  ),
  play: async () => {
    const view = await opened()
    await expect(view.getByRole("status")).toHaveTextContent("1 / 4")
    await userEvent.click(view.getByRole("button", { name: "Imagem anterior" }))
    await expect(view.getByRole("status")).toHaveTextContent("4 / 4")
    await userEvent.click(view.getByRole("button", { name: "Próxima imagem" }))
    await expect(view.getByRole("status")).toHaveTextContent("1 / 4")
    await waitFor(() =>
      expect(view.getByRole("img", { name: peak.alt })).toHaveStyle({
        opacity: "1",
      }),
    )
  },
}
