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
    name: "Carrossel Guia de presentes",
    when: "Publicado seg, 15 dez, 18:00",
    caption:
      "Cinco presentes para cada estilo de pele, do sérum ao kit completo. Qual é o seu?",
  },
  wrap: {
    name: "Reels Embrulho em 1 minuto",
    when: "Publicado qua, 17 dez, 19:00",
    caption:
      "Embrulho de presente em 1 minuto, com papel kraft e um ramo de pinheiro.",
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
        verb="Encurtou a legenda do"
        object={posts.guide.name}
        tally="−38 caracteres"
        duration={3}
        onObjectClick={() => show("guide")}
      />
      <ChangeDiff
        verb="Alterar a capa do"
        object={posts.wrap.name}
        status="error"
        duration={5}
        onObjectClick={() => show("wrap")}
        reason="O Instagram não deixa trocar a capa de um Reels já publicado."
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
              Fechar
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
