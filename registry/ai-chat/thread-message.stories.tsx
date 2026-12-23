import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconMessageReply, IconMoodPlus } from "@tabler/icons-react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { AgentAvatar } from "./agent-avatar"
import { ChatTime } from "./chat-time"
import { MessageAction } from "./message-actions"
import { PersonAvatar } from "./person-avatar"
import { ReactionBar } from "./reaction-bar"
import { ReplySummary } from "./reply-summary"
import { ThreadDivider, ThreadMessage } from "./thread-message"

const ana = <PersonAvatar name="Ana Ribeiro" size={32} />
const planner = <AgentAvatar hue="tide" size={32} shape="square" />

const meta = {
  title: "AI Chat/Messages/Thread message",
  component: ThreadMessage,
  tags: ["autodocs"],
  args: {
    avatar: ana,
    name: "Ana Ribeiro",
    time: <ChatTime date="2026-12-14T14:32:00-03:00" />,
    children:
      "Can we move the launch to Thursday?\nThe photos arrive tomorrow.",
    actions: (
      <>
        <MessageAction label="Add a reaction" icon={IconMoodPlus} />
        <MessageAction label="Reply in a thread" icon={IconMessageReply} />
      </>
    ),
  },
  decorators: [
    (Story) => (
      <div className="w-[40rem] max-w-full pt-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ThreadMessage>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const message = canvas.getByRole("article", { name: "Ana Ribeiro" })
    await expect(message).toHaveTextContent("14:32")
    const action = canvas.getByRole("button", { name: "Add a reaction" })
    await userEvent.tab()
    await expect(action).toHaveFocus()
    const bar = action.closest("[data-slot=message-actions]") as Element
    await waitFor(() => expect(getComputedStyle(bar).opacity).toBe("1"))
  },
}

const noop = () => undefined

/* Days, an agent with its role in a label, and what goes below the text. */
export const Conversation: Story = {
  name: "In a conversation",
  render: (args) => (
    <div>
      <ThreadDivider>Monday, December 14</ThreadDivider>
      <ThreadMessage
        {...args}
        after={
          <>
            <ReactionBar
              items={[
                { emoji: "👍", count: 3, mine: true },
                { emoji: "🎉", count: 1 },
              ]}
              onToggle={noop}
            />
            <ReplySummary
              avatars={<PersonAvatar name="Leo Martins" size={20} />}
              label="3 replies"
              detail="last one 5 min ago"
            />
          </>
        }
      />
      <ThreadDivider>Today</ThreadDivider>
      <ThreadMessage {...args} avatar={planner} name="Paid media" tag="Agent">
        <p>
          I compared the two weeks. <strong>Thursday</strong> costs 12% less per
          click, for three reasons:
        </p>
        <ul>
          <li>Fewer brands advertise after Wednesday.</li>
          <li>The audience opens the app later in the day.</li>
        </ul>
      </ThreadMessage>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getAllByRole("article")).toHaveLength(2)
    await expect(
      canvas.getByRole("article", { name: "Paid media" }),
    ).toHaveTextContent("Agent")
    await expect(canvas.getByRole("heading", { name: "Today" })).toBeVisible()
  },
}

export const Compact: Story = {
  name: "Compact",
  args: {
    compact: true,
    avatar: <PersonAvatar name="Ana Ribeiro" size={24} />,
    actions: undefined,
  },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
}
