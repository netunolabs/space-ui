import { IconAlertTriangle } from "@tabler/icons-react"
import { cn } from "cn"
import type * as React from "react"

import { Button } from "@/components/ui/button"

import {
  ChatCard,
  ChatCardActions,
  ChatCardHeader,
  ChatCardTitle,
} from "./chat-card"
import { IconBox } from "./icon-box"

type TurnStoppedCardProps = Omit<React.ComponentProps<"div">, "title"> & {
  title?: string
  /** Why it stopped and whether anything was lost. In a narrow card it wraps to 2 lines; in a wide one, it truncates with the `title`. */
  reason: string
  actionLabel?: string
  onContinue?: () => void
  /** `false` when the card comes back on reopening the conversation: it shows without being read again. */
  live?: boolean
}

const narrow = {
  header:
    "@max-[640px]:grid @max-[640px]:grid-cols-[auto_1fr_auto] @max-[640px]:pb-2",
  message:
    "@max-[640px]:col-[2/-1] @max-[640px]:row-[1/span_2] @max-[640px]:grid @max-[640px]:grid-cols-subgrid @max-[640px]:grid-rows-subgrid",
  reason:
    "@max-[640px]:col-span-2 @max-[640px]:line-clamp-2 @max-[640px]:whitespace-normal",
}

/* The live region covers only the title and reason; in a narrow card, the subgrid lets the reason run
   under the action. */
function TurnStoppedCard({
  title = "The work stopped",
  reason,
  actionLabel = "Continue",
  onContinue,
  live = true,
  className,
  ...props
}: TurnStoppedCardProps) {
  return (
    <ChatCard
      variant="raised"
      className={cn("@container text-[13px] leading-[18px]", className)}
      {...props}
    >
      <ChatCardHeader
        leading={
          <IconBox
            icon={IconAlertTriangle}
            tone="warning"
            className="[&>svg]:size-3.5"
          />
        }
        className={cn("min-h-9 py-1", narrow.header)}
      >
        <div
          role={live ? "status" : undefined}
          data-slot="turn-stopped-message"
          className={cn(
            "flex min-w-0 flex-1 items-center gap-2",
            narrow.message,
          )}
        >
          <ChatCardTitle className="shrink-0">{title}</ChatCardTitle>
          <span
            title={reason}
            data-slot="turn-stopped-reason"
            className={cn(
              "min-w-0 flex-1 truncate text-muted-foreground",
              narrow.reason,
            )}
          >
            {reason}
          </span>
        </div>
        <ChatCardActions className="@max-[640px]:col-start-3 @max-[640px]:row-start-1">
          <Button
            variant="ghost"
            size="xs"
            onClick={onContinue}
            className="h-6 rounded-lg px-2 text-[13px] text-foreground"
          >
            {actionLabel}
          </Button>
        </ChatCardActions>
      </ChatCardHeader>
    </ChatCard>
  )
}

export type { TurnStoppedCardProps }
export { TurnStoppedCard }
