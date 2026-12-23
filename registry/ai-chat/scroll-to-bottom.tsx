"use client"

import { IconArrowDown } from "@tabler/icons-react"
import { cn } from "cn"

import { Button, type ButtonProps } from "@/components/ui/button"
import { useKitText } from "@/components/ui/kit-text"

import { ShineIcon } from "./activity-motion"
import { scrollToBottomText } from "./scroll-to-bottom.text"

type ScrollToBottomProps = Omit<
  ButtonProps,
  "children" | "aria-label" | "size" | "variant"
> & {
  /** Hidden, it leaves the screen, the keyboard and the screen reader: the conversation is already at the end. */
  visible?: boolean
  /** With the agent working, the arrow shines. */
  working?: boolean
  /** Rows that arrived below since the person scrolled up. */
  newCount?: number
}

/* Floats 16px above the bottom edge of the parent, which must be `relative`. */
function ScrollToBottom({
  visible = true,
  working = false,
  newCount = 0,
  className,
  ...props
}: ScrollToBottomProps) {
  const words = useKitText(scrollToBottomText)
  const count = newCount > 0 ? words.newCount(newCount) : undefined
  return (
    <Button
      type="button"
      data-slot="scroll-to-bottom"
      variant="raised"
      size="icon-sm"
      aria-label={count ? `${words.label}, ${count}` : words.label}
      data-visible={visible || undefined}
      data-working={working || undefined}
      className={cn(
        "absolute bottom-4 left-1/2 z-30 h-8 min-w-8 -translate-x-1/2 gap-1.5 rounded-full bg-background p-0 hover:bg-accent",
        "invisible pointer-events-none translate-y-2 opacity-0 transition-[opacity,translate,visibility,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] reduced-motion:transition-none",
        "data-visible:visible data-visible:pointer-events-auto data-visible:translate-y-0 data-visible:opacity-100",
        count && "w-auto pr-1.5 pl-2.5",
        className,
      )}
      {...props}
    >
      {working ? (
        <ShineIcon icon={IconArrowDown} />
      ) : (
        <IconArrowDown aria-hidden="true" stroke={1.75} className="size-4" />
      )}
      {count && (
        <span
          aria-hidden="true"
          className="h-5 rounded-full bg-foreground px-1.5 text-[0.6875rem] leading-5 font-medium text-background tabular-nums"
        >
          {count}
        </span>
      )}
    </Button>
  )
}

export type { ScrollToBottomProps }
export { ScrollToBottom, scrollToBottomText }
