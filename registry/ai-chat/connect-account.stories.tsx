import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconArrowUp,
  IconBrandInstagram,
  IconBrandMeta,
  IconChevronDown,
  IconExternalLink,
  IconKey,
  IconMicrophone,
  IconPlus,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import {
  ConnectAccount,
  ConnectAccountBanner,
  ConnectAccountPermissions,
  ConnectAccountPicker,
  type ConnectAccountProps,
  type ConnectAccountStatus,
  ConnectAccountToken,
  type ConnectPlatform,
} from "./connect-account"
import {
  WorkRowHeader,
  WorkRowIcon,
  WorkRowRoot,
  WorkRowTitle,
} from "./work-row"

const META_ADS: ConnectPlatform = {
  name: "Meta Ads",
  icon: IconBrandMeta,
  brand: "meta",
}
const INSTAGRAM: ConnectPlatform = {
  name: "Instagram",
  icon: IconBrandInstagram,
  brand: "instagram",
}

const access = [
  { label: "Read metrics and campaigns" },
  { label: "Change the budget, only with your approval" },
]

const meta = {
  title: "AI Chat/Requests/Connect account",
  component: ConnectAccount,
  tags: ["autodocs"],
  args: {
    platform: META_ADS,
    title: "I need access to Meta Ads to see your campaigns",
    description: "With access, Paid media will be able to:",
    actionLabel: "Connect Meta Ads",
    waitingLabel: "Waiting for Facebook…",
    account: "Lumi Cosmetics",
    announcement: "Meta Ads connected. Paid media is back to work.",
    dismissedLabel:
      "Continuing without Meta Ads: Paid media will tell you what was left out",
    onAction: fn(),
    onDismiss: fn(),
    children: <ConnectAccountPermissions items={access} />,
  },
  decorators: [
    (Story) => (
      <div className="w-[min(448px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ConnectAccount>

export default meta
type Story = StoryObj<typeof meta>

const announcer = (root: HTMLElement) =>
  root.querySelector("[data-slot=request-announcer]") as HTMLElement

const onScreen = { ignore: "script, style, [aria-live], [aria-live] *" }

type FlowProps = ConnectAccountProps & {
  /** How the platform window ends: connected or closed without connecting. */
  result?: ConnectAccountStatus
}

/* The app changes the state: connecting waits for the platform window; "Not now" goes on without it. */
function Flow({ result = "connected", ...props }: FlowProps) {
  const [status, setStatus] = React.useState<ConnectAccountStatus>("idle")
  return (
    <div className="grid gap-0.5">
      <ConnectAccount
        {...props}
        status={status}
        onAction={() => {
          props.onAction?.()
          setStatus("connecting")
          window.setTimeout(() => setStatus(result), 600)
        }}
        onDismiss={() => {
          props.onDismiss?.()
          setStatus("dismissed")
        }}
      />
      {status === "connected" && (
        <WorkRowRoot status="running">
          <WorkRowHeader>
            <WorkRowIcon icon={IconBrandMeta} />
            <WorkRowTitle title="Reading the Meta Ads campaigns" shine>
              Reading the Meta Ads campaigns
            </WorkRowTitle>
          </WorkRowHeader>
        </WorkRowRoot>
      )}
    </div>
  )
}

export const NotConnected: Story = {
  name: "Not connected",
  play: async ({ args, canvas }) => {
    await expect(
      canvas.getByText("I need access to Meta Ads to see your campaigns"),
    ).toBeVisible()
    const items = canvas.getAllByRole("listitem")
    await expect(items.map((item) => item.textContent)).toEqual([
      "Read metrics and campaigns",
      "Change the budget, only with your approval",
    ])
    const connect = canvas.getByRole("button", { name: "Connect Meta Ads" })
    await expect(connect.getBoundingClientRect().height).toBe(32)
    await userEvent.click(connect)
    await expect(args.onAction).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole("button", { name: "Not now" }))
    await expect(args.onDismiss).toHaveBeenCalledOnce()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Both buttons stop while the Facebook window is open. */
export const Connecting: Story = {
  name: "Connecting (waiting for the platform)",
  args: { status: "connecting" },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("button", { name: "Connect Meta Ads" }),
    ).toHaveAttribute("aria-disabled", "true")
    await expect(
      canvas.getByRole("button", { name: "Not now" }),
    ).toHaveAttribute("aria-disabled", "true")
    await expect(canvas.getByText("Waiting for Facebook…")).toBeVisible()
    await expect(canvasElement.querySelector("[aria-busy=true]")).not.toBeNull()
  },
}

/* Connected: the card becomes a row with focus and the work goes on by itself right below. */
export const Connected: Story = {
  name: "Connected (becomes a row)",
  render: (args) => <Flow {...args} />,
  play: async ({ args, canvas, canvasElement }) => {
    const connect = canvas.getByRole("button", { name: "Connect Meta Ads" })
    await userEvent.click(connect)
    await expect(args.onAction).toHaveBeenCalledOnce()
    await expect(
      canvas.getByText("Waiting for Facebook…", onScreen),
    ).toBeVisible()
    await expect(connect).toHaveAttribute("aria-disabled", "true")
    await expect(connect).toHaveFocus()
    await waitFor(() =>
      expect(announcer(canvasElement)).toHaveTextContent(
        "Waiting for Facebook…",
      ),
    )
    const row = await canvas.findByTitle("Meta Ads connected · Lumi Cosmetics")
    await waitFor(() => expect(row.closest("[tabindex='-1']")).toHaveFocus())
    await expect(announcer(canvasElement)).toHaveTextContent(
      "Meta Ads connected. Paid media is back to work.",
    )
    await expect(
      canvas.getByTitle("Reading the Meta Ads campaigns"),
    ).toBeVisible()
    await expect(canvas.queryByRole("button")).toBeNull()
  },
}

/* The window closed without connecting: the card is active again and keeps focus. */
export const Cancelled: Story = {
  name: "Window closed (back to the card)",
  render: (args) => <Flow {...args} result="idle" />,
  play: async ({ args, canvas, canvasElement }) => {
    const connect = canvas.getByRole("button", { name: "Connect Meta Ads" })
    await userEvent.click(connect)
    await expect(args.onAction).toHaveBeenCalledOnce()
    await waitFor(() => expect(connect).not.toHaveAttribute("aria-disabled"))
    const card = canvasElement.querySelector("[data-slot=chat-card]")
    await waitFor(() => expect(card).toHaveFocus())
    await expect(
      canvas.queryByText("Waiting for Facebook…", onScreen),
    ).toBeNull()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* "Not now": the agent goes on without the data and says so in a row. */
export const Dismissed: Story = {
  name: "Not now (goes on without the account)",
  render: (args) => <Flow {...args} />,
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Not now" }))
    await expect(args.onDismiss).toHaveBeenCalledOnce()
    const row = await canvas.findByTitle(
      "Continuing without Meta Ads: Paid media will tell you what was left out",
    )
    await waitFor(() => expect(row.closest("[tabindex='-1']")).toHaveFocus())
    await expect(announcer(canvasElement)).toHaveTextContent(
      "Continuing without Meta Ads.",
    )
  },
}

export const Expired: Story = {
  name: "Access expired",
  args: {
    platform: INSTAGRAM,
    title: "Instagram access expired",
    description:
      "Since Dec 8, Community manager can't read the comments on @lumicosmetics.",
    actionLabel: "Reconnect",
    children: undefined,
  },
  play: async ({ args, canvas, canvasElement }) => {
    await expect(canvas.queryByRole("list")).toBeNull()
    await expect(
      canvasElement.querySelector(".tabler-icon-brand-instagram"),
    ).toHaveClass("text-brand-instagram")
    await userEvent.click(canvas.getByRole("button", { name: "Reconnect" }))
    await expect(args.onAction).toHaveBeenCalledOnce()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* What is already granted gets the check; what is missing, in amber with the X. */
export const MissingPermission: Story = {
  name: "Missing permission",
  args: {
    title: "A Meta Ads permission is missing",
    description: "To change budgets, Paid media needs:",
    actionLabel: "Grant permission",
    children: (
      <ConnectAccountPermissions
        items={[
          {
            label: "Read metrics and campaigns",
            state: "granted",
            note: "already granted",
          },
          { label: "Manage ads", state: "missing", note: "missing" },
        ]}
      />
    ),
  },
  play: async ({ canvas }) => {
    const [granted, missing] = canvas.getAllByRole("listitem")
    await expect(granted).toHaveTextContent(
      "Read metrics and campaigns · already granted",
    )
    await expect(missing).toHaveTextContent("Manage ads · missing")
    await expect(missing).toHaveClass("text-status-warning-text")
    await expect(missing.querySelector("svg")).toHaveClass("tabler-icon-x")
    await expect(
      canvas.getByRole("button", { name: "Grant permission" }),
    ).toBeEnabled()
  },
}

const accounts = [
  { value: "lumi", label: "Lumi Cosmetics", detail: "3 active campaigns" },
  { value: "outlet", label: "Lumi Outlet", detail: "1 active campaign" },
  { value: "old", label: "Lumi Cosmetics (old)", detail: "no campaigns" },
]

/* Kit radios (neutral `RadioOption`) in the compact 28px row: arrows switch the account and Tab leaves the group in one stop. */
export const ChooseAccount: Story = {
  name: "Several accounts to choose from",
  args: {
    title: "Which ad account should Paid media use?",
    description: "Your login has 3 accounts on Meta Ads.",
    actionLabel: "Use this account",
    dismissLabel: null,
    children: (
      <ConnectAccountPicker
        label="Ad accounts"
        options={accounts}
        defaultValue="outlet"
      />
    ),
  },
  play: async ({ canvas }) => {
    const group = canvas.getByRole("radiogroup", { name: "Ad accounts" })
    await expect(group).toBeVisible()
    const outlet = canvas.getByRole("radio", { name: /Lumi Outlet/ })
    await expect(outlet).toHaveAttribute("aria-checked", "true")
    await expect(outlet).toHaveAttribute("data-variant", "neutral")
    await expect(
      outlet.querySelector("[data-slot=radio-option-mark]"),
    ).toBeInTheDocument()
    await expect(outlet.getBoundingClientRect().height).toBe(28)
    await expect(getComputedStyle(outlet).fontSize).toBe("13px")
    await userEvent.click(outlet)
    await userEvent.keyboard("{ArrowUp}")
    const lumi = canvas.getByRole("radio", { name: /^Lumi Cosmetics 3/ })
    await expect(lumi).toHaveAttribute("aria-checked", "true")
    await expect(lumi).toHaveFocus()
    await expect(outlet).toHaveAttribute("aria-checked", "false")
    await expect(canvas.queryByRole("button", { name: "Not now" })).toBeNull()
    lumi.blur()
  },
}

/* The browser blocked the window: the action becomes a link to a new tab. */
export const PopupBlocked: Story = {
  name: "Pop-up blocked",
  args: {
    title: "The browser blocked the Facebook window",
    description:
      "Open it in a new tab to connect. The conversation waits for you to come back.",
    actionLabel: "Open in another tab",
    actionIcon: IconExternalLink,
    actionHref: "#connect-meta-ads",
    dismissLabel: "Try again",
    children: undefined,
  },
  play: async ({ args, canvas }) => {
    const link = canvas.getByRole("link", {
      name: "Open in another tab (opens in a new tab)",
    })
    await expect(link).toHaveAttribute("target", "_blank")
    await expect(link).toHaveAttribute("href", "#connect-meta-ads")
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }))
    await expect(args.onDismiss).toHaveBeenCalledOnce()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* While waiting for the new tab, the link stays in the Tab order but does not navigate: no click or key opens another tab. */
export const PopupBlockedWaiting: Story = {
  ...PopupBlocked,
  name: "Pop-up blocked, waiting for the tab",
  args: { ...PopupBlocked.args, status: "connecting" },
  play: async ({ args, canvas }) => {
    const link = canvas.getByRole("link", {
      name: "Open in another tab (opens in a new tab)",
    })
    await expect(link).toHaveAttribute("aria-disabled", "true")
    await expect(link).toHaveAttribute("href", "#connect-meta-ads")
    await expect(getComputedStyle(link).pointerEvents).toBe("none")
    const navigated: boolean[] = []
    const record = (event: MouseEvent) => {
      navigated.push(!event.defaultPrevented)
      event.preventDefault()
    }
    window.addEventListener("click", record)
    try {
      link.click()
      link.focus()
      await userEvent.keyboard("{Enter}")
    } finally {
      window.removeEventListener("click", record)
    }
    await expect(navigated).toEqual([false, false])
    await expect(args.onAction).not.toHaveBeenCalled()
    link.blur()
  },
}

/* The token stays hidden; the show button keeps its name and changes `aria-pressed`. */
export const WithToken: Story = {
  name: "With an access key",
  args: {
    platform: { name: "RD Station", icon: IconKey },
    title: "Paste the RD Station API token",
    description:
      "So Data export can send the campaign leads. Orbit stores the token encrypted.",
    actionLabel: "Save token",
    children: (
      <ConnectAccountToken
        label="API token"
        defaultValue="rd_live_8f2c9a71e4b3d6a0"
      />
    ),
  },
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText("API token")
    await expect(field).toHaveAttribute("type", "password")
    const reveal = canvas.getByRole("button", { name: "Show token" })
    await expect(reveal).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(reveal)
    await expect(field).toHaveAttribute("type", "text")
    await expect(reveal).toHaveAttribute("aria-pressed", "true")
    await expect(field).toHaveValue("rd_live_8f2c9a71e4b3d6a0")
    await userEvent.click(reveal)
    await expect(field).toHaveAttribute("type", "password")
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

function TokenFlow(props: ConnectAccountProps) {
  const [token, setToken] = React.useState("")
  const empty = token.trim() === ""
  return (
    <ConnectAccount
      {...props}
      description={empty ? "Paste the token to save." : props.description}
      actionDisabled={empty}
    >
      <ConnectAccountToken
        label="API token"
        value={token}
        onValueChange={setToken}
      />
    </ConnectAccount>
  )
}

/* With an empty field the action is off but still in the Tab order, and the description says what is missing. */
export const ActionDisabled: Story = {
  name: "Action off until the token is pasted",
  args: {
    ...WithToken.args,
    description: "Orbit stores the token encrypted.",
  },
  render: (args) => <TokenFlow {...args} />,
  play: async ({ args, canvas }) => {
    const save = canvas.getByRole("button", { name: "Save token" })
    await expect(save).toHaveAttribute("aria-disabled", "true")
    await expect(canvas.getByText("Paste the token to save.")).toBeVisible()
    await expect(getComputedStyle(save).pointerEvents).toBe("none")
    save.click()
    await expect(args.onAction).not.toHaveBeenCalled()
    await userEvent.click(canvas.getByLabelText("API token"))
    await userEvent.tab()
    await userEvent.tab()
    await expect(save).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onAction).not.toHaveBeenCalled()
    await userEvent.type(
      canvas.getByLabelText("API token"),
      "rd_live_8f2c9a71e4b3d6a0",
    )
    await expect(save).not.toHaveAttribute("aria-disabled")
    await userEvent.click(save)
    await expect(args.onAction).toHaveBeenCalledOnce()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Off with `actionHref`, the action is still a link in the Tab order but does not navigate. */
export const ActionDisabledLink: Story = {
  ...PopupBlocked,
  name: "Action off, as a link",
  args: { ...PopupBlocked.args, actionDisabled: true },
  play: async ({ args, canvas }) => {
    const link = canvas.getByRole("link", {
      name: "Open in another tab (opens in a new tab)",
    })
    await expect(link).toHaveAttribute("aria-disabled", "true")
    await expect(canvas.queryByText("Waiting for Facebook…")).toBeNull()
    const navigated: boolean[] = []
    const record = (event: MouseEvent) => {
      navigated.push(!event.defaultPrevented)
      event.preventDefault()
    }
    window.addEventListener("click", record)
    try {
      link.click()
      link.focus()
      await expect(link).toHaveFocus()
      await userEvent.keyboard("{Enter}")
    } finally {
      window.removeEventListener("click", record)
    }
    await expect(navigated).toEqual([false, false])
    await expect(args.onAction).not.toHaveBeenCalled()
    await expect(
      canvas.getByRole("button", { name: "Try again" }),
    ).not.toHaveAttribute("aria-disabled")
    link.blur()
  },
}

/* Without the account the agent cannot work: the banner sits above the composer, which comes from another batch. */
export const BlockingBanner: Story = {
  name: "Banner that blocks the agent",
  decorators: [
    (Story) => (
      <div className="w-[min(728px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <div className="grid gap-2">
      <ConnectAccountBanner onAction={args.onAction}>
        Connect Instagram to use Community manager
      </ConnectAccountBanner>
      <div
        aria-hidden="true"
        className="rounded-xl bg-background pt-3 pr-2.5 pb-2 pl-3.5 shadow-composer"
      >
        <p className="min-h-10 text-sm text-faint-foreground">
          Ask Community manager for something…
        </p>
        <div className="mt-1 flex items-center gap-0.5 text-[13px] text-muted-foreground">
          <IconPlus className="m-1.5 size-4.5" stroke={1.75} />
          <span className="flex items-center gap-1 px-1.5">
            Opus 5.5 · Medium <IconChevronDown className="size-3" />
          </span>
          <IconMicrophone className="m-1.5 ml-auto size-4.5" stroke={1.75} />
          <span className="ml-1 grid size-7 place-items-center rounded-lg bg-primary text-primary-foreground">
            <IconArrowUp className="size-3.5" stroke={2} />
          </span>
        </div>
      </div>
    </div>
  ),
  play: async ({ args, canvas }) => {
    const banner = canvas.getByRole("region", { name: "Account required" })
    await expect(banner).toHaveTextContent(
      "Connect Instagram to use Community manager",
    )
    await expect(banner.getBoundingClientRect().height).toBe(44)
    await userEvent.click(canvas.getByRole("button", { name: "Connect" }))
    await expect(args.onAction).toHaveBeenCalledOnce()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}
