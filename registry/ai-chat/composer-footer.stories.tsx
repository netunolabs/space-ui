import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { AutonomyPicker } from "./autonomy-picker"
import {
  type ComposerBrand,
  ComposerFooter,
  type ConnectedAccount,
} from "./composer-footer"
import { CreditsMeter } from "./credits-meter"

const brands: ComposerBrand[] = [
  {
    id: "lumi",
    name: "Lumi Cosmetics",
    hue: "mars",
    accountsLabel: "3 accounts",
  },
  {
    id: "bravo",
    name: "Bravo Coffee",
    hue: "saturn",
    accountsLabel: "2 accounts",
  },
  {
    id: "salt",
    name: "Sea Salt Studio",
    hue: "tide",
    initial: "F",
    accountsLabel: "Instagram",
  },
]

const accounts: ConnectedAccount[] = [
  {
    id: "ig",
    platform: "instagram",
    handle: "@lumicosmetics",
    status: "connected",
  },
  {
    id: "meta",
    platform: "meta",
    handle: "Lumi Cosmetics",
    status: "connected",
  },
  {
    id: "tt",
    platform: "tiktok",
    handle: "@lumicosmetics",
    status: "connected",
  },
]

const expired: ConnectedAccount[] = accounts.map((account) =>
  account.id === "tt"
    ? { ...account, status: "expired", since: "2026-12-08T09:00:00-03:00" }
    : account,
)

/* The composer comes from another batch: here, just the box to hold the footer's place. */
function ComposerPlaceholder({ compact }: { compact?: boolean }) {
  return (
    <div
      className={
        compact
          ? "flex h-12 items-center rounded-xl bg-background px-4 text-sm text-faint-foreground shadow-composer ring-1 ring-border"
          : "h-29 rounded-xl bg-background px-4 pt-3 text-sm text-faint-foreground shadow-composer ring-1 ring-border"
      }
    >
      {compact
        ? "Ask Paid media a question"
        : "Ask Paid media for something. Use @ to mention campaigns and posts"}
    </div>
  )
}

const meta = {
  title: "AI Chat/Composer/Composer footer",
  component: ComposerFooter,
  tags: ["autodocs"],
  args: {
    brands,
    defaultBrandId: "lumi",
    accounts,
    agentName: "Paid media",
    onBrandChange: fn(),
    onReconnect: fn(),
    onManageBrands: fn(),
    onOpenBrandGuide: fn(),
    onNewConversation: fn(),
    end: <AutonomyPicker />,
  },
  render: (args) => (
    <div className="w-190 px-4 pt-3 pb-4">
      <ComposerFooter {...args} />
    </div>
  ),
} satisfies Meta<typeof ComposerFooter>

export default meta
type Story = StoryObj<typeof meta>

const page = () => within(document.body)

/* Focus rests on the popup itself: the screenshot has no ring, as in the prototype. */
const rest = (element: HTMLElement) => element.focus()
const footer = (root: HTMLElement) =>
  root.querySelector("[data-slot=composer-footer]") as HTMLElement

export const AllConnected: Story = {
  name: "All accounts connected",
  render: (args) => (
    <div className="w-190 px-4 pt-4 pb-4">
      <ComposerPlaceholder />
      <ComposerFooter {...args} />
    </div>
  ),
  play: async ({ args, canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("button", { name: "Brand: Lumi Cosmetics" }),
    ).toHaveTextContent("Lumi Cosmetics")
    for (const name of [
      "Instagram @lumicosmetics, connected",
      "Meta Ads Lumi Cosmetics, connected",
      "TikTok @lumicosmetics, connected",
    ])
      await expect(canvas.getByRole("button", { name })).toBeVisible()
    await expect(
      footer(canvasElement).querySelectorAll("[data-slot=status-dot]"),
    ).toHaveLength(0)
    await expect(footer(canvasElement).getBoundingClientRect().height).toBe(30)
    await userEvent.click(canvas.getByRole("button", { name: "Brand guide" }))
    await expect(args.onOpenBrandGuide).toHaveBeenCalledOnce()
    const instagram = canvas.getByRole("button", {
      name: "Instagram @lumicosmetics, connected",
    })
    await userEvent.click(instagram)
    const popover = await page().findByRole("dialog", {
      name: "Instagram @lumicosmetics",
    })
    await expect(popover).toHaveTextContent("Connected")
    await expect(
      within(popover).queryByRole("button", { name: "Reconnect" }),
    ).toBeNull()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(instagram).toHaveFocus())
    instagram.blur()
  },
}

