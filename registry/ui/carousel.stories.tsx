import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import { Button } from "./button"
import {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
  CarouselViewport,
} from "./carousel"

const meta = {
  title: "Componentes/Carousel",
  component: Carousel,
  tags: ["autodocs"],
} satisfies Meta<typeof Carousel>

export default meta
type Story = StoryObj<typeof meta>

const fotos = sampleImages.slice(0, 5)

/* Com `aria-label`, o nome é o seu; sem ele, o slide se chama "1 de 5". */
function Slides({ className }: { className?: string }) {
  return fotos.map((foto, index) => (
    <CarouselItem
      key={foto.src}
      aria-label={`Imagem ${index + 1} de ${fotos.length}`}
      className={className}
    >
      <img
        src={foto.src}
        alt={foto.alt}
        draggable={false}
        className="aspect-4/5 size-full rounded-xl object-cover"
      />
    </CarouselItem>
  ))
}

const activeSlide = (root: HTMLElement) =>
  [...root.querySelectorAll("[data-slot=carousel-item]")].findIndex((slide) =>
    slide.hasAttribute("data-active"),
  )

const slideNames = (root: HTMLElement) =>
  [...root.querySelectorAll("[data-slot=carousel-item]")].map((slide) =>
    slide.getAttribute("aria-label"),
  )

/* Anterior e Próximo ficam no Tab nas pontas, com `aria-disabled`; no viewport, as setas, Home e End trocam o slide. */
export const Default: Story = {
  render: () => (
    <Carousel
      aria-label="Fotos do post"
      className="flex w-96 items-center gap-2"
    >
      <CarouselPrevious />
      <CarouselViewport className="flex-1 rounded-xl">
        <CarouselContent>
          <Slides />
        </CarouselContent>
      </CarouselViewport>
      <CarouselNext />
    </Carousel>
  ),
  play: async ({ canvas, canvasElement }) => {
    const region = canvas.getByRole("region", { name: "Fotos do post" })
    await expect(region).toHaveAttribute("aria-roledescription", "carrossel")
    const previous = canvas.getByRole("button", { name: "Slide anterior" })
    const next = canvas.getByRole("button", { name: "Próximo slide" })
    await expect(previous).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(next)
    await waitFor(() => expect(activeSlide(canvasElement)).toBe(1))
    await expect(previous).not.toHaveAttribute("aria-disabled", "true")
    next.blur()
    await userEvent.tab()
    await expect(previous).toHaveFocus()
    await userEvent.tab()
    await expect(
      canvasElement.querySelector("[data-slot=carousel-viewport]"),
    ).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}")
    await waitFor(() => expect(activeSlide(canvasElement)).toBe(2))
    await userEvent.keyboard("{End}")
    await waitFor(() => expect(activeSlide(canvasElement)).toBe(4))
    await waitFor(() => expect(next).toHaveAttribute("aria-disabled", "true"))
    await userEvent.keyboard("{Home}")
    await waitFor(() => expect(activeSlide(canvasElement)).toBe(0))
    await expect(
      await canvas.findByRole("group", { name: "Imagem 1 de 5" }),
    ).toHaveAttribute("aria-roledescription", "slide")
  },
}

/* Os botões por cima da foto, como na prévia de um post: somem na ponta, a menos que tenham o foco. */
export const Overlay: Story = {
  render: function Overlay() {
    const [page, setPage] = React.useState(1)
    const arrow =
      "absolute top-1/2 z-10 size-7 -translate-y-1/2 border-0 bg-paper text-paper-ink shadow-control hover:bg-paper hover:text-paper-ink data-disabled:not-focus:hidden"
    return (
      <div className="w-80">
        <Carousel aria-label="Mídia do post" page={page} onPageChange={setPage}>
          <CarouselViewport>
            <CarouselContent className="gap-0">
              <Slides className="[&_img]:rounded-none" />
            </CarouselContent>
          </CarouselViewport>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 right-2.5 rounded-full bg-media-scrim px-1.75 text-[11px] leading-5 text-white tabular-nums"
          >
            {page}/{fotos.length}
          </span>
          <CarouselPrevious
            aria-label="Imagem anterior"
            className={`${arrow} left-2`}
          />
          <CarouselNext
            aria-label="Próxima imagem"
            className={`${arrow} right-2`}
          />
        </Carousel>
      </div>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const previous = canvasElement.querySelector(
      "[data-slot=carousel-previous]",
    )
    await expect(previous).toHaveAttribute("aria-label", "Imagem anterior")
    await expect(previous).not.toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Próxima imagem" }),
    )
    await waitFor(() => expect(canvas.getByText("2/5")).toBeInTheDocument())
    await expect(previous).toBeVisible()
  },
}

