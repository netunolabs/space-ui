import { useState } from "react"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "@/components/ui/carousel"

const slides = [
  {
    src: "/scenery/calm-sea.jpg",
    alt: "Calm sea under tall clouds, with an ox cart on the shore",
  },
  {
    src: "/scenery/white-terraces.jpg",
    alt: "White terraces stepping down to a lake under a cloudy sky",
  },
  {
    src: "/scenery/twilight.jpg",
    alt: "Red twilight sky over a lake between dark hills",
  },
]

const arrow =
  "absolute top-1/2 z-10 size-7 -translate-y-1/2 border-0 bg-paper text-paper-ink shadow-control hover:bg-paper hover:text-paper-ink data-disabled:not-focus:invisible"

export default function CarouselPostPreview() {
  const [page, setPage] = useState(1)

  return (
    <figure className="w-72 overflow-hidden rounded-xl border bg-background">
      <Carousel aria-label="Post media" page={page} onPageChange={setPage}>
        <CarouselViewport>
          <CarouselContent className="gap-0">
            {slides.map((slide, index) => (
              <CarouselItem
                key={slide.src}
                aria-label={`Photo ${index + 1} of ${slides.length}`}
              >
                <img
                  src={slide.src}
                  alt={slide.alt}
                  draggable={false}
                  className="aspect-square w-full object-cover"
                />
              </CarouselItem>
            ))}
          </CarouselContent>
        </CarouselViewport>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2 right-2 rounded-full bg-media-scrim px-2 text-xs leading-5 text-paper tabular-nums"
        >
          {page}/{slides.length}
        </span>
        <CarouselPrevious
          aria-label="Previous photo"
          className={`${arrow} left-2`}
        />
        <CarouselNext aria-label="Next photo" className={`${arrow} right-2`} />
      </Carousel>
      <figcaption className="px-3 py-2 text-sm">
        <span className="font-medium">tide.home</span> Three places we want to
        paint this summer.
      </figcaption>
    </figure>
  )
}
