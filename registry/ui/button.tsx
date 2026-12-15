import {
  Button as ButtonPrimitive,
  type ButtonState,
} from "@ui-sdk/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import * as React from "react"

import { partClass } from "@/lib/part-class"

type ButtonVariant =
  | "default"
  | "destructive"
  | "outline"
  | "secondary"
  | "ghost"
  | "quiet"
  | "raised"
  | "link"

const variantHover: Record<ButtonVariant, string> = {
  default: "hover:bg-primary/90",
  destructive: "hover:bg-destructive/90",
  outline: "hover:bg-accent hover:text-accent-foreground",
  secondary: "hover:bg-secondary/80",
  ghost: "hover:bg-accent hover:text-accent-foreground",
  quiet: "hover:bg-accent hover:text-foreground",
  raised: "hover:bg-control hover:text-foreground hover:shadow-control-hover",
  link: "hover:underline",
}

/* Texto sobre Aurora é sempre preto (regra da marca). `link` põe a Aurora só no
   sublinhado: Aurora sobre branco não passa em contraste de texto. */
const variantClasses = cva(
  "inline-flex shrink-0 cursor-default items-center justify-center gap-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-disabled:pointer-events-none data-disabled:opacity-50 data-pending:cursor-progress aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&:not([data-pending])_[data-show=pending]]:hidden data-pending:[&_[data-show=idle]]:hidden",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        destructive:
          "bg-destructive text-destructive-foreground focus-visible:ring-destructive/30",
        outline: "border border-input bg-background shadow-xs",
        secondary: "bg-secondary text-secondary-foreground",
        ghost: "",
        quiet: "text-icon",
        raised: "border-0 bg-control text-foreground shadow-control",
        link: "text-foreground decoration-primary decoration-2 underline-offset-4",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        xs: "h-6 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 rounded-md px-3 has-[>svg]:px-2.5",
        compact:
          "h-7 gap-1.5 px-2.5 text-[13px] has-[>svg]:px-2 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 px-6 has-[>svg]:px-4",
        icon: "size-9",
        "icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8 rounded-md",
        "icon-lg": "size-10",
      },
      hover: { true: "", false: "" },
    },
    compoundVariants: Object.entries(variantHover).map(
      ([variant, className]) => ({
        variant: variant as ButtonVariant,
        hover: true,
        className,
      }),
    ),
    defaultVariants: {
      variant: "default",
      size: "default",
      hover: true,
    },
  },
)

type ButtonVariantProps = Omit<VariantProps<typeof variantClasses>, "hover">

const buttonVariants = (props?: ButtonVariantProps) => variantClasses(props)

type ButtonProps = React.ComponentProps<typeof ButtonPrimitive> &
  ButtonVariantProps & {
    "data-slot"?: string
    /** Desligado, segue no Tab e recebe o ponteiro, sem o hover da variante: para um Tooltip dizer o motivo. */
    hoverableWhenDisabled?: boolean
  }

type ButtonRender = React.ComponentProps<typeof ButtonPrimitive>["render"]

type SlotProps = { "data-slot"?: string }

const slotted = (element: React.ReactElement, slot: string) => {
  const own = element as React.ReactElement<SlotProps>
  return own.props["data-slot"]
    ? own
    : React.cloneElement(own, { "data-slot": slot })
}

/* O ui-sdk põe o data-slot da parte por cima das props; o do elemento do `render`
   (objeto ou retorno da função) vence, e o que chega ao Button é o padrão. */
function withSlot(
  render: ButtonRender,
  slot: string | undefined,
): ButtonRender {
  if (!slot) return render
  // biome-ignore lint/a11y/useButtonType: o type vem do primitivo, e um type neste elemento venceria o dele.
  if (!render) return <button data-slot={slot} />
  if (typeof render === "function")
    return ({ "data-slot": _part, ...props }, state) =>
      slotted(render(props, state), slot)
  return React.isValidElement<SlotProps>(render)
    ? slotted(render, slot)
    : render
}

/* Só o hover da variante sai quando desligado: o do autor, no className, fica com ele. */
function hoverableClass(
  variant: ButtonProps["variant"],
  size: ButtonProps["size"],
  className: ButtonProps["className"],
) {
  return (state: ButtonState) =>
    cn(
      variantClasses({ variant, size, hover: !state.disabled }),
      "data-disabled:pointer-events-auto",
      typeof className === "function" ? className(state) : className,
    )
}

function Button({
  className,
  variant = "default",
  size = "default",
  render,
  "data-slot": slot,
  hoverableWhenDisabled = false,
  focusableWhenDisabled,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-variant={variant}
      data-size={size}
      className={
        hoverableWhenDisabled
          ? hoverableClass(variant, size, className)
          : partClass(buttonVariants({ variant, size }), className)
      }
      render={withSlot(render, slot)}
      focusableWhenDisabled={hoverableWhenDisabled || focusableWhenDisabled}
      {...props}
    />
  )
}

export type { ButtonProps }
export { Button, buttonVariants }
