import type { Meta, StoryObj } from "@storybook/react-vite"
import { cn } from "cn"
import * as React from "react"
import {
  expect,
  fn,
  screen,
  spyOn,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { Button } from "@/components/ui/button"

import { sampleImages } from "../.storybook/samples"
import { GeneratedImages } from "./generated-images"
import { type GeneratedImage, TOUCH_QUERY } from "./generated-images.tile"

const [canyon, beach, springs, peak, , , , arch] = sampleImages

const images: GeneratedImage[] = [
  {
    id: "1",
    src: canyon.src,
    alt: "Kit sobre mesa de madeira, luz de fim de tarde",
  },
  { id: "2", src: peak.src, alt: "Kit em pé, com pinheiros ao fundo" },
  { id: "3", src: arch.src, alt: "Kit na pedra, com o mar ao fundo" },
  { id: "4", src: springs.src, alt: "Kit com vapor e luz suave" },
]

const swap = (id: string, change: Partial<GeneratedImage>) =>
  images.map((image) => (image.id === id ? { ...image, ...change } : image))

/* A superfície da conversa: o bloco ocupa a coluna, e a coluna larga mostra 4 por linha. */
function Surface({
  width = "w-[760px]",
  children,
}: {
  width?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "max-w-full rounded-xl px-4 py-1 ring-1 ring-border",
        width,
      )}
    >
      {children}
    </div>
  )
}

const meta = {
  title: "AI Chat/Mídia/Grade de imagens geradas",
  component: GeneratedImages,
  tags: ["autodocs"],
  args: {
    images,
    prompt: "kit de skincare sobre mesa de madeira, luz de fim de tarde",
    credits: { used: 4, left: 36 },
    onUse: fn(),
    onRedo: fn(),
    onVariations: fn(),
    onUpscale: fn(),
    onDownload: fn(),
    onRetry: fn(),
    onEditPrompt: fn(),
    onCancel: fn(),
    onGenerateAffordable: fn(),
    onSeePlans: fn(),
    onSelectedChange: fn(),
  },
  render: (args) => (
    <Surface>
      <GeneratedImages {...args} />
    </Surface>
  ),
} satisfies Meta<typeof GeneratedImages>

export default meta
type Story = StoryObj<typeof meta>

const tile = (root: HTMLElement, name: string | RegExp) =>
  within(root).getByRole("group", { name })

const columnsOf = (root: HTMLElement) =>
  getComputedStyle(
    root.querySelector("[data-slot=generated-images] > .grid") as Element,
  ).gridTemplateColumns.split(" ").length

/* O visualizador tem também a região de anúncios das ações: o contador é o outro status. */
const countOf = () =>
  screen
    .getByRole("dialog", { name: "Imagens geradas" })
    .querySelector("[role=status]:not([data-slot=announcer])")

async function openedViewer() {
  const dialog = await screen.findByRole("dialog", { name: "Imagens geradas" })
  await waitFor(() => expect(dialog).toBeVisible())
  return within(dialog)
}

export const Queued: Story = {
  name: "Na fila",
  args: { status: "queued", images: [], count: 4, queueAhead: 1 },
  render: (args) => (
    <Surface width="w-[504px]">
      <GeneratedImages {...args} />
    </Surface>
  ),
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText("Na fila: 4 imagens · 4:5")).toBeVisible()
    await expect(canvas.getByText("1 pedido na frente")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Cancelar" }))
    await expect(args.onCancel).toHaveBeenCalledOnce()
  },
}

