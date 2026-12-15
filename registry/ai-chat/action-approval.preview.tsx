"use client"

import type { Icon } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { prefersReducedMotion } from "./chat-hooks"
import { textLink } from "./chat-prose"
import { IconBox } from "./icon-box"

type ApprovalPostProps = Omit<React.ComponentProps<"div">, "children"> & {
  images: ReadonlyArray<{ src: string; alt: string }>
  /** O ícone da rede, como o IconBrandInstagram. */
  icon?: Icon
  meta: React.ReactNode
  caption: string
  /** O bloco da prévia na conversa: "#previa-do-post" rola até ele e leva o foco junto. */
  previewHref?: string
  previewLabel?: string
}

const FOCUSABLE = "a[href], button, input, textarea, select, [tabindex]"

function idOf(fragment: string) {
  try {
    return decodeURIComponent(fragment)
  } catch {
    return fragment
  }
}

/* Um "#id" da própria página rola até o bloco sem trocar o endereço; o foco vai junto, para o leitor de tela. */
function jumpToBlock(event: React.MouseEvent<HTMLAnchorElement>) {
  const href = event.currentTarget.getAttribute("href") ?? ""
  if (!href.startsWith("#")) return
  const target = document.getElementById(idOf(href.slice(1)))
  if (!target) return
  event.preventDefault()
  target.scrollIntoView({
    block: "center",
    behavior: prefersReducedMotion(target) ? "auto" : "smooth",
  })
  if (!target.matches(FOCUSABLE)) {
    target.tabIndex = -1
    const restore = () => target.removeAttribute("tabindex")
    target.addEventListener("blur", restore, { once: true })
  }
  target.focus({ preventScroll: true })
}

/* A miniatura do post: até 3 imagens (1 num cartão estreito), a legenda em 2 linhas e o link para a prévia. */
function ApprovalPost({
  images,
  icon,
  meta,
  caption,
  previewHref,
  previewLabel = "Ver prévia",
  className,
  ...props
}: ApprovalPostProps) {
  return (
    <div
      data-slot="approval-post"
      className={cn("@container flex min-w-0 gap-3 p-2.5", className)}
      {...props}
    >
      <div className="flex shrink-0 gap-1">
        {images.slice(0, 3).map((image, index) => (
          <img
            key={`${index}-${image.src}`}
            src={image.src}
            alt={image.alt}
            className={cn(
              "h-15 w-12 rounded-lg object-cover",
              index > 0 && "@max-sm:hidden",
            )}
          />
        ))}
      </div>
      <div className="grid min-w-0 content-start gap-[3px]">
        <p className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
          {icon && <IconBox icon={icon} tone="inherit" />}
          <span className="truncate">{meta}</span>
        </p>
        <p className="line-clamp-2 text-[13px] leading-[18px] text-foreground">
          {caption}
        </p>
        {previewHref && (
          <a
            href={previewHref}
            onClick={jumpToBlock}
            className={cn(
              textLink,
              "w-fit text-[13px] leading-[18px] text-muted-foreground hover:text-foreground",
            )}
          >
            {previewLabel}
          </a>
        )}
      </div>
    </div>
  )
}

type ApprovalFactsProps = Omit<React.ComponentProps<"dl">, "children"> & {
  items: ReadonlyArray<{ label: string; value: React.ReactNode }>
}

function ApprovalFacts({ items, className, ...props }: ApprovalFactsProps) {
  return (
    <dl
      data-slot="approval-facts"
      className={cn(
        "grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1.5 px-3 py-2.5 text-[13px] leading-[18px]",
        className,
      )}
      {...props}
    >
      {items.map((item) => (
        <React.Fragment key={item.label}>
          <dt className="text-muted-foreground">{item.label}</dt>
          <dd className="min-w-0 text-foreground tabular-nums">{item.value}</dd>
        </React.Fragment>
      ))}
    </dl>
  )
}

export type { ApprovalFactsProps, ApprovalPostProps }
export { ApprovalFacts, ApprovalPost }
