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
  /** Logo URL. Without it, the initial in white over the `hue` color. */
  logo?: string
  hue?: AgentHue
  /** The letter of the fallback logo: "S" for "The Sea Salt Studio". Without it, the first letter of the name. */
  initial?: string
  /** The name in a narrow footer: "Lumi" for "Lumi Cosmetics". The screen reader still gets the full name. */
  shortName?: string
  /** The summary in the menu: "3 accounts", "Instagram". */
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
  if (!brand) return "Choose brand"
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
          {brand ? `Brand: ${brand.name}` : "Choose brand"}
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
            Agency brands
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
              Manage brands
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

/* Switching brands mid-conversation does not mix accounts: the switch opens a new conversation. */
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
      title={`Switch to ${to?.name}?`}
      description={`This conversation stays with the accounts of ${from?.name}. To work with ${to?.name}, start a new conversation.`}
      confirmLabel="Start a new conversation with this brand"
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
      Brand guide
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
  /** With it, the "Brand guide" shortcut shows. */
  onOpenBrandGuide?: () => void
  /** There are messages: with `onNewConversation`, switching brands offers a new conversation; without it, it switches right away. */
  conversationStarted?: boolean
  onNewConversation?: (brandId: string) => void
  /** Who works with the accounts: "Paid media". */
  agentName?: string
  /** Hidden in the compact composer. */
  collapsed?: boolean
  /** The right side: autonomy picker and credits meter. */
  end?: React.ReactNode
  /** The brand menu; `auto` becomes a sheet on small touch screens. */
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
  /* The names stay as chosen: the app may change the brand or the list before the dialog finishes closing. */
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
                Accounts show up after the brand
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
