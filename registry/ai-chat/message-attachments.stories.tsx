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

import { sampleImages } from "../.storybook/samples"
import type { MediaItem } from "./image-viewer"
import {
  type FileAttachment,
  MessageAttachments,
  MessageImage,
} from "./message-attachments"

const [canyon, , , peak, , , moonlight, arch] = sampleImages

const photos: MediaItem[] = [
  { ...canyon, name: "foto-kit-natal-1.jpg", width: 560, height: 384 },
  { ...arch, name: "foto-kit-natal-2.jpg", width: 560, height: 435 },
]

const delivered: MediaItem[] = [
  { ...peak, name: "carrossel-kit-natal-1.jpg", width: 409, height: 560 },
  { ...canyon, name: "carrossel-kit-natal-2.jpg", width: 560, height: 384 },
  { ...arch, name: "carrossel-kit-natal-3.jpg", width: 560, height: 435 },
]

/* A amostra do pico tem a moldura escura da pintura nas bordas: o quadro 4:5 a corta, como o protótipo. */
const cropFrame = "[&_img]:scale-108"

const briefing: FileAttachment = {
  name: "briefing-natal.pdf",
  size: 240 * 1024,
  type: "application/pdf",
}

/* O formatBytes separa o número da unidade com espaço não separável, e o nome acessível é comparado como está. */
const briefingName = "briefing-natal.pdf · 240\u00a0KB"

const budget: FileAttachment = {
  name: "verba-dezembro.xlsx",
  size: Math.round(1.2 * 1024 * 1024),
}

/* A conversa em volta é só de mentira: o balão e o texto do agente vêm de outros componentes. */
function Surface({
  from,
  children,
}: {
  from: "person" | "agent"
  children: React.ReactNode
}) {
  return (
    <div
      className={
        from === "person"
          ? "flex w-[504px] max-w-full flex-col items-end rounded-xl p-4 text-sm ring-1 ring-border"
          : "grid w-[504px] max-w-full justify-items-start rounded-xl p-4 text-sm ring-1 ring-border"
      }
    >
      {children}
    </div>
  )
}

function Bubble({ children }: { children: React.ReactNode }) {
  return (
    <p className="max-w-[75%] rounded-[14px] bg-surface-recessed px-3.5 py-2">
      {children}
    </p>
  )
}

const openCover = fn()

const meta = {
  title: "AI Chat/Mídia/Imagens e anexos na mensagem",
  component: MessageAttachments,
  tags: ["autodocs"],
  args: { from: "person", onOpenFile: fn(), onDownload: fn() },
  render: ({ from = "person", ...args }) => (
    <Surface from={from}>
      <Bubble>Fotos novas do Kit Natal para o carrossel</Bubble>
      <MessageAttachments from={from} {...args} />
    </Surface>
  ),
} satisfies Meta<typeof MessageAttachments>

export default meta
type Story = StoryObj<typeof meta>

async function openedViewer() {
  const dialog = await screen.findByRole("dialog")
  await waitFor(() => expect(dialog).toBeVisible())
  return within(dialog)
}

export const OnlyImages: Story = {
  name: "Só imagens",
  args: { media: photos },
  play: async ({ canvas }) => {
    const first = canvas.getByRole("button", { name: "foto-kit-natal-1.jpg" })
    await expect(
      canvas.getByRole("button", { name: "foto-kit-natal-2.jpg" }),
    ).toBeVisible()
    await userEvent.click(first)
    const viewer = await openedViewer()
    await expect(viewer.getByRole("status")).toHaveTextContent("1 / 2")
    await userEvent.keyboard("{ArrowRight}")
    await expect(viewer.getByRole("status")).toHaveTextContent("2 / 2")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(first).toHaveFocus())
  },
}

export const OnlyFiles: Story = {
  name: "Só arquivos",
  args: { files: [briefing, budget] },
  render: (args) => (
    <Surface from="person">
      <Bubble>Segue o briefing e a planilha de verba de dezembro</Bubble>
      <MessageAttachments {...args} />
    </Surface>
  ),
  play: async ({ canvas, args }) => {
    const pdf = canvas.getByRole("button", {
      name: briefingName,
    })
    await expect(pdf).toHaveAttribute("title", briefingName)
    await expect(pdf).toHaveClass("hover:bg-accent")
    await expect(pdf.querySelector(".tabler-icon-file-type-pdf")).not.toBeNull()
    const sheet = canvas.getByRole("button", {
      name: "verba-dezembro.xlsx · 1,2\u00a0MB",
    })
    await expect(sheet).toBeVisible()
    await expect(
      sheet.querySelector(".tabler-icon-file-spreadsheet"),
    ).not.toBeNull()
    await userEvent.click(pdf)
    await expect(args.onOpenFile).toHaveBeenCalledWith(briefing, 0)
  },
}

