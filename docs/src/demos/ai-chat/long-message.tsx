import { LongMessage } from "@/components/ui/ai-chat/long-message"

const briefing = `Briefing: Holiday 2026 campaign, Lumi Cosmetics

Goal
Sell 1,200 Holiday Kits between December 1 and 24.
Revenue goal: $178,800.00.

Product
Lumi Holiday Kit: face serum, moisturizer and embroidered pouch.
Price: $149.00. Free shipping over $150.00 until 12/20.
Gift for the first 500 purchases: mini lip balm with SPF.

Audience
Women aged 25 to 44, state capitals in the Southeast and South.
People who bought from Lumi in the last 12 months.
People who follow skincare and gift profiles.

Tone
Light and welcoming, without too many emojis.
Talk about care and gifts, not discounts.
Avoid “unmissable” and “hurry”.

Channels
Instagram: feed, Reels and stories.
Meta Ads: conversion campaign with catalog.
TikTok: two unboxing videos with creators.

Calendar
Dec 1 – 7: warm-up and behind the scenes of production.
Dec 8 – 15: kit launch and testimonials.
Dec 16 – 20: free shipping and delivery times.
Dec 21 – 24: last call and in-store pickup.

Budget
Meta Ads: $12,000.00 for the month.
TikTok: $3,500.00 for the creators.
Reserve: $1,500.00 to boost what works.

Assets
3 carousels, 6 Reels, 12 stories and 4 ads.
Kit photos in the Holiday 2026 folder of the brand library.
Everything goes through Marina before publishing.`

export default function LongMessageDemo() {
  return (
    <LongMessage
      side="end"
      className="w-full max-w-xl"
      bodyClassName="ml-auto max-w-[85%] rounded-xl border bg-surface-recessed px-3.5 py-2.5 text-sm leading-[22px] whitespace-pre-wrap"
    >
      {briefing}
    </LongMessage>
  )
}