/* Os indicadores são uma lista de abas: uma parada de Tab, setas e Home/End mostram a página. */
export const Indicators: Story = {
  render: () => (
    <Carousel aria-label="Variações do criativo" className="grid w-80 gap-2">
      <CarouselViewport className="rounded-xl">
        <CarouselContent>
          <Slides />
        </CarouselContent>
      </CarouselViewport>
      <CarouselIndicatorGroup aria-label="Escolha a variação">
        {fotos.map((foto) => (
          <CarouselIndicator key={foto.src} />
        ))}
      </CarouselIndicatorGroup>
    </Carousel>
  ),
  play: async ({ canvas, canvasElement }) => {
    const tabs = canvas.getAllByRole("tab")
    await expect(tabs[0]).toHaveAccessibleName("Página 1")
    await expect(tabs[0]).toHaveAttribute("aria-selected", "true")
    await expect(tabs[0].getBoundingClientRect().width).toBe(24)
    await userEvent.click(tabs[2])
    await waitFor(() => expect(activeSlide(canvasElement)).toBe(2))
    await expect(tabs[2]).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(tabs[3]).toHaveFocus()
    await waitFor(() => expect(activeSlide(canvasElement)).toBe(3))
    await userEvent.keyboard("{Home}")
    await waitFor(() =>
      expect(tabs[0]).toHaveAttribute("aria-selected", "true"),
    )
    await userEvent.tab({ shift: true })
    await userEvent.tab()
    await expect(tabs[0]).toHaveFocus()
  },
}

/* Três por vez: a largura do slide desconta os dois `gap-4` do conteúdo. */
export const SeveralPerView: Story = {
  render: () => (
    <Carousel
      aria-label="Ideias de conteúdo"
      slidesPerPage="auto"
      className="flex w-[34rem] items-center gap-2"
    >
      <CarouselPrevious />
      <CarouselViewport className="flex-1 rounded-xl">
        <CarouselContent>
          <Slides className="basis-[calc((100%-2rem)/3)]" />
        </CarouselContent>
      </CarouselViewport>
      <CarouselNext />
    </Carousel>
  ),
  play: async ({ canvas, canvasElement }) => {
    const slides = canvasElement.querySelectorAll("[data-slot=carousel-item]")
    await waitFor(() =>
      expect(canvasElement.querySelectorAll("[data-in-view]")).toHaveLength(3),
    )
    await userEvent.click(canvas.getByRole("button", { name: "Próximo slide" }))
    await waitFor(() => expect(slides[4]).toHaveAttribute("data-in-view"))
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Próximo slide" }),
      ).toHaveAttribute("aria-disabled", "true"),
    )
  },
}

/* Com `loop`, o Próximo na última volta à primeira e nunca fica desabilitado. */
export const Loop: Story = {
  render: () => (
    <Carousel
      aria-label="Depoimentos"
      loop
      defaultPage={5}
      className="flex w-96 items-center gap-2"
    >
      <CarouselPrevious />
      <CarouselViewport className="flex-1 rounded-xl">
        <CarouselContent>
          <Slides />
        </CarouselContent>
      </CarouselViewport>
      <CarouselNext />
    </Carousel>
  ),
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(activeSlide(canvasElement)).toBe(4))
    const next = canvas.getByRole("button", { name: "Próximo slide" })
    await expect(next).not.toHaveAttribute("aria-disabled", "true")
    await userEvent.click(next)
    await waitFor(() => expect(activeSlide(canvasElement)).toBe(0))
  },
}

/* Gira sozinho; o botão pausa e o nome diz o que ele faz. O foco do teclado entrando também para. */
export const Autoplay: Story = {
  render: () => (
    <Carousel
      aria-label="Destaques da semana"
      loop
      defaultPlaying
      interval={4000}
      className="grid w-80 gap-2"
    >
      <CarouselViewport className="rounded-xl">
        <CarouselContent>
          <Slides />
        </CarouselContent>
      </CarouselViewport>
      <div className="flex items-center justify-between">
        <CarouselPlayToggle />
        <CarouselIndicatorGroup aria-label="Escolha o destaque">
          {fotos.map((foto) => (
            <CarouselIndicator key={foto.src} />
          ))}
        </CarouselIndicatorGroup>
      </div>
    </Carousel>
  ),
  play: async ({ canvas }) => {
    const region = canvas.getByRole("region", { name: "Destaques da semana" })
    await expect(region).toHaveAttribute("data-playing")
    const toggle = canvas.getByRole("button", { name: "Pausar a rotação" })
    await userEvent.click(toggle)
    await expect(region).not.toHaveAttribute("data-playing")
    await expect(toggle).toHaveAccessibleName("Girar os slides")
    await userEvent.keyboard(" ")
    await expect(region).toHaveAttribute("data-playing")
    await expect(toggle).toHaveAccessibleName("Pausar a rotação")
    toggle.blur()
    await userEvent.tab()
    await waitFor(() => expect(region).not.toHaveAttribute("data-playing"))
  },
}

