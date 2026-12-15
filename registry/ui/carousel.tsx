"use client"

import {
  IconChevronLeft,
  IconChevronRight,
  IconPlayerPauseFilled,
  IconPlayerPlayFilled,
} from "@tabler/icons-react"
import {
  CarouselContent as CarouselContentPrimitive,
  CarouselIndicatorGroup as CarouselIndicatorGroupPrimitive,
  CarouselIndicator as CarouselIndicatorPrimitive,
  CarouselItem as CarouselItemPrimitive,
  CarouselNext as CarouselNextPrimitive,
  CarouselPlayToggle as CarouselPlayTogglePrimitive,
  CarouselPrevious as CarouselPreviousPrimitive,
  Carousel as CarouselPrimitive,
  CarouselViewport as CarouselViewportPrimitive,
} from "@ui-sdk/react/carousel"
import { mergeProps, renderElement } from "@ui-sdk/react/primitive"
import { cn } from "cn"
import * as React from "react"

import { partClass } from "@/lib/part-class"

import { buttonVariants } from "./button"

/* Os botões não têm posição: quem monta põe em linha com o viewport ou por cima dele, com `absolute`. */

/* O ui-sdk descreve a região como "carousel", em inglês, e só o elemento do `render` passa por cima; "slide" vale em pt-BR. */
function Carousel({
  className,
  render,
  ...props
}: React.ComponentProps<typeof CarouselPrimitive>) {
  return (
    <CarouselPrimitive
      render={
        render ?? (
          // biome-ignore lint/a11y/useAriaPropsSupportedByRole: o ui-sdk põe role="region" nesta raiz quando ativa
          <div
            aria-roledescription={props.disabled ? undefined : "carrossel"}
          />
        )
      }
      className={partClass("group/carousel relative", className)}
      {...props}
    />
  )
}

function CarouselViewport({
  className,
  ...props
}: React.ComponentProps<typeof CarouselViewportPrimitive>) {
  return (
    <CarouselViewportPrimitive
      className={partClass(
        "min-w-0 outline-none [scrollbar-width:none] focus-visible:ring-[3px] focus-visible:ring-ring data-dragging:cursor-grabbing [&::-webkit-scrollbar]:hidden",
        className,
      )}
      {...props}
    />
  )
}

const SlideCount = React.createContext<{
  total: number
  add: () => () => void
} | null>(null)

/* O espaço entre slides é o `gap` daqui: com mais de um por vez, desconte-o da largura do slide. */
function CarouselContent({
  className,
  ...props
}: React.ComponentProps<typeof CarouselContentPrimitive>) {
  const [total, setTotal] = React.useState(0)
  const add = React.useCallback(() => {
    setTotal((count) => count + 1)
    return () => setTotal((count) => count - 1)
  }, [])
  const count = React.useMemo(() => ({ total, add }), [total, add])
  return (
    <SlideCount value={count}>
      <CarouselContentPrimitive
        className={partClass(
          "gap-4 data-[orientation=vertical]:h-full",
          className,
        )}
        {...props}
      />
    </SlideCount>
  )
}

const sdkSlideName = /^\d+ of \d+$/
const ownSlideName = /^\d+ de \d+$/

/* O ui-sdk reescreve "N of M" quando a ordem muda se o slide montou sem `aria-label`; o observer devolve o "N de M" que estava antes. */
function keepName(el: HTMLElement | null) {
  if (!el) return
  const observer = new MutationObserver((records) => {
    const current = el.getAttribute("aria-label")
    if (!current || !sdkSlideName.test(current)) return
    const before = records
      .map((record) => record.oldValue)
      .reverse()
      .find((value) => value && ownSlideName.test(value))
    if (before) el.setAttribute("aria-label", before)
  })
  observer.observe(el, {
    attributeFilter: ["aria-label"],
    attributeOldValue: true,
  })
  return () => observer.disconnect()
}

