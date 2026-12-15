import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from "@/components/ui/carousel"

const ideas = [
  { title: "Behind the scenes of the shoot", format: "Reel", day: "Mon" },
  { title: "Customer of the week", format: "Carousel", day: "Tue" },
  { title: "How to style the linen shirt", format: "Reel", day: "Wed" },
  { title: "Poll: next color", format: "Story", day: "Thu" },
  { title: "Weekend discount", format: "Post", day: "Fri" },
]

export default function CarouselSeveralPerPage() {
  return (
    <Carousel
      aria-label="Content ideas for next week"
      slidesPerPage="auto"
      className="flex w-full max-w-lg items-center gap-2"
    >
      <CarouselPrevious />
      <CarouselViewport className="flex-1">
        <CarouselContent>
          {ideas.map((idea) => (
            <CarouselItem
              key={idea.title}
              className="basis-[calc((100%-1rem)/2)]"
            >
              <article className="flex h-full flex-col gap-3 rounded-xl border bg-card p-4">
                <p className="text-xs text-muted-foreground">
                  {idea.day} · {idea.format}
                </p>
                <p className="text-sm font-medium">{idea.title}</p>
              </article>
            </CarouselItem>
          ))}
        </CarouselContent>
      </CarouselViewport>
      <CarouselNext />
    </Carousel>
  )
}
