import {
  defineText,
  KitTextProvider,
  translate,
  useKitText,
} from "@/components/ui/kit-text"

const uploadText = defineText({
  drop: "Drop the photos here",
  photos: (count: number) => (count === 1 ? "1 photo" : `${count} photos`),
})

const spanish = [
  translate(uploadText, {
    drop: "Suelta las fotos aquí",
    photos: (count) => (count === 1 ? "1 foto" : `${count} fotos`),
  }),
]

function Upload({ count }: { count: number }) {
  const words = useKitText(uploadText)
  return (
    <div className="rounded-xl border border-dashed p-5 text-center text-sm">
      <p className="font-medium">{words.drop}</p>
      <p className="text-muted-foreground">{words.photos(count)}</p>
    </div>
  )
}

export default function KitTextDemo() {
  return (
    <div className="grid w-full max-w-md gap-3 sm:grid-cols-2">
      <Upload count={3} />
      <KitTextProvider texts={spanish}>
        <Upload count={3} />
      </KitTextProvider>
    </div>
  )
}