/* The amber dot marks the account; a click tells since when and reconnects. */
export const ExpiredAccount: Story = {
  name: "Expired account (amber dot)",
  args: { accounts: expired },
  render: (args) => (
    <div className="w-190 px-4 pt-40 pb-4">
      <ComposerFooter {...args} />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const tiktok = canvas.getByRole("button", {
      name: "TikTok @lumicosmetics, access expired",
    })
    const dot = tiktok.parentElement?.querySelector("[data-slot=status-dot]")
    await expect(dot).toHaveAttribute("data-tone", "warning")
    await userEvent.click(tiktok)
    const popover = await page().findByRole("dialog", {
      name: "TikTok @lumicosmetics",
    })
    await expect(popover).toHaveTextContent("Access expired on Tue, Dec 8")
    await expect(popover).toHaveTextContent(
      "Without it, Paid media can't read or publish on TikTok.",
    )
    await userEvent.click(
      within(popover).getByRole("button", { name: "Reconnect" }),
    )
    await expect(args.onReconnect).toHaveBeenCalledWith(expired[2])
    rest(popover)
  },
}

export const NoBrand: Story = {
  name: "No brand chosen",
  args: { defaultBrandId: null },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Choose brand" })
    await expect(
      canvas.getByText("Accounts show up after the brand"),
    ).toBeVisible()
    await expect(canvas.queryByRole("button", { name: /connected/ })).toBeNull()
    await expect(
      canvas.queryByRole("button", { name: "Brand guide" }),
    ).toBeNull()
    await userEvent.click(trigger)
    const menu = await page().findByRole("menu")
    const options = within(menu).getAllByRole("menuitemradio")
    for (const option of options)
      await expect(option).toHaveAttribute("aria-checked", "false")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(trigger).toHaveFocus())
    trigger.blur()
  },
}

/* Choosing another brand switches the accounts; at the end, the menu stays open with Lumi checked. */
export const AgencyBrands: Story = {
  name: "Agency with several brands",
  render: (args) => (
    <div className="w-190 px-4 pt-50 pb-4">
      <ComposerFooter {...args} />
    </div>
  ),
  play: async ({ args, canvas, step }) => {
    const trigger = canvas.getByRole("button", { name: /^Brand: / })
    const choose = async (name: RegExp) => {
      await userEvent.click(trigger)
      const menu = await page().findByRole("menu")
      await userEvent.click(within(menu).getByRole("menuitemradio", { name }))
      await waitFor(() => expect(page().queryByRole("menu")).toBeNull())
    }
    await step("switches to Bravo and back to Lumi", async () => {
      await choose(/Bravo Coffee/)
      await expect(args.onBrandChange).toHaveBeenLastCalledWith("bravo")
      await expect(trigger).toHaveAccessibleName("Brand: Bravo Coffee")
      await choose(/Lumi Cosmetics/)
      await expect(args.onBrandChange).toHaveBeenLastCalledWith("lumi")
    })
    await step("Manage brands", async () => {
      await userEvent.click(trigger)
      const menu = await page().findByRole("menu")
      await userEvent.click(
        within(menu).getByRole("menuitem", { name: "Manage brands" }),
      )
      await expect(args.onManageBrands).toHaveBeenCalledOnce()
      await waitFor(() => expect(page().queryByRole("menu")).toBeNull())
    })
    await step("the menu open for the screenshot", async () => {
      await userEvent.click(trigger)
      const menu = await page().findByRole("menu")
      await waitFor(() =>
        expect(within(menu).getByText("Agency brands")).toBeVisible(),
      )
      await expect(
        within(menu).getByRole("menuitemradio", { name: /Lumi Cosmetics/ }),
      ).toHaveAttribute("aria-checked", "true")
      await expect(menu.offsetWidth).toBeGreaterThanOrEqual(256)
      rest(menu)
    })
  },
}

