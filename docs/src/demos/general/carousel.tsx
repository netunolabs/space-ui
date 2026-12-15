import {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "@/components/ui/carousel"

const photos = [
  {
    src: "/scenery/kanab-canyon.jpg",
    alt: "Canyon with stone towers in the mist and a creek between the rocks",
  },
  {
    src: "/scenery/pink-terraces.jpg",
    alt: "Pink terraces stepping down to a lake between mountains",
  },
  { src: "/scenery/natural-arch.jpg", alt: "Rock arch by a blue sea" },
  {
    src: "/scenery/zoroaster-peak.jpg",
    alt: "Rock peak among clouds in the Grand Canyon",
  },
]

export default function CarouselGallery() {
  return (
    <Carousel
      aria-label="Photos for the travel post"
      className="grid w-full max-w-sm gap-3"
    >
      <div className="flex items-center gap-2">
        <CarouselPrevious />
        <CarouselViewport className="flex-1 rounded-xl">
          <CarouselContent>
            {photos.map((photo) => (
              <CarouselItem key={photo.src}>
                <img
                  src={photo.src}
                  alt={photo.alt}
                  draggable={false}
                  className="aspect-4/5 w-full rounded-xl object-cover"
                />
              </CarouselItem>
            ))}
          </CarouselContent>
        </CarouselViewport>
        <CarouselNext />
      </div>
      <CarouselIndicatorGroup aria-label="Choose a photo">
        {photos.map((photo) => (
          <CarouselIndicator key={photo.src} />
        ))}
      </CarouselIndicatorGroup>
    </Carousel>
  )
}
