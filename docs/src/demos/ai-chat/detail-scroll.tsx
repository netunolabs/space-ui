import { IconMessageCircle } from "@tabler/icons-react"

import { DetailBox } from "@/components/ui/ai-chat/detail-box"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

const comments = [
  {
    user: "@ana.souza",
    text: "Loved the kit! Will it arrive before the 24th?",
  },
  {
    user: "@carol.mendes",
    text: "Bought it for my mom, she's going to love it",
  },
  { user: "@julia_f", text: "Is there a fragrance-free version?" },
  {
    user: "@bruna.lima",
    text: "Is the serum the same as in the November kit?",
  },
  { user: "@patricia.r", text: "A bit pricey for the size" },
  { user: "@mari.costa", text: "Such beautiful packaging!" },
  { user: "@lu.andrade", text: "Free shipping to Recife?" },
  { user: "@fernanda.s", text: "Already ordered mine, it came in 2 days" },
  {
    user: "@rafa.oliveira",
    text: "Can I swap the moisturizer for the sunscreen?",
  },
  { user: "@thais.m", text: "Best secret Santa gift" },
  { user: "@gabi.nunes", text: "Do you deliver to Portugal?" },
  { user: "@leticia.p", text: "Does the HOLIDAY10 coupon work on the kit?" },
  { user: "@camila.t", text: "Used it all week, my skin looks like new" },
  { user: "@isa.rocha", text: "Is it on the website or only in the app?" },
]

const total = 148

export default function DetailBoxDemo() {
  return (
    <WorkRow
      className="w-full max-w-xl"
      icon={IconMessageCircle}
      verb="Read"
      object={`${total} comments on the holiday post`}
      duration={9}
      nested={false}
      defaultOpen
    >
      <DetailBox size="summary" nested label="Comments read">
        <ul className="grid text-[13px] leading-5 text-muted-foreground">
          {comments.map((comment) => (
            <li key={comment.user} className="flex min-w-0 gap-2 py-0.5">
              <span className="shrink-0 font-medium text-foreground">
                {comment.user}
              </span>
              <span className="min-w-0">{comment.text}</span>
            </li>
          ))}
          <li className="py-0.5 text-xs leading-5 text-faint-foreground">
            and {total - comments.length} more comments
          </li>
        </ul>
      </DetailBox>
    </WorkRow>
  )
}
