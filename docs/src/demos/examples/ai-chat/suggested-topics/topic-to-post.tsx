import {
  IconBrandInstagram,
  IconPlane,
  IconTrendingUp,
} from "@tabler/icons-react"
import { useState } from "react"

import {
  type ContentIdea,
  ContentIdeas,
} from "@/components/ui/ai-chat/content-ideas"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const newYearIdeas: ContentIdea[] = [
  {
    id: "minis",
    title: "Travel pouch for New Year's Eve",
    reason:
      "People traveling for New Year's Eve look for travel sizes, and the Lumi minis came out in November.",
    evidence: [
      { icon: IconTrendingUp, label: "“skincare travel kit” +210%" },
      { icon: IconPlane, label: "peak in searches for plane tickets" },
    ],
    fit: "high",
  },
  {
    id: "glow",
    title: "Glowing skin for New Year's Eve",
    reason:
      "New Year's Eve makeup drives searches for highlighter and hydration.",
    evidence: [
      { icon: IconBrandInstagram, label: "3 glow posts at 2x the average" },
    ],
    fit: "medium",
  },
]

const drafts: Record<string, { title: string; caption: string }> = {
  minis: {
    title: "Minis in the suitcase Reels",
    caption:
      "Serum, moisturizer and sunscreen in 30 ml fit in the pouch and make it through airport security. Safe travels and happy 2027!",
  },
  glow: {
    title: "New Year's Eve glow carousel",
    caption:
      "Three steps to glowing skin in the midnight photo, without looking oily.",
  },
}

const writePost = () =>
  new Promise<void>((resolve) => window.setTimeout(resolve, 1500))

export default function SuggestedTopicsTopicToPost() {
  const [ideas, setIdeas] = useState(newYearIdeas)
  const [preview, setPreview] = useState(drafts.minis)
  const [open, setOpen] = useState(false)

  const createPost = async (idea: ContentIdea) => {
    await writePost()
    const post = {
      title: drafts[idea.id].title,
      scheduledAt: "2026-12-29T12:30:00-03:00",
    }
    setIdeas((list) =>
      list.map((item) => (item.id === idea.id ? { ...item, post } : item)),
    )
  }

  const openPost = (idea: ContentIdea) => {
    setPreview(drafts[idea.id])
    setOpen(true)
  }

  return (
    <>
      <ContentIdeas
        className="w-full max-w-2xl"
        ideas={ideas}
        onCreatePost={(idea) => void createPost(idea)}
        onOpenPost={openPost}
      />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{preview.title}</DialogTitle>
            <DialogDescription>{preview.caption}</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  )
}