export const ImagesAndFiles: Story = {
  name: "Imagens e arquivos",
  args: { media: photos, files: [briefing] },
  render: (args) => (
    <Surface from="person">
      <Bubble>Usa essas fotos e segue o briefing</Bubble>
      <MessageAttachments {...args} />
    </Surface>
  ),
  play: async ({ canvas, args }) => {
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: "foto-kit-natal-1.jpg" }),
    ).toHaveFocus()
    await userEvent.tab()
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: briefingName }),
    ).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onOpenFile).toHaveBeenCalledWith(briefing, 0)
  },
}

export const Video: Story = {
  name: "Vídeo (miniatura com play)",
  args: {
    media: [
      {
        kind: "video",
        name: "unboxing-kit-natal.mp4",
        alt: "Vídeo do unboxing do Kit Natal",
        poster: moonlight.src,
        duration: 24,
        width: 560,
        height: 428,
      },
    ],
  },
  render: (args) => (
    <Surface from="person">
      <Bubble>Esse vídeo serve para o Reels do kit?</Bubble>
      <MessageAttachments {...args} />
    </Surface>
  ),
  play: async ({ canvas }) => {
    const thumb = canvas.getByRole("button", {
      name: "unboxing-kit-natal.mp4, vídeo de 0:24",
    })
    await expect(thumb).toHaveTextContent("0:24")
    thumb.focus()
    await userEvent.keyboard("{Enter}")
    const viewer = await openedViewer()
    await expect(
      viewer.getByLabelText("Vídeo do unboxing do Kit Natal"),
    ).toBeInTheDocument()
    await expect(
      viewer.getByRole("button", { name: "Tocar vídeo" }),
    ).toBeVisible()
    await userEvent.click(viewer.getByRole("button", { name: "Fechar" }))
    await waitFor(() => expect(thumb).toHaveFocus())
  },
}

export const InlineImage: Story = {
  name: "Imagem dentro da resposta",
  render: () => (
    <Surface from="agent">
      <p>
        Montei a capa do carrossel no 4:5, com o kit em primeiro plano e luz
        quente:
      </p>
      <MessageImage
        src={peak.src}
        alt="Capa do carrossel do Kit Natal"
        width={1080}
        height={1350}
        className={cropFrame}
      />
      <p>Se gostar, sigo com as outras duas no mesmo estilo.</p>
    </Surface>
  ),
  play: async ({ canvas }) => {
    const image = canvas.getByRole("img", {
      name: "Capa do carrossel do Kit Natal",
    })
    const button = canvas.getByRole("button", {
      name: "Capa do carrossel do Kit Natal",
    })
    await expect(button.style.aspectRatio).toBe("1080 / 1350")
    await waitFor(() => expect(button).toHaveAttribute("data-state", "ready"))
    await expect(image).toHaveAttribute("loading", "lazy")
    await expect(image).toHaveAttribute("decoding", "async")
    await userEvent.click(button)
    const viewer = await openedViewer()
    await expect(viewer.queryByRole("status")).toBeNull()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(button).toHaveFocus())
  },
}

/* Sem `onOpenFile`, o arquivo é só texto: não promete um clique que não faz nada. */
export const DeliveredByAgent: Story = {
  name: "Anexos entregues pelo agente",
  args: {
    from: "agent",
    onOpenFile: undefined,
    media: delivered,
    files: [{ name: "legendas-kit-natal.txt", size: 2048, type: "text/plain" }],
  },
  render: (args) => (
    <Surface from="agent">
      <p>Pronto: as três imagens do carrossel e as legendas.</p>
      <MessageAttachments {...args} />
    </Surface>
  ),
  play: async ({ canvas, canvasElement }) => {
    const thumbs = canvas.getAllByRole("button", { name: /^carrossel-kit/ })
    await expect(thumbs).toHaveLength(3)
    const image = canvasElement.querySelector("img")
    await expect(image?.getBoundingClientRect().height).toBe(96)
    await expect(
      canvas.queryByRole("button", { name: /legendas-kit-natal/ }),
    ).toBeNull()
    const text = canvas.getByTitle("legendas-kit-natal.txt · 2 KB")
    await expect(text).toBeVisible()
    await expect(text.querySelector(".tabler-icon-file-text")).not.toBeNull()
    await userEvent.click(thumbs[2])
    const viewer = await openedViewer()
    await expect(viewer.getByRole("status")).toHaveTextContent("3 / 3")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  },
}

export const LoadingImage: Story = {
  name: "Imagem carregando",
  render: () => (
    <Surface from="agent">
      <p>Montei a capa do carrossel no 4:5:</p>
      <MessageImage
        pending
        alt="Capa do carrossel do Kit Natal"
        width={1080}
        height={1350}
      />
    </Surface>
  ),
  play: async ({ canvas }) => {
    const tile = canvas.getByRole("img", { name: "Carregando imagem" })
    await expect(tile.getBoundingClientRect().height).toBeGreaterThan(300)
    await expect(canvas.queryByRole("button")).toBeNull()
  },
}