/* With the conversation under way, the switch becomes a new conversation; this one keeps its brand. */
export const SwitchMidConversation: Story = {
  name: "Switch brands mid-conversation",
  args: { conversationStarted: true },
  render: (args) => (
    <div className="w-190 px-4 pt-50 pb-4">
      <ComposerFooter {...args} />
    </div>
  ),
  play: async ({ args, canvas, step }) => {
    const trigger = canvas.getByRole("button", {
      name: "Brand: Lumi Cosmetics",
    })
    const ask = async () => {
      await userEvent.click(trigger)
      const menu = await page().findByRole("menu")
      await userEvent.click(
        within(menu).getByRole("menuitemradio", { name: /Bravo Coffee/ }),
      )
      return page().findByRole("alertdialog", {
        name: "Switch to Bravo Coffee?",
      })
    }
    await step("confirming opens a new conversation", async () => {
      const dialog = await ask()
      await userEvent.click(
        within(dialog).getByRole("button", {
          name: "Start a new conversation with this brand",
        }),
      )
      await expect(args.onNewConversation).toHaveBeenCalledWith("bravo")
      await expect(dialog).not.toHaveTextContent("undefined")
      await expect(args.onBrandChange).not.toHaveBeenCalled()
      await waitFor(() => expect(page().queryByRole("alertdialog")).toBeNull())
      await expect(trigger).toHaveAccessibleName("Brand: Lumi Cosmetics")
    })
    await step("the dialog open for the screenshot", async () => {
      const dialog = await ask()
      const [cancel, confirm] = within(dialog).getAllByRole("button")
      await expect(cancel).toHaveAccessibleName("Cancel")
      await expect(confirm.getBoundingClientRect().bottom).toBeLessThanOrEqual(
        cancel.getBoundingClientRect().top,
      )
      await expect(confirm.getBoundingClientRect().width).toBe(
        cancel.getBoundingClientRect().width,
      )
      await waitFor(() =>
        expect(dialog.getAnimations({ subtree: true })).toHaveLength(0),
      )
      rest(dialog)
    })
  },
}

/* Without `onNewConversation` there is no new conversation to offer: the brand switches without the dialog. */
export const SwitchWithoutNewConversation: Story = {
  name: "Switch brands without a new conversation in the app",
  args: { conversationStarted: true, onNewConversation: undefined },
  render: (args) => (
    <div className="w-190 px-4 pt-50 pb-4">
      <ComposerFooter {...args} />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Brand: Lumi Cosmetics",
    })
    await userEvent.click(trigger)
    const menu = await page().findByRole("menu")
    await userEvent.click(
      within(menu).getByRole("menuitemradio", { name: /Bravo Coffee/ }),
    )
    await waitFor(() => expect(page().queryByRole("menu")).toBeNull())
    await expect(page().queryByRole("alertdialog")).toBeNull()
    await expect(args.onBrandChange).toHaveBeenLastCalledWith("bravo")
    await expect(trigger).toHaveAccessibleName("Brand: Bravo Coffee")
    trigger.blur()
  },
}

function NewConversationApp() {
  const [brandId, setBrandId] = React.useState("lumi")
  const [started, setStarted] = React.useState(true)
  return (
    <div className="w-190 px-4 pt-50 pb-4">
      <ComposerFooter
        brands={brands}
        brandId={brandId}
        accounts={accounts}
        conversationStarted={started}
        onNewConversation={(id) => {
          setBrandId(id)
          setStarted(false)
        }}
      />
    </div>
  )
}

