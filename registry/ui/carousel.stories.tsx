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
  title: "Components/Carousel",
  component: Carousel,
  tags: ["autodocs"],
} satisfies Meta<typeof Carousel>

export default meta
type Story = StoryObj<typeof meta>

const photos = sampleImages.slice(0, 5)

/* With `aria-label`, the name is yours; without it, the slide is called "1 of 5". */
function Slides({ className }: { className?: string }) {
  return photos.map((photo, index) => (
    <CarouselItem
      key={photo.src}
      aria-label={`Image ${index + 1} of ${photos.length}`}
      className={className}
    >
      <img
        src={photo.src}
        alt={photo.alt}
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

/* Previous and Next stay in the Tab order at the ends, with `aria-disabled`; in the viewport, arrows, Home and End change the slide. */
export const Default: Story = {
  render: () => (
    <Carousel aria-label="Post photos" className="flex w-96 items-center gap-2">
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
    const region = canvas.getByRole("region", { name: "Post photos" })
    await expect(region).toHaveAttribute("aria-roledescription", "carousel")
    const previous = canvas.getByRole("button", { name: "Previous slide" })
    const next = canvas.getByRole("button", { name: "Next slide" })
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
      await canvas.findByRole("group", { name: "Image 1 of 5" }),
    ).toHaveAttribute("aria-roledescription", "slide")
  },
}

/* The buttons over the photo, as in a post preview: hidden at the ends unless they have focus. */
export const Overlay: Story = {
  render: function Overlay() {
    const [page, setPage] = React.useState(1)
    const arrow =
      "absolute top-1/2 z-10 size-7 -translate-y-1/2 border-0 bg-paper text-paper-ink shadow-control hover:bg-paper hover:text-paper-ink data-disabled:not-focus:hidden"
    return (
      <div className="w-80">
        <Carousel aria-label="Post media" page={page} onPageChange={setPage}>
          <CarouselViewport>
            <CarouselContent className="gap-0">
              <Slides className="[&_img]:rounded-none" />
            </CarouselContent>
          </CarouselViewport>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 right-2.5 rounded-full bg-media-scrim px-1.75 text-[11px] leading-5 text-white tabular-nums"
          >
            {page}/{photos.length}
          </span>
          <CarouselPrevious
            aria-label="Previous image"
            className={`${arrow} left-2`}
          />
          <CarouselNext
            aria-label="Next image"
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
    await expect(previous).toHaveAttribute("aria-label", "Previous image")
    await expect(previous).not.toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Next image" }))
    await waitFor(() => expect(canvas.getByText("2/5")).toBeInTheDocument())
    await expect(previous).toBeVisible()
  },
}

/* The indicators are a tab list: a single Tab stop, and arrows and Home/End show the page. */
export const Indicators: Story = {
  render: () => (
    <Carousel aria-label="Creative variations" className="grid w-80 gap-2">
      <CarouselViewport className="rounded-xl">
        <CarouselContent>
          <Slides />
        </CarouselContent>
      </CarouselViewport>
      <CarouselIndicatorGroup aria-label="Choose the variation">
        {photos.map((photo) => (
          <CarouselIndicator key={photo.src} />
        ))}
      </CarouselIndicatorGroup>
    </Carousel>
  ),
  play: async ({ canvas, canvasElement }) => {
    const tabs = canvas.getAllByRole("tab")
    await expect(tabs[0]).toHaveAccessibleName("Page 1")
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

/* Three at a time: the slide width subtracts the content's two `gap-4`. */
export const SeveralPerView: Story = {
  render: () => (
    <Carousel
      aria-label="Content ideas"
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
    await userEvent.click(canvas.getByRole("button", { name: "Next slide" }))
    await waitFor(() => expect(slides[4]).toHaveAttribute("data-in-view"))
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Next slide" }),
      ).toHaveAttribute("aria-disabled", "true"),
    )
  },
}

/* With `loop`, Next on the last slide goes back to the first and is never disabled. */
export const Loop: Story = {
  render: () => (
    <Carousel
      aria-label="Testimonials"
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
    const next = canvas.getByRole("button", { name: "Next slide" })
    await expect(next).not.toHaveAttribute("aria-disabled", "true")
    await userEvent.click(next)
    await waitFor(() => expect(activeSlide(canvasElement)).toBe(0))
  },
}

/* Rotates on its own; the button pauses it and its name says what it does. Keyboard focus coming in also stops it. */
export const Autoplay: Story = {
  render: () => (
    <Carousel
      aria-label="Highlights of the week"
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
        <CarouselIndicatorGroup aria-label="Choose the highlight">
          {photos.map((photo) => (
            <CarouselIndicator key={photo.src} />
          ))}
        </CarouselIndicatorGroup>
      </div>
    </Carousel>
  ),
  play: async ({ canvas }) => {
    const region = canvas.getByRole("region", {
      name: "Highlights of the week",
    })
    await expect(region).toHaveAttribute("data-playing")
    const toggle = canvas.getByRole("button", { name: "Pause the rotation" })
    await userEvent.click(toggle)
    await expect(region).not.toHaveAttribute("data-playing")
    await expect(toggle).toHaveAccessibleName("Rotate the slides")
    await userEvent.keyboard(" ")
    await expect(region).toHaveAttribute("data-playing")
    await expect(toggle).toHaveAccessibleName("Pause the rotation")
    toggle.blur()
    await userEvent.tab()
    await waitFor(() => expect(region).not.toHaveAttribute("data-playing"))
  },
}

/* Vertical only needs the viewport height: each slide fills it, and the up and down arrows change the slide. */
export const Vertical: Story = {
  render: () => (
    <Carousel
      aria-label="Stories of the week"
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
    const next = canvas.getByRole("button", { name: "Next slide" })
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

/* Without `aria-label`, each slide is called "N of M" and the name follows when a slide is replaced, removed or moved. */
export const DefaultNames: Story = {
  render: function DefaultNames() {
    const [order, setOrder] = React.useState(photos)
    return (
      <div className="grid w-80 gap-2">
        <Carousel aria-label="Post photos">
          <CarouselViewport className="rounded-xl">
            <CarouselContent>
              {order.map((photo) => (
                <CarouselItem key={photo.src} data-src={photo.src}>
                  <img
                    src={photo.src}
                    alt={photo.alt}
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
            Replace the second photo
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setOrder((list) => list.slice(0, -1))}
          >
            Remove the last one
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setOrder((list) => list.slice(1))}
          >
            Remove the first one
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setOrder((list) => [...list].reverse())}
          >
            Reverse the order
          </Button>
        </div>
      </div>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const expected = (total: number) =>
      Array.from({ length: total }, (_, index) => `${index + 1} of ${total}`)
    await waitFor(() => expect(slideNames(canvasElement)).toEqual(expected(5)))
    await expect(canvas.getByRole("group", { name: "1 of 5" })).toHaveAttribute(
      "aria-roledescription",
      "slide",
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Replace the second photo" }),
    )
    const added = `[data-src="${sampleImages[5].src}"]`
    await waitFor(() =>
      expect(canvasElement.querySelector(added)).toHaveAttribute(
        "aria-label",
        "2 of 5",
      ),
    )
    await waitFor(() => expect(slideNames(canvasElement)).toEqual(expected(5)))
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove the last one" }),
    )
    await waitFor(() => expect(slideNames(canvasElement)).toEqual(expected(4)))
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove the first one" }),
    )
    await waitFor(() => expect(slideNames(canvasElement)).toEqual(expected(3)))
    await new Promise((resolve) => requestAnimationFrame(resolve))
    await expect(slideNames(canvasElement)).toEqual(expected(3))
    await userEvent.click(
      canvas.getByRole("button", { name: "Reverse the order" }),
    )
    await waitFor(() => expect(slideNames(canvasElement)).toEqual(expected(3)))
    await waitFor(() => {
      const viewport = canvasElement.querySelector(
        "[data-slot=carousel-viewport]",
      )
      const slides = [
        ...canvasElement.querySelectorAll<HTMLElement>(
          "[data-slot=carousel-item]",
        ),
      ]
      const left = viewport?.getBoundingClientRect().left ?? Number.NaN
      const shown = slides.findIndex(
        (slide) => Math.abs(slide.getBoundingClientRect().left - left) < 2,
      )
      expect(shown).toBeGreaterThanOrEqual(0)
      expect(activeSlide(canvasElement)).toBe(shown)
      expect(slides.map((slide) => slide.inert)).toEqual(
        slides.map((_, index) => index !== shown),
      )
    })
  },
}

const slideName = (numbered: boolean, index: number) =>
  numbered ? `${index + 1} of ${photos.length}` : `Photo ${index + 1}`

/* The name on the `render` element is the author's, even as "N of M": it changes with them and the default doesn't come back over it. */
export const NameInRender: Story = {
  render: function NameInRender() {
    const [numbered, setNumbered] = React.useState(false)
    return (
      <div className="grid w-80 gap-2">
        <Carousel aria-label="Post photos">
          <CarouselViewport className="rounded-xl">
            <CarouselContent>
              {photos.map((photo, index) => (
                <CarouselItem
                  key={photo.src}
                  render={
                    // biome-ignore lint/a11y/useAriaPropsSupportedByRole: the ui-sdk sets role="group" on the slide
                    <div aria-label={slideName(numbered, index)} />
                  }
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    draggable={false}
                    className="aspect-4/5 size-full rounded-xl object-cover"
                  />
                </CarouselItem>
              ))}
            </CarouselContent>
          </CarouselViewport>
        </Carousel>
        <Button variant="outline" size="sm" onClick={() => setNumbered(true)}>
          Change the name
        </Button>
      </div>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const names = (numbered: boolean) =>
      photos.map((_, index) => slideName(numbered, index))
    await waitFor(() => expect(slideNames(canvasElement)).toEqual(names(false)))
    await userEvent.click(
      canvas.getByRole("button", { name: "Change the name" }),
    )
    await waitFor(() => expect(slideNames(canvasElement)).toEqual(names(true)))
  },
}
