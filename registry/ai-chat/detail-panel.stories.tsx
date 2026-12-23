import type { Decorator, Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { OrbFace } from "@/components/ui/faces/orb-face"

import { AgentAvatar } from "./agent-avatar"
import {
  DetailPanel,
  DetailProfile,
  DetailRow,
  DetailSection,
} from "./detail-panel"
import { PersonAvatar } from "./person-avatar"
import { SidePanelLayout, SidePanelToggle } from "./side-panel"

const about = (
  <>
    <DetailProfile
      media={
        <OrbFace
          recipe={{
            v: 1,
            style: "orbs",
            look: "free",
            color: "tide",
            second: "uranus",
            third: "saturn",
            seed: 4,
          }}
          size={64}
        />
      }
      title="Holiday campaign"
      detail="4 people and 2 agents"
    />
    <DetailSection title="Members" end="3">
      <DetailRow
        media={<PersonAvatar name="Ana Ribeiro" size={28} />}
        title="Ana Ribeiro"
        note="(you)"
        detail="Design"
      />
      <DetailRow
        media={<PersonAvatar name="Leo Martins" size={28} />}
        title="Leo Martins"
        detail="Marketing"
      />
      <DetailRow
        media={<AgentAvatar hue="tide" size={24} status="success" />}
        title="Paid media"
        detail="Comparing the cost per click"
        end={<span className="text-xs text-muted-foreground">Agent</span>}
      />
    </DetailSection>
    <DetailSection title="Goal">
      <p className="text-[13px] leading-[18px]">
        Sell out the Holiday Kit by December 20.
      </p>
    </DetailSection>
  </>
)

const framed: Decorator = (Story) => (
  <div className="h-[30rem] w-80 border">
    <Story />
  </div>
)

const meta = {
  title: "AI Chat/Screen/Detail panel",
  component: DetailPanel,
  tags: ["autodocs"],
  args: { title: "Details", onClose: fn(), children: about },
} satisfies Meta<typeof DetailPanel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  name: "Default",
  decorators: [framed],
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole("region", { name: "Details" })).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Close panel" }))
    await expect(args.onClose).toHaveBeenCalledOnce()
  },
}

const replies = Array.from({ length: 30 }, (_, index) => `Reply ${index + 1}`)

/* `follow` opens at the last reply, and the footer stays in place. */
export const Follow: Story = {
  name: "Following the end",
  decorators: [framed],
  args: {
    title: "Replies",
    follow: true,
    footer: <p className="rounded-xl border p-3">The composer goes here.</p>,
    children: (
      <ul className="grid gap-3 p-4">
        {replies.map((reply) => (
          <li key={reply}>{reply}</li>
        ))}
      </ul>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const region = canvas.getByRole("region", { name: "Replies" })
    const box = region.getBoundingClientRect()
    const last = canvas.getByText("Reply 30").getBoundingClientRect()
    await expect(last.bottom).toBeLessThanOrEqual(box.bottom)
    await expect(last.top).toBeGreaterThanOrEqual(box.top)
  },
}

/* Inside a `SidePanelLayout`, the button closes the panel with no `onClose`. */
export const InSidePanel: Story = {
  name: "In a side panel",
  args: { onClose: undefined },
  decorators: [
    (Story) => (
      <div className="flex h-[30rem] w-[56rem] border">
        <SidePanelLayout
          defaultOpen
          defaultSize={36}
          minSize="280px"
          presentation="inline"
          panel={<Story />}
        >
          <div className="flex justify-end p-2">
            <SidePanelToggle />
          </div>
        </SidePanelLayout>
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const toggle = canvas.getByRole("button", { name: "Side panel" })
    await userEvent.click(canvas.getByRole("button", { name: "Close panel" }))
    await waitFor(() => expect(toggle).toHaveAttribute("aria-pressed", "false"))
  },
}
