"use client"

import { IconCheck, IconChevronDown } from "@tabler/icons-react"
import { MenuItemIndicator, MenuRadioItem } from "@ui-sdk/react/menu"
import { cn } from "cn"
import * as React from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { partClass } from "@/lib/part-class"

/* The footer's 24px ghost trigger: brand and autonomy. When space runs out, the label stays only for screen readers. */
const footerTriggerClass =
  "h-6 gap-1 rounded-md px-1.5 text-xs text-muted-foreground has-[>svg]:px-1.5 hover:text-foreground aria-expanded:bg-state-active aria-expanded:text-foreground"

const footerLabelClass = "truncate group-data-tight/composer-footer:sr-only"

/* The labels stay while the whole row fits at its natural width; otherwise the footer becomes icons only. */
function useFooterFit(footer: React.RefObject<HTMLElement | null>) {
  React.useLayoutEffect(() => {
    const node = footer.current
    const row = node?.querySelector<HTMLElement>("[data-footer-row]")
    if (!node || !row) return
    const measure = () => {
      node.removeAttribute("data-tight")
      row.style.width = "max-content"
      const needed = row.getBoundingClientRect().width
      row.style.width = ""
      if (needed > node.getBoundingClientRect().width + 0.5)
        node.setAttribute("data-tight", "")
    }
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(node)
    const content = new MutationObserver(measure)
    content.observe(row, {
      childList: true,
      subtree: true,
      characterData: true,
    })
    return () => {
      resize.disconnect()
      content.disconnect()
    }
  }, [footer])
}

/* On phones (`presentation` sheet or auto) the menu rises from the bottom of the screen, with 44px targets. */
const footerMenuClass =
  "border-0 shadow-popover data-[presentation=sheet]:w-auto data-[presentation=sheet]:rounded-t-xl data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:px-2 data-[presentation=sheet]:pt-2 data-[presentation=sheet]:pb-5"

function FooterChevron({ className }: { className?: string }) {
  return (
    <IconChevronDown
      aria-hidden="true"
      stroke={1.75}
      className={cn(
        "size-3 text-faint-foreground @max-[30rem]/composer-footer:hidden group-data-tight/composer-footer:block",
        className,
      )}
    />
  )
}

type FooterRadioItemProps = React.ComponentProps<typeof MenuRadioItem> & {
  leading?: React.ReactNode
}

/* Choice item with the check on the right, as in the prototype; the kit's puts the dot on the left. */
function FooterRadioItem({
  leading,
  className,
  children,
  closeOnSelect = true,
  ...props
}: FooterRadioItemProps) {
  return (
    <MenuRadioItem
      closeOnSelect={closeOnSelect}
      className={partClass(
        "relative flex min-h-8 cursor-default items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium outline-none select-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground in-data-[presentation=sheet]:min-h-11 in-data-[presentation=sheet]:px-3",
        className,
      )}
      {...props}
    >
      {leading}
      <span className="min-w-0 flex-1">{children as React.ReactNode}</span>
      <span className="grid size-4 shrink-0 place-items-center">
        <MenuItemIndicator>
          <IconCheck
            aria-hidden="true"
            stroke={1.75}
            className="size-4 text-foreground"
          />
        </MenuItemIndicator>
      </span>
    </MenuRadioItem>
  )
}

type FooterConfirmProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: React.ReactNode
  description: React.ReactNode
  confirmLabel: string
  onConfirm: () => void
  /** Long label: the buttons stack, with the main one on top. */
  stacked?: boolean
}

function FooterConfirm({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  stacked,
}: FooterConfirmProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="w-[min(22.5rem,calc(100%-2rem))] gap-4 border-0 p-4 shadow-popover">
        <AlertDialogHeader className="gap-1 text-left">
          <AlertDialogTitle className="text-[0.9375rem] leading-[1.375rem] tracking-tight">
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-[0.8125rem] leading-5">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter
          className={
            stacked
              ? "flex-col-reverse sm:flex-col-reverse [&>*]:w-full"
              : "flex-row justify-end"
          }
        >
          <AlertDialogCancel variant="raised" className="h-8 px-2.5">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction className="h-8 px-2.5" onClick={onConfirm}>
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export type { FooterConfirmProps }
export {
  FooterChevron,
  FooterConfirm,
  FooterRadioItem,
  footerLabelClass,
  footerMenuClass,
  footerTriggerClass,
  useFooterFit,
}
