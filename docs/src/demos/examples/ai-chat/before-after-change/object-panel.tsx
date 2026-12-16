import { useState } from "react"

import { ChangeDiff } from "@/components/ui/ai-chat/change-diff"
import { buttonVariants } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"

const posts = {
  guide: {
    name: "Gift guide carousel",
    when: "Published Mon, Dec 15, 18:00",
    caption:
      "Five gifts for every skin type, from the serum to the full kit. Which one is yours?",
  },
  wrap: {
    name: "One-minute wrapping Reel",
    when: "Published Wed, Dec 17, 19:00",
    caption: "Gift wrapping in 1 minute, with kraft paper and a sprig of pine.",
  },
}

type PostId = keyof typeof posts

export default function ChangeDiffObjectPanel() {
  const [open, setOpen] = useState(false)
  const [postId, setPostId] = useState<PostId>("guide")
  const post = posts[postId]

  const show = (id: PostId) => {
    setPostId(id)
    setOpen(true)
  }

  return (
    <div className="grid w-full max-w-xl">
      <ChangeDiff
        verb="Shortened the caption of the"
        object={posts.guide.name}
        tally="−38 characters"
        duration={3}
        onObjectClick={() => show("guide")}
      />
      <ChangeDiff
        verb="Change the cover of the"
        object={posts.wrap.name}
        status="error"
        duration={5}
        onObjectClick={() => show("wrap")}
        reason="Instagram doesn't let you change the cover of a Reel that is already published."
      />
      <Drawer side="right" open={open} onOpenChange={setOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{post.name}</DrawerTitle>
            <DrawerDescription>{post.when}</DrawerDescription>
          </DrawerHeader>
          <p className="text-sm">{post.caption}</p>
          <DrawerFooter>
            <DrawerClose className={buttonVariants({ variant: "outline" })}>
              Close
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
