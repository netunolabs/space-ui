import { buttonVariants } from "@/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

const comments = [
  { author: "@marina.f", text: "Is the linen dress available in green?" },
  { author: "@joao_p", text: "Do you ship to Portugal?" },
  { author: "@lu.costa", text: "Loved the second photo!" },
  { author: "@ateliecasa", text: "What’s the fabric weight?" },
  { author: "@rafa.mendes", text: "Any discount for two pieces?" },
  { author: "@bia_s", text: "When does the sale end?" },
  { author: "@carol.art", text: "Can I pick it up at the store?" },
]

export default function DrawerSnapPoints() {
  return (
    <Drawer snapPoints={[0.4, 1]}>
      <DrawerTrigger className={buttonVariants({ variant: "outline" })}>
        Show comments
      </DrawerTrigger>
      <DrawerContent showGrip={false} className="h-[calc(100dvh-3rem)]">
        <DrawerHandle aria-label="Resize comments" />
        <DrawerHeader>
          <DrawerTitle>7 comments waiting</DrawerTitle>
          <DrawerDescription>
            Drag the bar or press it to see them all.
          </DrawerDescription>
        </DrawerHeader>
        <ul className="flex flex-col gap-2 text-sm">
          {comments.map((comment) => (
            <li key={comment.author} className="rounded-lg bg-muted px-3 py-2">
              <span className="font-medium">{comment.author}</span>{" "}
              {comment.text}
            </li>
          ))}
        </ul>
      </DrawerContent>
    </Drawer>
  )
}
