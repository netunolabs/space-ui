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

/* `link` puts Aurora only on the underline: Aurora text on white fails contrast. */
const variantClasses = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-50 data-pending:cursor-progress aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&:not([data-pending])_[data-show=pending]]:hidden data-pending:[&_[data-show=idle]]:hidden",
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
        xl: "h-11 gap-3 px-6 has-[>svg]:px-4 [&_svg:not([class*='size-'])]:size-[18px]",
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
    /** When disabled, it stays in the Tab order and gets the pointer, without the variant's hover: lets a Tooltip say why. */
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

/* The ui-sdk puts the part's data-slot over the props; the one on the `render` element
   (object or function result) wins, and what reaches Button is the default. */
function withSlot(
  render: ButtonRender,
  slot: string | undefined,
): ButtonRender {
  if (!slot) return render
  // biome-ignore lint/a11y/useButtonType: the type comes from the primitive, and a type on this element would override it.
  if (!render) return <button data-slot={slot} />
  if (typeof render === "function")
    return ({ "data-slot": _part, ...props }, state) =>
      slotted(render(props, state), slot)
  return React.isValidElement<SlotProps>(render)
    ? slotted(render, slot)
    : render
}

/* Only the variant's hover goes away when disabled: the author's own, in className, stays. */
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