/* Sem alt no markdown, a imagem se chama "Imagem", no botão e no visualizador. */
export const ImageWithoutAlt: Story = {
  name: "Imagem sem texto alternativo",
  render: () => (
    <Surface from="agent">
      <p>Olha a paleta que separei para o Kit Natal:</p>
      <MessageImage src={canyon.src} width={560} height={384} />
    </Surface>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Imagem" })
    await expect(canvas.getByRole("img", { name: "Imagem" })).toBeVisible()
    await userEvent.click(button)
    const viewer = await openedViewer()
    await expect(viewer.getByRole("img", { name: "Imagem" })).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(button).toHaveFocus())
  },
}

/* Com movimento reduzido, a imagem e a miniatura que chegam ficam paradas, sem o pulso. */
export const LoadingReduced: Story = {
  name: "Carregando, com movimento reduzido",
  render: () => (
    <div data-motion="reduce" className="grid gap-3">
      <Surface from="agent">
        <MessageImage
          pending
          alt="Capa do carrossel"
          width={1080}
          height={1350}
        />
      </Surface>
      <Surface from="person">
        <MessageAttachments
          media={[{ name: "foto-kit-natal-3.jpg", alt: "", pending: true }]}
        />
      </Surface>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const pulses = canvasElement.querySelectorAll("[data-slot=skeleton]")
    await expect(pulses).toHaveLength(2)
    for (const pulse of pulses) {
      await expect(pulse).toHaveClass("animate-pulse")
      await expect(getComputedStyle(pulse).animationName).toBe("none")
    }
    await expect(
      canvasElement.querySelector("[data-slot=message-image]"),
    ).toHaveAccessibleName("Carregando imagem")
  },
}

export const MissingImage: Story = {
  name: "Imagem indisponível",
  render: () => (
    <Surface from="agent">
      <p>Esta é a capa que aprovamos ontem:</p>
      <MessageImage
        src="data:image/png;base64,AAAA"
        alt="Capa aprovada do Kit Natal"
        width={1080}
        height={1350}
      />
      <p>Se quiser, gero de novo a partir do mesmo pedido.</p>
    </Surface>
  ),
  play: async ({ canvas }) => {
    const missing = await canvas.findByRole("img", {
      name: "Imagem indisponível",
    })
    await expect(missing).toHaveTextContent("Imagem indisponível")
    await expect(canvas.queryByRole("button")).toBeNull()
  },
}

export const Sending: Story = {
  name: "Enviando (miniatura carregando)",
  args: {
    media: [
      ...photos,
      { name: "foto-kit-natal-3.jpg", alt: "", pending: true },
      {
        kind: "video",
        name: "bastidores-kit-natal.mp4",
        alt: "",
        src: "data:video/mp4;base64,AAAA",
        duration: 12,
      },
    ],
  },
  play: async ({ canvas }) => {
    const video = canvas.getByRole("button", {
      name: "bastidores-kit-natal.mp4, vídeo de 0:12",
    })
    await expect(video).toHaveAttribute("data-state", "first-frame")
    const frame = video.querySelector("video")
    await expect(frame).toHaveAttribute("preload", "metadata")
    await expect(frame).toHaveAttribute("playsinline")
    await expect(frame).toHaveProperty("muted", true)
    await expect(frame).not.toHaveAttribute("controls")
    const sending = canvas.getByRole("button", {
      name: "foto-kit-natal-3.jpg, carregando",
    })
    await expect(sending).toHaveAttribute("data-state", "waiting")
    await expect(
      canvas.getByRole("button", { name: "foto-kit-natal-1.jpg" }),
    ).toBeVisible()
  },
}

/* Com `onOpenMedia` e `onOpen`, o app abre a mídia na galeria da conversa: o visualizador daqui não monta. */
export const OpensElsewhere: Story = {
  name: "Abrindo na galeria da conversa",
  args: { media: photos, onOpenMedia: fn() },
  render: (args) => (
    <div className="grid gap-3">
      <Surface from="person">
        <Bubble>Fotos novas do Kit Natal para o carrossel</Bubble>
        <MessageAttachments {...args} />
      </Surface>
      <Surface from="agent">
        <p>Esta é a capa que vou usar:</p>
        <MessageImage
          src={canyon.src}
          alt="Capa do carrossel do Kit Natal"
          width={560}
          height={384}
          onOpen={openCover}
        />
      </Surface>
    </div>
  ),
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "foto-kit-natal-2.jpg" }),
    )
    await expect(args.onOpenMedia).toHaveBeenCalledWith(1, photos[1])
    await userEvent.click(
      canvas.getByRole("button", { name: "Capa do carrossel do Kit Natal" }),
    )
    await expect(openCover).toHaveBeenCalledOnce()
    await expect(screen.queryByRole("dialog")).toBeNull()
  },
}