export const Generating: Story = {
  name: "Gerando (cada imagem chega sozinha)",
  args: {
    status: "generating",
    images: [
      images[0],
      images[1],
      { ...images[2], state: "generating", progress: 62 },
      { ...images[3], state: "queued", progress: 18 },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Gerando 4 imagens · 4:5")).toBeVisible()
    await expect(canvas.getByText("2 de 4 prontas")).toBeVisible()
    await expect(
      tile(canvasElement, "Imagem 3 de 4, gerando"),
    ).toHaveTextContent("Gerando")
    await expect(tile(canvasElement, "Imagem 4 de 4, na fila")).toBeVisible()
    await expect(canvas.queryByRole("button", { name: /^Usar/ })).toBeNull()
    tile(canvasElement, "Imagem 2 de 4").focus()
    await userEvent.keyboard("{Enter}")
    await openedViewer()
    await expect(countOf()).toHaveTextContent("2 / 2")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  },
}

/* Escondida, a barra não pega o clique: tocar embaixo do quadro não refaz uma imagem sem querer. */
export const Ready: Story = {
  name: "Pronta",
  play: async ({ canvas, canvasElement, args }) => {
    await expect(
      canvas.getByText(/Gerado com: kit de skincare sobre mesa de madeira/),
    ).toBeVisible()
    const use = canvas.getByRole("button", { name: "Usar no post" })
    await expect(use).toBeDisabled()
    const first = tile(canvasElement, "Imagem 1 de 4")
    const bar = first.querySelector<HTMLElement>(
      '[data-slot="generated-image-actions"]',
    )
    const redo = within(first).getByRole("button", { name: "Refazer imagem 1" })
    const box = redo.getBoundingClientRect()
    const tapped = document.elementFromPoint(
      box.left + box.width / 2,
      box.top + box.height / 2,
    )
    await expect(bar && getComputedStyle(bar).pointerEvents).toBe("none")
    await expect(bar).toHaveClass(
      "group-hover/tile:pointer-events-auto",
      "group-hover/tile:opacity-100",
    )
    await expect(columnsOf(canvasElement)).toBe(4)
    await expect(redo.contains(tapped)).toBe(false)
    await expect(first.contains(tapped)).toBe(true)
    await expect(first).toHaveAccessibleDescription(
      "Espaço seleciona, Enter amplia.",
    )
    first.focus()
    await expect(bar && getComputedStyle(bar).pointerEvents).toBe("auto")
    await userEvent.keyboard("{ArrowRight}")
    const second = tile(canvasElement, "Imagem 2 de 4")
    await expect(second).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(second).toHaveFocus()
    await userEvent.keyboard(" ")
    await expect(
      tile(canvasElement, "Imagem 2 de 4, selecionada"),
    ).toHaveFocus()
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(["2"])
    await userEvent.keyboard("{Enter}")
    const viewer = await openedViewer()
    await expect(countOf()).toHaveTextContent("2 / 4")
    const pick = viewer.getByRole("button", { name: "Selecionar" })
    await expect(pick).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(pick)
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith([])
    await userEvent.click(pick)
    await expect(pick).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(viewer.getByRole("button", { name: "Variações" }))
    await expect(args.onVariations).toHaveBeenCalledWith("2")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() =>
      expect(tile(canvasElement, "Imagem 2 de 4, selecionada")).toHaveFocus(),
    )
    await userEvent.keyboard(" ")
    await expect(
      canvas.getByRole("button", { name: "Usar no post" }),
    ).toBeDisabled()
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: "Selecionar imagem 2" }),
    ).toHaveFocus()
    await userEvent.click(
      canvas.getByRole("button", { name: "Baixar imagem 2" }),
    )
    await expect(args.onDownload).toHaveBeenCalledWith("2")
    await userEvent.click(
      canvas.getByRole("button", { name: "Refazer imagem 2" }),
    )
    await expect(args.onRedo).toHaveBeenCalledWith("2")
    await userEvent.click(
      canvas.getByRole("button", { name: "Ampliar 2x a imagem 2" }),
    )
    await expect(args.onUpscale).toHaveBeenCalledWith("2")
  },
}

export const Selected: Story = {
  name: "Selecionada",
  args: { defaultSelected: ["2", "4"] },
  play: async ({ canvas, canvasElement, args }) => {
    await expect(
      tile(canvasElement, "Imagem 2 de 4, selecionada"),
    ).toBeVisible()
    await expect(
      tile(canvasElement, "Imagem 4 de 4, selecionada"),
    ).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Selecionar imagem 2" }),
    ).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(
      canvas.getByRole("button", { name: "Usar 2 no carrossel" }),
    )
    await expect(args.onUse).toHaveBeenCalledWith(["2", "4"])
  },
}

export const Redoing: Story = {
  name: "Refazendo uma",
  args: {
    images: swap("3", { state: "redoing", progress: 40 }),
    defaultSelected: ["2"],
    credits: { used: 5, left: 35 },
  },
  play: async ({ canvas, canvasElement }) => {
    const redoing = tile(canvasElement, "Imagem 3 de 4, refazendo")
    await expect(redoing).toHaveTextContent("Refazendo")
    await expect(within(redoing).queryAllByRole("button")).toHaveLength(0)
    redoing.focus()
    await userEvent.keyboard(" ")
    await expect(tile(canvasElement, "Imagem 3 de 4, refazendo")).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Usar 1 no post" }),
    ).toBeEnabled()
  },
}

