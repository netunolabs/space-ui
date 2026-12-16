import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconCalendarClock,
  IconCircleCheck,
  IconInfoCircle,
  IconLock,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import {
  QuietToggle,
  RequestActions,
  RequestButton,
  RequestCard,
  type RequestConfirmation,
  RequestDescription,
  RequestFrame,
  type RequestFrameProps,
  RequestNote,
  RequestTitle,
  useConfirmedAction,
} from "./request-frame"
import { WorkRow } from "./work-row"

const verb = { running: "Approving", done: "Approved", failed: "Approve" }

const record = (
  <>
    <WorkRow icon={IconLock} verb={verb} object="activate peak hours" />
    <p className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
      <IconCircleCheck
        aria-hidden="true"
        stroke={1.75}
        className="size-3.5 text-status-success-text"
      />
      Peak hours active starting tomorrow
    </p>
  </>
)

const confirmation: RequestConfirmation = {
  title: "Activate peak hours?",
  description: "The ads will run only from 18:00 to 22:00.",
  confirmLabel: "Confirm",
}

type BodyProps = { onApprove?: () => void; confirm?: boolean }

function Body({ onApprove, confirm }: BodyProps) {
  const [approve, dialog] = useConfirmedAction(
    confirm ? confirmation : undefined,
    () => onApprove?.(),
  )
  return (
    <>
      <RequestTitle>Run the ads only at peak hours</RequestTitle>
      <RequestDescription>
        From 18:00 to 22:00, when the audience buys the most
      </RequestDescription>
      <RequestCard className="px-3 py-2.5 text-[13px] leading-[18px]">
        Holiday Kit campaign, 3 ad sets
      </RequestCard>
      <RequestNote icon={IconInfoCircle} className="mt-2.5">
        You can go back to running all day at any time.
      </RequestNote>
      <RequestActions
        start={<RequestButton look="ghost">Don't activate</RequestButton>}
      >
        <RequestButton icon={IconCalendarClock}>Schedule</RequestButton>
        <RequestButton look="primary" onClick={approve}>
          Activate
        </RequestButton>
      </RequestActions>
      {dialog}
    </>
  )
}

type FrameArgs = Omit<RequestFrameProps, "children">

const meta = {
  title: "AI Chat/Base/Request frame",
  component: RequestFrame,
  tags: ["autodocs"],
  args: {
    slot: "schedule-ads",
    status: "pending",
    label: "Approval needed",
    summary: "Run the ads only at peak hours",
    resolution: record,
    onOpenChange: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[min(560px,calc(100vw-2rem))] p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RequestFrame>

export default meta
type Story = StoryObj<typeof meta>

/* The app changes the status: approving resolves the request. */
function Flow(args: FrameArgs) {
  const [status, setStatus] = React.useState("pending")
  return (
    <RequestFrame
      {...args}
      status={status}
      resolved={status === "approved"}
      announcement={
        status === "approved" ? "Approved. Peak hours start tomorrow." : ""
      }
    >
      <Body onApprove={() => setStatus("approved")} />
    </RequestFrame>
  )
}

const live = (root: HTMLElement) =>
  root.querySelector("[data-slot=request-live]") as HTMLElement

/* The banner with a title, card, note and the kit's three buttons: ghost, raised and primary. */
export const Default: Story = {
  name: "Default",
  render: (args) => (
    <RequestFrame {...args}>
      <Body />
    </RequestFrame>
  ),
  play: async ({ canvas, canvasElement }) => {
    const banner = canvas.getByRole("region", { name: "Approval needed" })
    await expect(banner).toHaveAttribute("data-request", "schedule-ads")
    await expect(banner).toHaveAttribute("data-slot", "request-banner")
    const looks = {
      "Don't activate": "ghost",
      Schedule: "raised",
      Activate: "default",
    }
    for (const [name, variant] of Object.entries(looks)) {
      const button = canvas.getByRole("button", { name })
      await expect(button).toHaveAttribute("data-variant", variant)
      await expect(button.getBoundingClientRect().height).toBe(32)
    }
    await expect(
      canvasElement.querySelector("[data-slot=request-note]"),
    ).toHaveTextContent("You can go back to running all day at any time.")
    await expect(live(canvasElement)).toBeEmptyDOMElement()
  },
}

/* The spinner stays on the chosen button; disabled, it stays in the Tab order and Enter does nothing. */
export const Busy: Story = {
  name: "Resolving",
  args: { busy: true },
  render: (args) => (
    <RequestFrame {...args}>
      <RequestTitle>Run the ads only at peak hours</RequestTitle>
      <RequestActions
        start={
          <RequestButton look="ghost" disabled>
            Don't activate
          </RequestButton>
        }
      >
        <RequestButton look="primary" busy onClick={args.onOpenChange}>
          Activate
        </RequestButton>
      </RequestActions>
    </RequestFrame>
  ),
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByRole("region", { name: "Approval needed" }),
    ).toHaveAttribute("aria-busy", "true")
    const approve = canvas.getByRole("button", { name: "Activate" })
    await expect(approve).toHaveAttribute("data-busy")
    await expect(approve).toHaveAttribute("aria-disabled", "true")
    await expect(approve.querySelector("[data-slot=spinner]")).not.toBeNull()
    approve.focus()
    await userEvent.keyboard("{Enter}")
    await expect(approve).toHaveFocus()
    await expect(args.onOpenChange).not.toHaveBeenCalled()
  },
}

/* With the focus in the banner, the record that replaces it takes the focus and the screen reader hears the result. */
export const Resolved: Story = {
  name: "Resolved with the focus in the banner",
  render: (args) => <Flow {...args} />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Activate" }))
    const resolution = await waitFor(() => {
      const node = canvasElement.querySelector<HTMLElement>(
        "[data-slot=request-resolution]",
      )
      if (!node) throw new Error("still in the banner")
      return node
    })
    await waitFor(() => expect(resolution).toHaveFocus())
    await expect(resolution).toHaveAttribute("data-status", "approved")
    await expect(live(canvasElement)).toHaveTextContent(
      "Approved. Peak hours start tomorrow.",
    )
  },
}

