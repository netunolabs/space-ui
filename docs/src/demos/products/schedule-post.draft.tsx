import {
  type Icon,
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandX,
} from "@tabler/icons-react"

import type { TokenInputValue } from "@/components/ui/token-input"

type Network = { name: string; icon: Icon; limit: number }

export const networks: Record<string, Network> = {
  instagram: { name: "Instagram", icon: IconBrandInstagram, limit: 2200 },
  facebook: { name: "Facebook", icon: IconBrandFacebook, limit: 63206 },
  x: { name: "X", icon: IconBrandX, limit: 280 },
}

export type Format = "post" | "story" | "reel"

const ratios: Record<Format, string> = {
  post: "4 / 5",
  story: "9 / 16",
  reel: "9 / 16",
}

export type Post = {
  channels: string[]
  caption: string
  tags: TokenInputValue
  tagsInComment: boolean
  format: Format
  timing: string
  date: string | null
  time: string | null
  repeat: string
}

export const firstDraft: Post = {
  channels: ["instagram", "x"],
  caption:
    "The Night Ritual serum is back, and the holiday kit ships wrapped and ready to give. Order by Sunday to get it before Christmas.",
  tags: [
    { type: "hashtag", value: "nightritual", label: "#nightritual" },
    " ",
    { type: "hashtag", value: "skincare", label: "#skincare" },
  ],
  tagsInComment: false,
  format: "post",
  timing: "fixed",
  date: "2026-12-18",
  time: "18:30",
  repeat: "once",
}

const slotFormat = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
})

function slotOf(post: Post) {
  if (post.timing === "best") return "the best time this week"
  if (!post.date || !post.time) return null
  return slotFormat.format(new Date(`${post.date}T${post.time}:00Z`))
}

export function review(post: Post) {
  const tagText = post.tags
    .map((part) => (typeof part === "string" ? part : part.label))
    .join("")
    .trim()
  const inCaption = post.tagsInComment || !tagText ? "" : ` ${tagText}`
  const length = post.caption.trim().length + inCaption.length
  const strictest: Network | undefined = post.channels
    .map((id) => networks[id])
    .sort((a, b) => a.limit - b.limit)[0]
  const slot = slotOf(post)

  const excess = strictest ? length - strictest.limit : 0
  let problem: string | null = null
  if (!strictest) problem = "Pick at least one network."
  else if (!post.caption.trim()) problem = "Write a caption."
  else if (excess > 0)
    problem = `${excess} ${excess === 1 ? "character" : "characters"} over the ${strictest.name} limit.`
  else if (!slot) problem = "Pick a date and a time."

  return { tagText, length, excess, strictest, slot, problem }
}

export function Preview({ post }: { post: Post }) {
  const { tagText } = review(post)
  return (
    <section
      aria-label="Preview"
      className="hidden w-56 shrink-0 flex-col gap-3 overflow-y-auto border-l bg-muted/40 p-4 @[600px]:flex"
    >
      <div className="flex flex-col gap-2.5 rounded-xl border bg-background p-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="grid size-6 place-items-center rounded-full bg-accent text-[10px] font-medium text-accent-foreground">
            LC
          </span>
          <span className="font-medium">lumicosmeticos</span>
        </div>
        <img
          src="/scenery/white-terraces.jpg"
          alt="Pale mineral terraces stepping down to a lake"
          style={{ aspectRatio: ratios[post.format] }}
          className="mx-auto h-52 rounded-lg object-cover"
        />
        <p className="line-clamp-5 leading-relaxed">
          {post.caption}{" "}
          {!post.tagsInComment && (
            <span className="font-medium">{tagText}</span>
          )}
        </p>
        {post.tagsInComment && tagText && (
          <p className="border-t pt-2 text-muted-foreground">
            First comment: {tagText}
          </p>
        )}
      </div>
    </section>
  )
}