/* The app opens the new conversation with the other brand already set: the dialog closes with the chosen names. */
export const SwitchIntoNewConversation: Story = {
  name: "Switch brands and the app opens the new conversation",
  render: () => <NewConversationApp />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Brand: Lumi Cosmetics",
    })
    await userEvent.click(trigger)
    const menu = await page().findByRole("menu")
    await userEvent.click(
      within(menu).getByRole("menuitemradio", { name: /Bravo Coffee/ }),
    )
    const dialog = await page().findByRole("alertdialog", {
      name: "Switch to Bravo Coffee?",
    })
    await userEvent.click(
      within(dialog).getByRole("button", {
        name: "Start a new conversation with this brand",
      }),
    )
    await expect(trigger).toHaveAccessibleName("Brand: Bravo Coffee")
    await expect(dialog).toHaveTextContent(
      "This conversation stays with the accounts of Lumi Cosmetics.",
    )
    await waitFor(() => expect(page().queryByRole("alertdialog")).toBeNull())
    trigger.blur()
  },
}

const tight = (root: HTMLElement) =>
  root.querySelector("[data-slot=composer-footer] > div") as HTMLElement

/* When the labels do not fit, they leave and only the icons with the arrow stay; screen readers keep the names. */
export const Narrow: Story = {
  name: "Narrow (icons only)",
  render: (args) => (
    <div className="w-90 px-1 py-3">
      <ComposerFooter {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(tight(canvasElement)).toHaveAttribute("data-tight")
    const brand = canvas.getByRole("button", { name: "Brand: Lumi Cosmetics" })
    const collapsed = (element: HTMLElement) =>
      expect(element.getBoundingClientRect().width).toBeLessThanOrEqual(1)
    await collapsed(within(brand).getByText("Lumi Cosmetics"))
    await expect(brand.querySelector(":scope > svg:last-child")).toBeVisible()
    await expect(
      canvas.queryByRole("button", { name: "Brand guide" }),
    ).toBeNull()
    const autonomy = canvas.getByRole("button", {
      name: "Autonomy: asks for approval",
    })
    await collapsed(within(autonomy).getByText("Asks for approval"))
    await expect(
      canvas.getByRole("button", { name: "TikTok @lumicosmetics, connected" }),
    ).toBeVisible()
  },
}

/* On phones the short name and the autonomy label fit, without the arrows, as on the chat screen. */
export const Mobile: Story = {
  name: "On a phone (360px)",
  args: {
    brands: brands.map((brand) =>
      brand.id === "lumi" ? { ...brand, shortName: "Lumi" } : brand,
    ),
    accounts: accounts.slice(0, 2),
  },
  render: (args) => (
    <div className="w-90 px-3 pt-3 pb-4">
      <ComposerPlaceholder />
      <ComposerFooter {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(tight(canvasElement)).not.toHaveAttribute("data-tight")
    const brand = canvas.getByRole("button", { name: "Brand: Lumi Cosmetics" })
    await expect(within(brand).getByText("Lumi")).toBeVisible()
    await expect(within(brand).getByText("Lumi Cosmetics")).not.toBeVisible()
    const autonomy = canvas.getByRole("button", {
      name: "Autonomy: asks for approval",
    })
    await expect(within(autonomy).getByText("Asks for approval")).toBeVisible()
    await expect(
      autonomy.querySelector(":scope > svg:last-child"),
    ).not.toBeVisible()
  },
}

/* As a sheet, the brand menu rises from the bottom of the screen with the handle on top, like the + menu and send. */
export const BrandSheet: Story = {
  name: "Brands in a sheet on a phone",
  args: { presentation: "sheet" },
  render: (args) => (
    <div className="w-90 px-3 pt-3 pb-4">
      <ComposerFooter {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Brand: Lumi Cosmetics" }),
    )
    const sheet = await page().findByRole("menu")
    await expect(sheet).toHaveAttribute("data-presentation", "sheet")
    await expect(
      sheet.querySelector('[data-slot="menu-grabber"]'),
    ).toBeInTheDocument()
    await userEvent.click(
      within(sheet).getByRole("menuitemradio", { name: /^Bravo Coffee/ }),
    )
    await waitFor(() => expect(page().queryByRole("menu")).toBeNull())
  },
}

/* A broken connection gets the red dot; the popover says since when and offers to reconnect. */
export const BrokenAccount: Story = {
  name: "Connection error (red dot)",
  args: {
    accounts: accounts.map((account) =>
      account.id === "meta"
        ? { ...account, status: "broken", since: "2026-12-11T14:00:00-03:00" }
        : account,
    ),
  },
  render: (args) => (
    <div className="w-190 px-4 pt-40 pb-4">
      <ComposerFooter {...args} />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const meta = canvas.getByRole("button", {
      name: "Meta Ads Lumi Cosmetics, connection error",
    })
    const dot = meta.parentElement?.querySelector("[data-slot=status-dot]")
    await expect(dot).toHaveAttribute("data-tone", "danger")
    await userEvent.click(meta)
    const popover = await page().findByRole("dialog", {
      name: "Meta Ads Lumi Cosmetics",
    })
    await expect(popover).toHaveTextContent(
      "The connection stopped working on Fri, Dec 11",
    )
    await userEvent.click(
      within(popover).getByRole("button", { name: "Reconnect" }),
    )
    await expect(args.onReconnect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "meta", status: "broken" }),
    )
    rest(popover)
  },
}