/* Na vertical basta a altura do viewport: cada slide ocupa a altura dele, e as setas de cima e de baixo trocam o slide. */
export const Vertical: Story = {
  render: () => (
    <Carousel
      aria-label="Stories da semana"
      orientation="vertical"
      className="flex flex-col items-center gap-2"
    >
      <CarouselPrevious />
      <CarouselViewport className="h-80 w-64">
        <CarouselContent>
          <Slides className="[&_img]:aspect-auto" />
        </CarouselContent>
      </CarouselViewport>
      <CarouselNext />
    </Carousel>
  ),
  play: async ({ canvas, canvasElement }) => {
    const viewport = canvasElement.querySelector(
      "[data-slot=carousel-viewport]",
    ) as HTMLElement
    const [first] = canvasElement.querySelectorAll("[data-slot=carousel-item]")
    await expect(first.getBoundingClientRect().height).toBe(
      viewport.clientHeight,
    )
    const next = canvas.getByRole("button", { name: "Próximo slide" })
    await expect(
      getComputedStyle(next.querySelector("svg") as Element).rotate,
    ).toBe("90deg")
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.keyboard("{ArrowDown}")
    await waitFor(() => expect(activeSlide(canvasElement)).toBe(1))
    await userEvent.keyboard("{ArrowRight}")
    await new Promise((resolve) => setTimeout(resolve, 300))
    await expect(activeSlide(canvasElement)).toBe(1)
  },
}

/* Sem `aria-label`, cada slide se chama "N de M" e o nome acompanha a troca ou a saída de um slide, quando o ui-sdk reescreve os outros em inglês. */
export const DefaultNames: Story = {
  render: function DefaultNames() {
    const [order, setOrder] = React.useState(fotos)
    return (
      <div className="grid w-80 gap-2">
        <Carousel aria-label="Fotos do post">
          <CarouselViewport className="rounded-xl">
            <CarouselContent>
              {order.map((foto) => (
                <CarouselItem key={foto.src} data-src={foto.src}>
                  <img
                    src={foto.src}
                    alt={foto.alt}
                    draggable={false}
                    className="aspect-4/5 size-full rounded-xl object-cover"
                  />
                </CarouselItem>
              ))}
            </CarouselContent>
          </CarouselViewport>
        </Carousel>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setOrder(([first, , ...rest]) => [
                first,
                sampleImages[5],
                ...rest,
              ])
            }
          >
            Trocar a segunda foto
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setOrder((list) => list.slice(0, -1))}
          >
            Tirar a última
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setOrder((list) => list.slice(1))}
          >
            Tirar a primeira
          </Button>
        </div>
      </div>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const expected = (total: number) =>
      Array.from({ length: total }, (_, index) => `${index + 1} de ${total}`)
    await waitFor(() => expect(slideNames(canvasElement)).toEqual(expected(5)))
    await expect(canvas.getByRole("group", { name: "1 de 5" })).toHaveAttribute(
      "aria-roledescription",
      "slide",
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Trocar a segunda foto" }),
    )
    const novo = `[data-src="${sampleImages[5].src}"]`
    await waitFor(() =>
      expect(canvasElement.querySelector(novo)).toHaveAttribute(
        "aria-label",
        "2 de 5",
      ),
    )
    await waitFor(() => expect(slideNames(canvasElement)).toEqual(expected(5)))
    await userEvent.click(
      canvas.getByRole("button", { name: "Tirar a última" }),
    )
    await waitFor(() => expect(slideNames(canvasElement)).toEqual(expected(4)))
    await userEvent.click(
      canvas.getByRole("button", { name: "Tirar a primeira" }),
    )
    await waitFor(() => expect(slideNames(canvasElement)).toEqual(expected(3)))
    await new Promise((resolve) => requestAnimationFrame(resolve))
    await expect(slideNames(canvasElement)).toEqual(expected(3))
  },
}

const slideName = (english: boolean, index: number) =>
  english ? `${index + 1} of ${fotos.length}` : `Foto ${index + 1}`

/* O nome que vem no elemento do `render` é do autor, mesmo no formato "N of M": muda com ele e o "N de M" não volta por cima. */
export const NameInRender: Story = {
  render: function NameInRender() {
    const [english, setEnglish] = React.useState(false)
    return (
      <div className="grid w-80 gap-2">
        <Carousel aria-label="Fotos do post">
          <CarouselViewport className="rounded-xl">
            <CarouselContent>
              {fotos.map((foto, index) => (
                <CarouselItem
                  key={foto.src}
                  render={
                    // biome-ignore lint/a11y/useAriaPropsSupportedByRole: o ui-sdk põe role="group" no slide
                    <div aria-label={slideName(english, index)} />
                  }
                >
                  <img
                    src={foto.src}
                    alt={foto.alt}
                    draggable={false}
                    className="aspect-4/5 size-full rounded-xl object-cover"
                  />
                </CarouselItem>
              ))}
            </CarouselContent>
          </CarouselViewport>
        </Carousel>
        <Button variant="outline" size="sm" onClick={() => setEnglish(true)}>
          Trocar o nome
        </Button>
      </div>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const names = (english: boolean) =>
      fotos.map((_, index) => slideName(english, index))
    await waitFor(() => expect(slideNames(canvasElement)).toEqual(names(false)))
    await userEvent.click(canvas.getByRole("button", { name: "Trocar o nome" }))
    await waitFor(() => expect(slideNames(canvasElement)).toEqual(names(true)))
  },
}