export const Upscaling: Story = {
  name: "Ampliando 2x",
  args: {
    images: images.map((image) =>
      image.id === "1"
        ? { ...image, state: "upscaling" as const, progress: 70 }
        : image.id === "2"
          ? { ...image, upscaled: "2160×2700" }
          : image,
    ),
    defaultSelected: ["2"],
    credits: { used: 5, left: 35 },
  },
  play: async ({ canvas, canvasElement }) => {
    const busy = tile(canvasElement, "Imagem 1 de 4, ampliando 2x")
    await expect(busy).toHaveTextContent("Ampliando 2x")
    await expect(canvas.getByText("2x · 2160×2700")).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Usar 1 no post" }),
    ).toBeVisible()
    await expect(canvas.getByText("Usou 5 créditos · restam 35")).toBeVisible()
  },
}

export const OneFailed: Story = {
  name: "Uma falhou",
  args: {
    images: swap("3", { state: "failed", src: undefined }),
    credits: { used: 3, left: 37 },
  },
  play: async ({ canvas, canvasElement, args }) => {
    const failed = tile(canvasElement, "Imagem 3 de 4, não deu para gerar")
    await expect(failed).toHaveTextContent("Não deu para gerar")
    await userEvent.click(
      within(failed).getByRole("button", { name: "Tentar de novo" }),
    )
    await expect(args.onRetry).toHaveBeenCalledWith("3")
    await expect(
      canvas.getByText("Usou 3 créditos · restam 37 · a que falhou não conta"),
    ).toBeVisible()
  },
}

export const Blocked: Story = {
  name: "Bloqueada pela política",
  args: {
    status: "blocked",
    images: [],
    count: 4,
    reason:
      "Não posso gerar imagens que prometem resultado de tratamento, como “pele sem rugas em 7 dias”. Peça o kit em cena, sem promessa de efeito. Nenhum crédito foi usado.",
  },
  render: (args) => (
    <Surface width="w-[504px]">
      <GeneratedImages {...args} />
    </Surface>
  ),
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText("Não gerou as 4 imagens")).toBeVisible()
    await expect(canvas.getByText(/Nenhum crédito foi usado/)).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Editar pedido" }))
    await expect(args.onEditPrompt).toHaveBeenCalledOnce()
  },
}

/* Com uma imagem só, o cabeçalho fala dela no singular. */
export const BlockedOne: Story = {
  name: "Bloqueada, com uma imagem",
  args: { ...Blocked.args, count: 1 },
  render: Blocked.render,
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Não gerou a imagem")).toBeVisible()
  },
}

export const NoCredits: Story = {
  name: "Sem créditos",
  args: {
    status: "no-credits",
    images: [],
    count: 4,
    affordable: 2,
    reason:
      "Este pedido usa 4 créditos e restam 2. Os créditos renovam sex, 1 jan.",
  },
  render: (args) => (
    <Surface width="w-[504px]">
      <GeneratedImages {...args} />
    </Surface>
  ),
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText("Faltam créditos de imagem")).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Gerar 2 imagens" }),
    )
    await expect(args.onGenerateAffordable).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole("button", { name: "Ver planos" }))
    await expect(args.onSeePlans).toHaveBeenCalledOnce()
  },
}

const redone = swap("3", {
  versions: [
    { src: beach.src, alt: "Kit na areia, com nuvens altas" },
    { src: arch.src, alt: "Kit na pedra, com o mar ao fundo" },
  ],
})

const newAlt = "Kit Natal na areia, com nuvens altas e o mar ao fundo"