/* Só da story: o app tira as imagens da mensagem com o visualizador aberto, e o botão de fora as devolve. */
function Removing(args: React.ComponentProps<typeof MessageAttachments>) {
  const [shown, setShown] = React.useState(true)
  return (
    <Surface from="person">
      <div className="flex gap-2">
        <Button variant="raised" size="sm" onClick={() => setShown(false)}>
          Tirar as imagens
        </Button>
        <Button variant="raised" size="sm" onClick={() => setShown(true)}>
          Devolver as imagens
        </Button>
      </div>
      <MessageAttachments
        {...args}
        media={shown ? photos : []}
        files={[briefing]}
      />
    </Surface>
  )
}

/* As imagens saem com o visualizador aberto: ele fecha e não reabre sozinho quando elas voltam. */
export const MediaRemovedWhileOpen: Story = {
  name: "Imagens saem com o visualizador aberto",
  render: (args) => <Removing {...args} />,
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "foto-kit-natal-1.jpg" }),
    )
    await openedViewer()
    fireEvent.click(
      canvas.getByRole("button", { name: "Tirar as imagens", hidden: true }),
    )
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    fireEvent.click(canvas.getByRole("button", { name: "Devolver as imagens" }))
    await expect(
      canvas.getByRole("button", { name: "foto-kit-natal-1.jpg" }),
    ).toBeVisible()
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    await expect(screen.queryByRole("dialog")).toBeNull()
  },
}

/* Só da story: o agente refaz a imagem com o visualizador aberto, e o botão de fora a entrega de volta. */
function RedoingImage() {
  const [pending, setPending] = React.useState(false)
  return (
    <Surface from="agent">
      <div className="flex gap-2">
        <Button variant="raised" size="sm" onClick={() => setPending(true)}>
          Refazer a imagem
        </Button>
        <Button variant="raised" size="sm" onClick={() => setPending(false)}>
          Entregar a imagem
        </Button>
      </div>
      <MessageImage
        src={canyon.src}
        alt="Capa do carrossel do Kit Natal"
        width={560}
        height={384}
        pending={pending}
      />
    </Surface>
  )
}

/* A imagem refeita sai do visualizador aberto: ele fecha, o foco espera no quadro e volta à imagem, sem cair no body. */
export const ImageRedoneWhileOpen: Story = {
  name: "Imagem refeita com o visualizador aberto",
  render: () => <RedoingImage />,
  play: async ({ canvas }) => {
    const image = { name: "Capa do carrossel do Kit Natal" }
    await userEvent.click(canvas.getByRole("button", image))
    await openedViewer()
    fireEvent.click(
      canvas.getByRole("button", { name: "Refazer a imagem", hidden: true }),
    )
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    const waiting = canvas.getByRole("img", { name: "Carregando imagem" })
    await expect(waiting).toBeVisible()
    await waitFor(() => expect(waiting).toHaveFocus())
    fireEvent.click(canvas.getByRole("button", { name: "Entregar a imagem" }))
    const back = await canvas.findByRole("button", image)
    await expect(back).toBeVisible()
    await waitFor(() => expect(back).toHaveFocus())
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    await expect(screen.queryByRole("dialog")).toBeNull()
  },
}

/* A pessoa clica noutra mensagem enquanto a imagem refaz: quando ela chega, o foco não pula para o botão. */
export const ImageRedoneAfterLeaving: Story = {
  name: "Imagem refeita depois de a pessoa sair",
  render: () => (
    <div className="grid gap-3">
      <p className="text-sm">Pode trocar o fundo por um tom mais quente?</p>
      <RedoingImage />
    </div>
  ),
  play: async ({ canvas }) => {
    const image = { name: "Capa do carrossel do Kit Natal" }
    await userEvent.click(canvas.getByRole("button", image))
    await openedViewer()
    fireEvent.click(
      canvas.getByRole("button", { name: "Refazer a imagem", hidden: true }),
    )
    const waiting = await canvas.findByRole("img", {
      name: "Carregando imagem",
    })
    await waitFor(() => expect(waiting).toHaveFocus())
    await userEvent.click(canvas.getByText(/tom mais quente/))
    await expect(document.body).toHaveFocus()
    fireEvent.click(canvas.getByRole("button", { name: "Entregar a imagem" }))
    const back = await canvas.findByRole("button", image)
    await expect(back).toBeVisible()
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    await expect(back).not.toHaveFocus()
    await expect(document.body).toHaveFocus()
  },
}
