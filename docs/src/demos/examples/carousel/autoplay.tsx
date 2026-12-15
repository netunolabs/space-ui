import {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselPlayToggle,
  CarouselViewport,
} from "@/components/ui/carousel"

const highlights = [
  {
    src: "/scenery/sierra-nevada.jpg",
    alt: "Waterfalls and mountains in golden light, with deer by a lake",
    caption: "Best reach this week: 18,200 people",
  },
  {
    src: "/scenery/twilight.jpg",
    alt: "Red twilight sky over a lake between dark hills",
    caption: "Most saved: the sunset carousel",
  },
  {
    src: "/scenery/white-terraces.jpg",
    alt: "White terraces stepping down to a lake under a cloudy sky",
    caption: "New followers: 312",
  },
]

export default function CarouselAutoplay() {
  return (
    <Carousel
      aria-label="Highlights of the week"
      loop
      defaultPlaying
      interval={4000}
      className="grid w-full max-w-sm gap-2"
    >
      <CarouselViewport className="rounded-xl">
        <CarouselContent>
          {highlights.map((highlight) => (
            <CarouselItem key={highlight.src} className="relative">
              <img
                src={highlight.src}
                alt={highlight.alt}
                draggable={false}
                className="aspect-video w-full rounded-xl object-cover"
              />
              <p className="absolute inset-x-2 bottom-2 rounded-md bg-media-scrim px-2 py-1 text-sm text-paper">
                {highlight.caption}
              </p>
            </CarouselItem>
          ))}
        </CarouselContent>
      </CarouselViewport>
      <div className="flex items-center justify-between">
        <CarouselPlayToggle />
        <CarouselIndicatorGroup aria-label="Choose a highlight">
          {highlights.map((highlight) => (
            <CarouselIndicator key={highlight.src} />
          ))}
        </CarouselIndicatorGroup>
      </div>
    </Carousel>
  )
}