/* Sem nome, o slide se chama "N de M": a posição vem do ui-sdk e o total, da contagem do `CarouselContent`. */
function CarouselItem({
  className,
  render,
  ...props
}: React.ComponentProps<typeof CarouselItemPrimitive>) {
  const count = React.use(SlideCount)
  const add = count?.add
  React.useLayoutEffect(() => add?.(), [add])
  const total = count?.total ?? 0
  const named =
    props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined
  const withName: typeof render = (itemProps, state) => {
    const label =
      itemProps.role && state.index >= 0 && state.index < total
        ? `${state.index + 1} de ${total}`
        : undefined
    const next = mergeProps(itemProps, { "aria-label": label, ref: keepName })
    return typeof render === "function"
      ? render(next, state)
      : renderElement("div", next, render, state)
  }
  return (
    <CarouselItemPrimitive
      render={named || !count ? render : withName}
      className={partClass("min-w-0 basis-full", className)}
      {...props}
    />
  )
}

const roundButton = cn(
  buttonVariants({ variant: "outline", size: "icon-sm" }),
  "rounded-full",
)

const stepButton = cn(
  roundButton,
  "group-data-[orientation=vertical]/carousel:[&_svg]:rotate-90",
)

function CarouselPrevious({
  className,
  children,
  "aria-label": label = "Slide anterior",
  ...props
}: React.ComponentProps<typeof CarouselPreviousPrimitive>) {
  return (
    <CarouselPreviousPrimitive
      aria-label={label}
      className={partClass(stepButton, className)}
      {...props}
    >
      {children ?? <IconChevronLeft aria-hidden="true" />}
    </CarouselPreviousPrimitive>
  )
}

function CarouselNext({
  className,
  children,
  "aria-label": label = "Próximo slide",
  ...props
}: React.ComponentProps<typeof CarouselNextPrimitive>) {
  return (
    <CarouselNextPrimitive
      aria-label={label}
      className={partClass(stepButton, className)}
      {...props}
    >
      {children ?? <IconChevronRight aria-hidden="true" />}
    </CarouselNextPrimitive>
  )
}

function CarouselIndicatorGroup({
  className,
  ...props
}: React.ComponentProps<typeof CarouselIndicatorGroupPrimitive>) {
  return (
    <CarouselIndicatorGroupPrimitive
      className={partClass(
        "flex items-center justify-center gap-0.5",
        className,
      )}
      {...props}
    />
  )
}

/* O ponto é o `::after` de um botão de 24px, o alvo mínimo de toque; sem nome, ele se chama "Página N". */
function CarouselIndicator({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CarouselIndicatorPrimitive>) {
  return (
    <CarouselIndicatorPrimitive
      className={partClass(
        "grid size-6 place-items-center rounded-full outline-none after:size-2 after:rounded-full after:bg-input after:transition-colors hover:after:bg-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring data-selected:after:bg-foreground motion-reduce:after:transition-none",
        className,
      )}
      {...props}
    >
      {children ??
        ((state) => <span className="sr-only">Página {state.page || ""}</span>)}
    </CarouselIndicatorPrimitive>
  )
}

/* O nome diz o que o clique faz: pausar enquanto gira, girar enquanto parado. */
function CarouselPlayToggle({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CarouselPlayTogglePrimitive>) {
  return (
    <CarouselPlayTogglePrimitive
      className={partClass(roundButton, className)}
      {...props}
    >
      {children ??
        ((state) =>
          state.playing ? (
            <>
              <IconPlayerPauseFilled aria-hidden="true" />
              <span className="sr-only">Pausar a rotação</span>
            </>
          ) : (
            <>
              <IconPlayerPlayFilled aria-hidden="true" />
              <span className="sr-only">Girar os slides</span>
            </>
          ))}
    </CarouselPlayTogglePrimitive>
  )
}

export {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
  CarouselViewport,
}