/* Enter abre o visualizador com as ações do quadro e as versões ‹ 1/2 ›; o texto alternativo se edita ali. */
export const Versions: Story = {
  name: "Refeita, com versões e texto alternativo no visualizador",
  args: { images: redone, onVersionChange: fn(), onAltChange: fn() },
  play: async ({ canvasElement, args }) => {
    const third = tile(canvasElement, "Imagem 3 de 4")
    const picture = () => third.querySelector("img")
    await expect(picture()).toHaveAttribute("src", arch.src)
    third.focus()
    await userEvent.keyboard("{Enter}")
    const viewer = await openedViewer()
    const dialog = screen.getByRole("dialog", { name: "Imagens geradas" })
    const live = () => dialog.querySelector("[data-slot=announcer]")
    await expect(
      viewer.getByRole("group", { name: "Versão 2 de 2" }),
    ).toHaveTextContent("2/2")
    await userEvent.click(
      viewer.getByRole("button", { name: "Versão anterior" }),
    )
    await expect(
      viewer.getByRole("group", { name: "Versão 1 de 2" }),
    ).toHaveTextContent("1/2")
    await expect(args.onVersionChange).toHaveBeenCalledWith("3", 0)
    await waitFor(() => expect(live()).toHaveTextContent("Versão 1 de 2"))
    await expect(
      viewer.getByRole("img", { name: "Kit na areia, com nuvens altas" }),
    ).toHaveAttribute("src", beach.src)
    await userEvent.click(viewer.getByRole("button", { name: "Ampliar 2x" }))
    await expect(args.onUpscale).toHaveBeenCalledWith("3")
    await userEvent.click(
      viewer.getByRole("button", { name: "Editar texto alternativo" }),
    )
    const field = await screen.findByRole("textbox", {
      name: "Texto alternativo",
    })
    await waitFor(() => expect(field).toHaveFocus())
    await expect(field).toHaveValue("Kit na areia, com nuvens altas")
    await userEvent.keyboard("{ArrowRight}0")
    await expect(countOf()).toHaveTextContent("3 / 4")
    await userEvent.clear(field)
    await userEvent.type(field, newAlt)
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }))
    await expect(args.onAltChange).toHaveBeenCalledWith("3", newAlt, 0)
    await waitFor(() =>
      expect(live()).toHaveTextContent("Texto alternativo salvo"),
    )
    await waitFor(() =>
      expect(viewer.getByRole("img", { name: newAlt })).toBeVisible(),
    )
    await expect(viewer.getByText(newAlt, { selector: "span" })).toBeVisible()
    await userEvent.click(
      viewer.getByRole("button", { name: "Próxima versão" }),
    )
    await expect(
      viewer.getByRole("img", { name: "Kit na pedra, com o mar ao fundo" }),
    ).toHaveAttribute("src", arch.src)
    await userEvent.click(
      viewer.getByRole("button", { name: "Versão anterior" }),
    )
    await expect(viewer.getByRole("img", { name: newAlt })).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await expect(picture()).toHaveAttribute("src", beach.src)
    await expect(picture()).toHaveAttribute("alt", newAlt)
    await waitFor(() => expect(third).toHaveFocus())
    await userEvent.keyboard("{Enter}")
    const again = await openedViewer()
    await expect(
      again.getByRole("group", { name: "Versão 1 de 2" }),
    ).toBeVisible()
  },
}

const insideScreen = async (element: Element) => {
  const box = element.getBoundingClientRect()
  await expect(box.left).toBeGreaterThanOrEqual(0)
  await expect(box.right).toBeLessThanOrEqual(window.innerWidth)
  await expect(box.top).toBeGreaterThanOrEqual(0)
}

const overlaps = (a: DOMRect, b: DOMRect) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom

/* A 360px, as ações e as versões quebram linha dentro da tela e não cobrem o botão de ajustar, que aparece com zoom. */
export const PhoneViewer: Story = {
  name: "No celular, o visualizador com versões (360px)",
  args: { images: redone, onVersionChange: fn(), onAltChange: fn() },
  parameters: {
    layout: "fullscreen",
    viewport: {
      options: {
        phone: {
          name: "Celular",
          styles: { width: "360px", height: "640px" },
          type: "mobile",
        },
      },
    },
  },
  globals: { viewport: { value: "phone", isRotated: false } },
  render: (args) => (
    <Surface width="w-[360px]">
      <GeneratedImages {...args} />
    </Surface>
  ),
  play: async ({ canvasElement, args }) => {
    await expect(window.innerWidth).toBe(360)
    const third = tile(canvasElement, "Imagem 3 de 4")
    await userEvent.click(third.querySelector("img") as HTMLElement)
    const viewer = await openedViewer()
    const versions = viewer.getByRole("group", { name: "Versão 2 de 2" })
    const buttons = viewer.getAllByRole("button")
    for (const element of [...buttons, versions]) await insideScreen(element)
    await userEvent.click(
      viewer.getByRole("button", { name: "Versão anterior" }),
    )
    await expect(args.onVersionChange).toHaveBeenCalledWith("3", 0)
    await expect(
      viewer.getByRole("img", { name: "Kit na areia, com nuvens altas" }),
    ).toHaveAttribute("src", beach.src)
    await userEvent.keyboard("+")
    const fit = viewer.getByRole("button", { name: "Ajustar à tela" })
    await insideScreen(fit)
    for (const button of viewer.getAllByRole("button"))
      if (button !== fit)
        await expect(
          overlaps(button.getBoundingClientRect(), fit.getBoundingClientRect()),
        ).toBe(false)
    await userEvent.click(fit)
    await userEvent.click(
      viewer.getByRole("button", { name: "Editar texto alternativo" }),
    )
    const field = await screen.findByRole("textbox", {
      name: "Texto alternativo",
    })
    await insideScreen(field.closest("[popover]") as Element)
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(field).not.toBeVisible())
    await expect(
      screen.getByRole("dialog", { name: "Imagens geradas" }),
    ).toBeVisible()
  },
}

