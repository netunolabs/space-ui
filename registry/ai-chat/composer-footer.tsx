"use client"

import { IconBook, IconBuildingStore } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu"

import type { AgentHue } from "./agent-avatar"
import { useControllableState } from "./chat-hooks"
import { AccountButton, type ConnectedAccount } from "./composer-footer.account"
import {
  FooterChevron,
  FooterConfirm,
  FooterRadioItem,
  footerLabelClass,
  footerMenuClass,
  footerTriggerClass,
  useFooterFit,
} from "./composer-footer.menu"
import { PersonAvatar } from "./person-avatar"

type ComposerBrand = {
  id: string
  name: string
  /** URL do logo. Sem ele, a inicial em branco sobre a cor do `hue`. */
  logo?: string
  hue?: AgentHue
  /** A letra do logo de reserva: "F" para "Ateliê Flor de Sal". Sem ela, a primeira do nome. */
  initial?: string
  /** O nome no rodapé estreito: "Lumi" para "Lumi Cosméticos". O leitor de tela segue com o nome todo. */
  shortName?: string
  /** O resumo no menu: "3 contas", "Instagram". */
  accountsLabel?: string
}

type MenuPresentation = React.ComponentProps<typeof Menu>["presentation"]

function BrandLogo({ brand, size }: { brand: ComposerBrand; size: 14 | 16 }) {
  if (brand.logo)
    return (
      <img
        src={brand.logo}
        alt=""
        className={cn(
          "shrink-0 rounded-[0.25rem] object-cover",
          size === 14 ? "size-3.5" : "size-4",
        )}
      />
    )
  return (
    <PersonAvatar
      name={brand.initial ?? brand.name}
      initials={1}
      shape="square"
      tone="brand"
      hue={brand.hue}
      size={size}
    />
  )
}

function BrandName({ brand }: { brand?: ComposerBrand }) {
  if (!brand) return "Escolher marca"
  if (!brand.shortName) return brand.name
  return (
    <>
      <span className="@max-[30rem]/composer-footer:hidden">{brand.name}</span>
      <span className="hidden @max-[30rem]/composer-footer:inline">
        {brand.shortName}
      </span>
    </>
  )
}

type BrandPickerProps = {
  brands: ComposerBrand[]
  value: string | null
  onPick: (id: string) => void
  onManageBrands?: () => void
  presentation?: MenuPresentation
}

