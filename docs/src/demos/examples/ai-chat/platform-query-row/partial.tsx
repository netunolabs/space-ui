import { useState } from "react"

import {
  PlatformQuery,
  PlatformQueryTable,
} from "@/components/ui/ai-chat/platform-query"

const reviews = [
  {
    id: "r1",
    author: "Renata A.",
    stars: 5,
    text: "It arrived early and the packaging is beautiful.",
  },
  {
    id: "r2",
    author: "Paulo M.",
    stars: 4,
    text: "I liked the serum, but the bottle could be bigger.",
  },
  {
    id: "r3",
    author: "Clara V.",
    stars: 5,
    text: "I gave the Holiday Kit to my sister and she loved it.",
  },
  {
    id: "r4",
    author: "Tiago R.",
    stars: 2,
    text: "The order was a week late and nobody told me.",
  },
  {
    id: "r5",
    author: "Helena S.",
    stars: 5,
    text: "Quick support by direct message, they sorted out the exchange.",
  },
  {
    id: "r6",
    author: "Marcos L.",
    stars: 3,
    text: "Good product, the price is a bit high for the size.",
  },
  {
    id: "r7",
    author: "Julia P.",
    stars: 5,
    text: "I use the moisturizer every night, my skin has changed.",
  },
]

const FIRST = 4

export default function PlatformQueryPartial() {
  const [showAll, setShowAll] = useState(false)
  const shown = showAll ? reviews : reviews.slice(0, FIRST)

  return (
    <PlatformQuery
      className="w-full max-w-xl"
      platform="google"
      verb={{
        running: "Reading reviews on Google",
        done: "Read reviews on Google",
        failed: "Read reviews on Google",
      }}
      object="Pinheiros store, December"
      duration={4}
      defaultOpen
      params={[
        { label: "Profile", value: "Lumi Cosmetics, Pinheiros store" },
        { label: "Period", value: "Dec 1 – 12" },
        { label: "Order", value: "newest first" },
      ]}
      result={
        <PlatformQueryTable
          label="Table: December reviews"
          columns={[
            { key: "author", label: "Customer" },
            { key: "text", label: "Review", wrap: true },
            { key: "stars", label: "Rating", align: "end" },
          ]}
          rows={shown.map((review) => ({
            id: review.id,
            author: review.author,
            text: review.text,
            stars: `${review.stars} of 5`,
          }))}
        />
      }
      partial={showAll ? undefined : { shown: FIRST, total: reviews.length }}
      onShowAll={showAll ? undefined : () => setShowAll(true)}
      resultLabel="Google reviews result"
    />
  )
}