/* Com movimento reduzido, o brilho dos quadros e a barra de progresso ficam parados. */
export const GeneratingReduced: Story = {
  name: "Gerando, com movimento reduzido",
  args: Generating.args,
  render: (args) => (
    <div data-motion="reduce">
      <Surface>
        <GeneratedImages {...args} />
      </Surface>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const shine = canvasElement.querySelectorAll("[data-slot=skeleton-shimmer]")
    await expect(shine).toHaveLength(2)
    for (const element of shine)
      await expect(getComputedStyle(element).animationName).toBe("none")
    const bar = tile(canvasElement, "Imagem 3 de 4, gerando").querySelector(
      "[style*=width]",
    )
    await expect((bar as HTMLElement).style.width).toBe("62%")
    await expect(getComputedStyle(bar as Element).transitionProperty).toBe(
      "none",
    )
  },
}

/* Com ponteiro de toque, o padrão `auto` já põe as ações embaixo: o app não precisa detectar nada. */
export const Phone: Story = {
  name: "No celular (360px, ações sempre visíveis)",
  args: { defaultSelected: ["2"] },
  beforeEach: () => {
    const real = window.matchMedia.bind(window)
    const touch = spyOn(window, "matchMedia").mockImplementation((query) =>
      query === TOUCH_QUERY
        ? ({
            matches: true,
            media: query,
            onchange: null,
            addEventListener: () => undefined,
            removeEventListener: () => undefined,
            addListener: () => undefined,
            removeListener: () => undefined,
            dispatchEvent: () => false,
          } satisfies MediaQueryList)
        : real(query),
    )
    return () => touch.mockRestore()
  },
  render: (args) => (
    <Surface width="w-[360px]">
      <GeneratedImages {...args} />
    </Surface>
  ),
  play: async ({ canvas, canvasElement }) => {
    const select = canvas.getByRole("button", { name: "Selecionar imagem 1" })
    await expect(select).toBeVisible()
    await expect(columnsOf(canvasElement)).toBe(2)
    await userEvent.click(select)
    await expect(select).toHaveAttribute("aria-pressed", "true")
    await expect(
      tile(canvasElement, "Imagem 1 de 4, selecionada"),
    ).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Usar 2 no carrossel" }),
    ).toBeVisible()
    await userEvent.click(select)
  },
}

/* Só da story: o botão de fora faz a próxima imagem chegar, como faria o servidor. */
function Arriving(args: React.ComponentProps<typeof GeneratedImages>) {
  const [ready, setReady] = React.useState(2)
  const list = images.map((image, index) =>
    index < ready
      ? image
      : { ...image, state: "generating" as const, progress: 30 },
  )
  return (
    <div className="grid justify-items-start gap-3">
      <Button variant="raised" size="sm" onClick={() => setReady(ready + 1)}>
        Chegar a próxima imagem
      </Button>
      <Surface>
        <GeneratedImages
          {...args}
          images={list}
          status={ready < images.length ? "generating" : "ready"}
        />
      </Surface>
    </div>
  )
}