function BrandPicker({
  brands,
  value,
  onPick,
  onManageBrands,
  presentation,
}: BrandPickerProps) {
  const brand = brands.find((item) => item.id === value)
  return (
    <Menu presentation={presentation}>
      <MenuTrigger
        render={
          <Button
            variant="ghost"
            size="xs"
            data-slot="brand-picker"
            className={cn(footerTriggerClass, "min-w-0 gap-1.5")}
          />
        }
      >
        {brand ? (
          <BrandLogo brand={brand} size={14} />
        ) : (
          <IconBuildingStore
            aria-hidden="true"
            stroke={1.75}
            className="size-3.5"
          />
        )}
        <span className="sr-only">
          {brand ? `Marca: ${brand.name}` : "Escolher marca"}
        </span>
        <span aria-hidden="true" className={footerLabelClass}>
          <BrandName brand={brand} />
        </span>
        <FooterChevron />
      </MenuTrigger>
      <MenuContent
        side="top"
        align="start"
        grabber
        className={cn("min-w-64", footerMenuClass)}
      >
        <MenuGroup>
          <MenuGroupLabel className="px-2 pt-1.5 pb-1 leading-4">
            Marcas da agência
          </MenuGroupLabel>
          <MenuRadioGroup value={value} onValueChange={(next) => onPick(next)}>
            {brands.map((item) => (
              <FooterRadioItem
                key={item.id}
                value={item.id}
                label={item.name}
                leading={<BrandLogo brand={item} size={16} />}
              >
                <span className="flex items-center gap-3">
                  <span className="truncate">{item.name}</span>
                  {item.accountsLabel && (
                    <span className="ml-auto text-xs font-normal whitespace-nowrap text-faint-foreground">
                      {item.accountsLabel}
                    </span>
                  )}
                </span>
              </FooterRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuGroup>
        {onManageBrands && (
          <>
            <MenuSeparator />
            <MenuItem onClick={onManageBrands} className="font-medium">
              <IconBuildingStore aria-hidden="true" stroke={1.75} />
              Gerenciar marcas
            </MenuItem>
          </>
        )}
      </MenuContent>
    </Menu>
  )
}

type BrandSwap = { from: ComposerBrand; to: ComposerBrand }

type SwitchBrandDialogProps = {
  open: boolean
  from?: ComposerBrand
  to?: ComposerBrand
  onOpenChange: (open: boolean) => void
  onConfirm: (id: string) => void
}

/* Trocar de marca no meio da conversa não mistura contas: a troca abre uma conversa nova. */
function SwitchBrandDialog({
  open,
  from,
  to,
  onOpenChange,
  onConfirm,
}: SwitchBrandDialogProps) {
  return (
    <FooterConfirm
      stacked
      open={open && to !== undefined}
      onOpenChange={onOpenChange}
      title={`Trocar para ${to?.name}?`}
      description={`Esta conversa continua com as contas de ${from?.name}. Para trabalhar com ${to?.name}, comece uma conversa nova.`}
      confirmLabel="Começar uma conversa nova com esta marca"
      onConfirm={() => to && onConfirm(to.id)}
    />
  )
}

const NO_ACCOUNTS: ConnectedAccount[] = []

function BrandGuideChip({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="ml-1 inline-flex h-5 items-center gap-1 rounded-md bg-surface-recessed px-1.5 whitespace-nowrap outline-ring hover:text-foreground focus-visible:outline-2 @max-[30rem]/composer-footer:hidden"
    >
      <IconBook aria-hidden="true" stroke={1.75} className="size-3 text-icon" />
      Guia da marca
    </button>
  )
}

type ComposerFooterProps = Omit<React.ComponentProps<"div">, "children"> & {
  brands: ComposerBrand[]
  brandId?: string | null
  defaultBrandId?: string | null
  onBrandChange?: (id: string) => void
  accounts?: ConnectedAccount[]
  onReconnect?: (account: ConnectedAccount) => void
  onManageBrands?: () => void
  /** Com ele, aparece o atalho "Guia da marca". */
  onOpenBrandGuide?: () => void
  /** Já há mensagens: com `onNewConversation`, trocar de marca oferece uma conversa nova; sem ele, a marca troca direto. */
  conversationStarted?: boolean
  onNewConversation?: (brandId: string) => void
  /** Quem trabalha com as contas, com artigo: "a Mídia paga". */
  agentName?: string
  /** Escondido no composer compacto. */
  collapsed?: boolean
  /** O lado direito: seletor de autonomia e medidor de créditos. */
  end?: React.ReactNode
  /** O menu de marcas; `auto` vira folha em tela pequena de toque. */
  presentation?: MenuPresentation
}

function ComposerFooter({
  brands,
  brandId,
  defaultBrandId = null,
  onBrandChange,
  accounts = NO_ACCOUNTS,
  onReconnect,
  onManageBrands,
  onOpenBrandGuide,
  conversationStarted,
  onNewConversation,
  agentName,
  collapsed = false,
  end,
  presentation = "auto",
  className,
  ...props
}: ComposerFooterProps) {
  const [current, commit] = useControllableState({
    value: brandId,
    defaultValue: defaultBrandId,
    onChange: (next) => next && onBrandChange?.(next),
  })
  const [switching, setSwitching] = React.useState(false)
  /* Os nomes ficam os da escolha: o app pode trocar a marca ou a lista antes de o diálogo acabar de fechar. */
  const [swap, setSwap] = React.useState<BrandSwap>()
  const brand = brands.find((item) => item.id === current)
  const root = React.useRef<HTMLDivElement>(null)
  useFooterFit(root)
  const pick = (id: string) => {
    if (id === current) return
    const to = brands.find((item) => item.id === id)
    if (conversationStarted && brand && to && onNewConversation) {
      setSwap({ from: brand, to })
      setSwitching(true)
    } else commit(id)
  }
  return (
    <div
      data-slot="composer-footer"
      data-collapsed={collapsed || undefined}
      inert={collapsed}
      className={cn(
        "group/footer grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-180 ease-out data-collapsed:grid-rows-[0fr] data-collapsed:opacity-0 reduced-motion:transition-none",
        className,
      )}
      {...props}
    >
      <div
        ref={root}
        className="group/composer-footer @container/composer-footer min-h-0 group-data-collapsed/footer:overflow-hidden"
      >
        <div
          data-footer-row=""
          className="mt-1.5 flex h-6 items-center justify-between gap-2 pr-3 pl-2.5 text-xs font-medium text-muted-foreground"
        >
          <div className="flex min-w-0 items-center gap-1">
            <BrandPicker
              brands={brands}
              value={current}
              onPick={pick}
              onManageBrands={onManageBrands}
              presentation={presentation}
            />
            {brand ? (
              <span className="flex items-center gap-0.5">
                {accounts.map((account) => (
                  <AccountButton
                    key={account.id}
                    account={account}
                    agentName={agentName}
                    onReconnect={onReconnect}
                  />
                ))}
              </span>
            ) : (
              <span className="truncate text-faint-foreground @max-[30rem]/composer-footer:hidden">
                As contas aparecem depois da marca
              </span>
            )}
            {brand && onOpenBrandGuide && (
              <BrandGuideChip onClick={onOpenBrandGuide} />
            )}
          </div>
          {end && <div className="flex shrink-0 items-center gap-1">{end}</div>}
        </div>
      </div>
      <SwitchBrandDialog
        open={switching}
        from={swap?.from}
        to={swap?.to}
        onOpenChange={setSwitching}
        onConfirm={(id) => {
          setSwitching(false)
          onNewConversation?.(id)
        }}
      />
    </div>
  )
}

export type {
  AccountPlatform,
  AccountStatus,
  ConnectedAccount,
} from "./composer-footer.account"
export type { ComposerBrand, ComposerFooterProps }
export { ComposerFooter }