function UndoFlow(args: FrameArgs) {
  const [status, setStatus] = React.useState("pending")
  return (
    <RequestFrame
      {...args}
      status={status}
      resolved={status === "approved"}
      resolution={
        <div className="flex items-center gap-2">
          {record}
          <RequestButton look="ghost" onClick={() => setStatus("pending")}>
            Undo
          </RequestButton>
        </div>
      }
    >
      <Body onApprove={() => setStatus("approved")} />
    </RequestFrame>
  )
}

/* Undo leaves with the record: the focus goes back to the banner header and doesn't fall to the body. */
export const Undo: Story = {
  name: "Undo returns the focus to the banner",
  render: (args) => <UndoFlow {...args} />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Activate" }))
    const undo = await canvas.findByRole("button", { name: "Undo" })
    await userEvent.click(undo)
    const toggle = await waitFor(() => {
      const node = canvasElement.querySelector<HTMLElement>(
        "[data-slot=request-banner-toggle]",
      )
      if (!node) throw new Error("still in the record")
      return node
    })
    await waitFor(() => expect(toggle).toHaveFocus())
    await userEvent.click(canvas.getByRole("button", { name: "Activate" }))
    await waitFor(() =>
      expect(
        canvasElement.querySelector("[data-slot=request-resolution]"),
      ).toHaveFocus(),
    )
  },
}

/* A request from the history, already resolved when the conversation opens: no focus, no announcement. */
export const ResolvedOnOpen: Story = {
  name: "Resolved, when the conversation opens",
  args: {
    status: "approved",
    resolved: true,
    announcement: "Approved. Peak hours start tomorrow.",
  },
  render: (args) => <RequestFrame {...args} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("region")).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=request-resolution]"),
    ).not.toHaveFocus()
    await expect(live(canvasElement)).toBeEmptyDOMElement()
  },
}

/* Above an amount, the yes opens a second yes; only Confirm goes on, Back gives up. */
export const Confirm: Story = {
  name: "Second yes",
  render: function Render(args) {
    const [approved, setApproved] = React.useState(0)
    return (
      <RequestFrame {...args} meta={approved ? "approved" : undefined}>
        <Body confirm onApprove={() => setApproved((count) => count + 1)} />
      </RequestFrame>
    )
  },
  play: async ({ canvas }) => {
    const page = within(document.body)
    await userEvent.click(canvas.getByRole("button", { name: "Activate" }))
    const first = await page.findByRole("alertdialog")
    await expect(first).toHaveAccessibleName("Activate peak hours?")
    await userEvent.click(within(first).getByRole("button", { name: "Back" }))
    await waitFor(() => expect(page.queryByRole("alertdialog")).toBeNull())
    await expect(canvas.queryByText(/approved/)).toBeNull()
    await userEvent.click(canvas.getByRole("button", { name: "Activate" }))
    const second = await page.findByRole("alertdialog")
    await userEvent.click(
      within(second).getByRole("button", { name: "Confirm" }),
    )
    await expect(await canvas.findByText(/approved/)).toBeVisible()
  },
}

const modes = [
  { value: "changes", label: "Changes" },
  { value: "final", label: "Final text" },
] as const

function Toggle() {
  const [mode, setMode] = React.useState<"changes" | "final">("changes")
  return (
    <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
      Show
      <QuietToggle
        label="Show"
        value={mode}
        onValueChange={setMode}
        options={modes}
      />
    </div>
  )
}

/* The trackless segmented control of the request headers: 28px, and the arrow keys change the choice. */
export const HeaderToggle: Story = {
  name: "Segmented control in the header",
  render: () => <Toggle />,
  play: async ({ canvas }) => {
    const group = canvas.getByRole("radiogroup", { name: "Show" })
    await expect(group.getBoundingClientRect().height).toBe(28)
    const changes = canvas.getByRole("radio", { name: "Changes" })
    await expect(changes).toBeChecked()
    changes.focus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(
      canvas.getByRole("radio", { name: "Final text" }),
    ).toBeChecked()
  },
}