function ReconnectApp() {
  const [list, setList] = React.useState(expired)
  return (
    <div className="w-190 px-4 pt-40 pb-4">
      <ComposerFooter
        brands={brands}
        defaultBrandId="lumi"
        accounts={list}
        onReconnect={(account) =>
          setList((current) =>
            current.map((item) =>
              item.id === account.id ? { ...item, status: "connected" } : item,
            ),
          )
        }
      />
    </div>
  )
}

/* Reconnect leaves when the account comes back: focus stays in the popover, which stays open with "Connected". */
export const ReconnectKeepsFocus: Story = {
  name: "Reconnect and focus stays in the popover",
  render: () => <ReconnectApp />,
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", {
        name: "TikTok @lumicosmetics, access expired",
      }),
    )
    const popover = await page().findByRole("dialog", {
      name: "TikTok @lumicosmetics",
    })
    await userEvent.click(
      within(popover).getByRole("button", { name: "Reconnect" }),
    )
    await expect(popover).toHaveTextContent("Connected")
    await waitFor(() => expect(popover).toHaveFocus())
    await userEvent.keyboard("{Escape}")
    const tiktok = canvas.getByRole("button", {
      name: "TikTok @lumicosmetics, connected",
    })
    await waitFor(() => expect(tiktok).toHaveFocus())
    tiktok.blur()
  },
}

/* On the right, the credits meter comes after autonomy and only shows from 70% on. */
export const WithCredits: Story = {
  name: "With the credits meter",
  args: {
    end: (
      <>
        <AutonomyPicker />
        <CreditsMeter
          usage={[
            {
              id: "images",
              label: "Images",
              unit: "image",
              used: 72,
              total: 100,
            },
          ]}
        />
      </>
    ),
  },
  play: async ({ canvas }) => {
    const autonomy = canvas.getByRole("button", {
      name: "Autonomy: asks for approval",
    })
    const meter = canvas.getByRole("button", {
      name: "Credits for image: 72% used",
    })
    await expect(
      autonomy.compareDocumentPosition(meter) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    await expect(meter.getBoundingClientRect().height).toBe(24)
  },
}

export const HiddenInCompact: Story = {
  name: "Hidden in the compact composer",
  args: { collapsed: true },
  render: (args) => (
    <div className="w-190 px-4 py-4">
      <ComposerPlaceholder compact />
      <ComposerFooter {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const root = footer(canvasElement)
    await expect(root).toHaveAttribute("inert")
    await waitFor(() => expect(root.getBoundingClientRect().height).toBe(0))
    await expect(getComputedStyle(root).opacity).toBe("0")
  },
}