export const ArrivingOneByOne: Story = {
  name: "Chegando uma a uma, com o aviso de prontas",
  render: (args) => <Arriving {...args} />,
  play: async ({ canvas, canvasElement }) => {
    const live = () =>
      canvasElement.querySelector(
        '[data-slot="generated-images"] > [data-slot=announcer]',
      )
    await expect(live()).toHaveTextContent("")
    const arrive = canvas.getByRole("button", {
      name: "Chegar a próxima imagem",
    })
    await userEvent.click(arrive)
    await expect(canvas.getByText("3 de 4 prontas")).toBeVisible()
    await expect(live()).toHaveTextContent("")
    await userEvent.click(arrive)
    await waitFor(() => expect(live()).toHaveTextContent("4 imagens prontas"))
  },
}

/* Só da story: Refazer passa a imagem para `redoing`, e o botão de fora termina o refazer, como faria o servidor. */
function RedoAlone(args: React.ComponentProps<typeof GeneratedImages>) {
  const [state, setState] = React.useState<"ready" | "redoing">("ready")
  return (
    <div className="grid justify-items-start gap-3">
      <Button variant="raised" size="sm" onClick={() => setState("ready")}>
        Terminar de refazer
      </Button>
      <Surface>
        <GeneratedImages
          {...args}
          images={[{ ...images[0], state }]}
          onRedo={(id) => {
            args.onRedo?.(id)
            setState("redoing")
          }}
        />
      </Surface>
    </div>
  )
}

/* A única imagem sai do visualizador ao refazer: ele fecha e não reabre sozinho quando ela volta. */
export const RedoFromViewer: Story = {
  name: "Refazer pelo visualizador, com uma imagem",
  render: (args) => <RedoAlone {...args} />,
  play: async ({ canvas, canvasElement, args }) => {
    tile(canvasElement, "Imagem 1 de 1").focus()
    await userEvent.keyboard("{Enter}")
    const viewer = await openedViewer()
    await userEvent.click(viewer.getByRole("button", { name: "Refazer" }))
    await expect(args.onRedo).toHaveBeenCalledWith("1")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() =>
      expect(tile(canvasElement, "Imagem 1 de 1, refazendo")).toHaveFocus(),
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Terminar de refazer" }),
    )
    await expect(tile(canvasElement, "Imagem 1 de 1")).toBeVisible()
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
    await expect(screen.queryByRole("dialog")).toBeNull()
  },
}

/* Só da story: o app passa a imagem para `redoing` assim que a pessoa pede, como faria o servidor. */
function RedoInPlace(args: React.ComponentProps<typeof GeneratedImages>) {
  const [state, setState] = React.useState<"ready" | "redoing">("ready")
  return (
    <Surface>
      <GeneratedImages
        {...args}
        images={[{ ...images[1], state }]}
        onRedo={() => setState("redoing")}
      />
    </Surface>
  )
}

/* O Refazer do quadro some quando a imagem passa a refazer: o foco fica no quadro, e não cai no body. */
export const RedoKeepsFocus: Story = {
  name: "Refazer pelo quadro, com o foco no quadro",
  render: (args) => <RedoInPlace {...args} />,
  play: async ({ canvas, canvasElement }) => {
    canvas.getByRole("button", { name: "Refazer imagem 1" }).focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(tile(canvasElement, "Imagem 1 de 1, refazendo")).toHaveFocus(),
    )
  },
}

/* Só da story: o app gera as imagens que os créditos pagam, que entram na fila. */
function SpendLeftover(args: React.ComponentProps<typeof GeneratedImages>) {
  const [spent, setSpent] = React.useState(false)
  const queued = images
    .slice(0, 2)
    .map((image) => ({ ...image, state: "queued" as const }))
  return (
    <Surface width="w-[504px]">
      <GeneratedImages
        {...args}
        status={spent ? "generating" : "no-credits"}
        images={spent ? queued : []}
        count={spent ? 2 : 4}
        onGenerateAffordable={() => setSpent(true)}
      />
    </Surface>
  )
}

/* "Gerar 2 imagens" some quando o bloco passa a gerar: o foco vai ao primeiro quadro. */
export const AffordableKeepsFocus: Story = {
  name: "Gerar o que os créditos pagam, com o foco no primeiro quadro",
  args: { affordable: 2, reason: "Este pedido usa 4 créditos e restam 2." },
  render: (args) => <SpendLeftover {...args} />,
  play: async ({ canvas, canvasElement }) => {
    canvas.getByRole("button", { name: "Gerar 2 imagens" }).focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(tile(canvasElement, "Imagem 1 de 2, na fila")).toHaveFocus(),
    )
  },
}
