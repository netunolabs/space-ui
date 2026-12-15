import type { Icon } from "@tabler/icons-react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import type * as React from "react"

/* O glifo tem 16px e ocupa 14px na linha: o ícone fica do tamanho da caixa-alta do texto. */
const iconBoxVariants = cva(
  "inline-grid size-3.5 shrink-0 place-items-center [&>svg]:size-4 [&>svg]:shrink-0",
  {
    variants: {
      tone: {
        default: "text-icon",
        inherit: "",
        faint: "text-faint-foreground",
        foreground: "text-foreground",
        success: "text-status-success-text",
        warning: "text-status-warning-text",
        danger: "text-status-danger-text",
      },
    },
    defaultVariants: { tone: "default" },
  },
)

type IconBoxTone = NonNullable<VariantProps<typeof iconBoxVariants>["tone"]>

type IconBoxProps = React.ComponentProps<"span"> & {
  /** Um ícone do Tabler. Sem ele, o filho ocupa a caixa (ShineIcon, Spinner, AgentAvatar). */
  icon?: Icon
  tone?: IconBoxTone
  /** Por padrão 1,75, o traço dos ícones do chat. */
  stroke?: number
}

function IconBox({
  icon: Glyph,
  tone = "default",
  stroke = 1.75,
  className,
  children,
  ...props
}: IconBoxProps) {
  return (
    <span
      data-slot="icon-box"
      data-tone={tone}
      aria-hidden="true"
      className={cn(iconBoxVariants({ tone }), className)}
      {...props}
    >
      {Glyph ? <Glyph stroke={stroke} /> : children}
    </span>
  )
}

export type { IconBoxProps, IconBoxTone }
export { IconBox, iconBoxVariants }
