import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconChecklist,
  IconFolder,
  IconHash,
  IconHome,
  IconInbox,
  IconMessagePlus,
  IconPlus,
  IconSearch,
  IconSettings,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import {
  AgentAvatar,
  type AgentHue,
  agentHueStyle,
} from "@/components/ui/ai-chat/agent-avatar"
import { IconAction } from "@/components/ui/ai-chat/icon-action"
import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"
import {
  Sidebar,
  SidebarAction,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarTitle,
} from "./sidebar"
import { WorkspaceSwitcher } from "./workspace-switcher"

type Thread = {
  id: string
  name: string
  kind: "channel" | "person" | "agent"
  hue: AgentHue
  unread?: number
  pinned?: boolean
}

const threads: Thread[] = [
  {
    id: "launch",
    name: "Launch plan",
    kind: "channel",
    hue: "tide",
    pinned: true,
  },
  {
    id: "maya",
    name: "Maya Chen",
    kind: "person",
    hue: "nebula",
    pinned: true,
  },
  {
    id: "design",
    name: "Design review",
    kind: "channel",
    hue: "mars",
    unread: 3,
  },
  { id: "research", name: "Research agent", kind: "agent", hue: "uranus" },
  { id: "leo", name: "Leo Park", kind: "person", hue: "saturn", unread: 1 },
  { id: "weekly", name: "Weekly sync", kind: "channel", hue: "aurora" },
  { id: "billing", name: "Billing assistant", kind: "agent", hue: "saturn" },
]

/* The colored hashtag square of a channel, composed from the agent's color and a Tabler icon. */
function ChannelTile({ hue }: { hue: AgentHue }) {
  return (
    <span
      style={agentHueStyle(hue)}
      className="grid size-4 place-items-center rounded-[4px] bg-[color-mix(in_oklab,var(--agent)_22%,var(--background))] text-[color-mix(in_oklab,var(--agent)_85%,var(--foreground))]"
    >
      <IconHash className="size-[10.5px]" stroke={3.2} />
    </span>
  )
}

function ThreadIcon({ thread }: { thread: Thread }) {
  if (thread.kind === "channel") return <ChannelTile hue={thread.hue} />
  if (thread.kind === "agent") return <AgentAvatar hue={thread.hue} size={16} />
  return <PersonAvatar name={thread.name} hue={thread.hue} size={16} />
}

function ThreadItem({
  thread,
  current,
}: {
  thread: Thread
  current?: boolean
}) {
  const { unread = 0 } = thread
  return (
    <SidebarItem
      href={`#/conversations/${thread.id}`}
      icon={<ThreadIcon thread={thread} />}
      label={thread.name}
      current={current}
      unread={unread > 0}
      unreadLabel={`${unread} unread`}
    />
  )
}

const meta = {
  title: "App/Navigation/Sidebar",
  component: Sidebar,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  decorators: [
    (Story, { parameters }) => (
      <div
        className="flex max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl bg-background ring-1 ring-border"
        style={{ width: 520, height: 420, ...parameters.frame }}
      >
        <Story />
        <div className="flex-1" />
      </div>
    ),
  ],
} satisfies Meta<typeof Sidebar>

export default meta
type Story = StoryObj<typeof meta>

function ConversationsSidebar({
  onFind,
  onNew,
}: {
  onFind?: React.MouseEventHandler<HTMLElement>
  onNew?: React.MouseEventHandler<HTMLElement>
}) {
  return (
    <Sidebar variant="page">
      <SidebarHeader>
        <SidebarTitle>Conversations</SidebarTitle>
      </SidebarHeader>
      <SidebarContent>
        <SidebarAction
          icon={<IconSearch />}
          label="Search"
          shortcut="mod+k"
          onClick={onFind}
        />
        <SidebarAction
          icon={<IconMessagePlus />}
          label="New conversation"
          onClick={onNew}
        />
        <SidebarGroup label="Favorites" collapsible>
          {threads
            .filter((thread) => thread.pinned)
            .map((thread) => (
              <ThreadItem key={thread.id} thread={thread} />
            ))}
        </SidebarGroup>
        <SidebarGroup label="Conversations" collapsible>
          {threads
            .filter((thread) => !thread.pinned)
            .map((thread) => (
              <ThreadItem
                key={thread.id}
                thread={thread}
                current={thread.id === "research"}
              />
            ))}
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}

/* The page's own list: page background, 256px, a title row as tall as the page header. */
export const Page: Story = {
  name: "Page list",
  render: () => <ConversationsSidebar />,
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: "Conversations" })
    await expect(nav).toHaveAttribute("data-variant", "page")
    await expect(nav.getBoundingClientRect().width).toBe(256)
    const header = nav.querySelector<HTMLElement>("[data-slot=sidebar-header]")
    await expect(header?.getBoundingClientRect().height).toBe(44)
    const row = within(nav).getByRole("link", { name: /^Weekly sync/ })
    const style = getComputedStyle(row)
    await expect([
      style.height,
      style.fontSize,
      style.fontWeight,
      style.columnGap,
      style.cursor,
    ]).toEqual(["26px", "12.5px", "500", "9px", "pointer"])
    await expect(within(nav).getAllByRole("group")).toHaveLength(2)
    const favorites = canvas.getByRole("group", { name: "Favorites" })
    await expect(within(favorites).getAllByRole("listitem")).toHaveLength(2)
    const toggle = within(favorites).getByRole("button", { name: "Favorites" })
    await expect(getComputedStyle(toggle).fontSize).toBe("11.5px")
    const above = within(nav).getByRole("button", { name: "New conversation" })
    await expect(
      favorites.getBoundingClientRect().top -
        above.getBoundingClientRect().bottom,
    ).toBe(10)
  },
}

/* The current row gets `aria-current="page"`, the darker tint and semibold text, so the tint isn't the only cue. */
export const Current: Story = {
  name: "Current item",
  render: () => <ConversationsSidebar />,
  play: async ({ canvas }) => {
    const current = canvas.getByRole("link", { name: "Research agent" })
    const other = canvas.getByRole("link", { name: "Weekly sync" })
    await expect(current).toHaveAttribute("aria-current", "page")
    await expect(other).not.toHaveAttribute("aria-current")
    await expect(getComputedStyle(current).backgroundColor).not.toBe(
      getComputedStyle(other).backgroundColor,
    )
    await expect(getComputedStyle(current).fontWeight).toBe("600")
    await expect(getComputedStyle(other).fontWeight).toBe("500")
  },
}

/* The dot is only color: the link's name ends with the unread text. */
export const Unread: Story = {
  name: "Unread dots",
  render: () => <ConversationsSidebar />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("link", { name: /^Design review/ }),
    ).toHaveAccessibleName(/^Design review\s?, 3 unread$/)
    await expect(
      canvas.getByRole("link", { name: /^Leo Park/ }),
    ).toHaveAccessibleName(/^Leo Park\s?, 1 unread$/)
    const read = canvas.getByRole("link", { name: "Weekly sync" })
    await expect(read.querySelector("[data-slot=status-dot]")).toBeNull()
  },
}

/* The shortcut shows in a `Kbd` and in `aria-keyshortcuts`; the app registers the key itself. */
export const Shortcut: Story = {
  name: "Action with a shortcut",
  args: { onClick: fn() },
  render: function Render({ onClick }) {
    return <ConversationsSidebar onFind={onClick} />
  },
  play: async ({ canvas, args }) => {
    const search = canvas.getByRole("button", { name: "Search" })
    await waitFor(() =>
      expect(search.getAttribute("aria-keyshortcuts")).toMatch(
        /^(Meta|Control)\+k$/i,
      ),
    )
    await expect(search.querySelector("kbd")).toHaveAttribute(
      "aria-hidden",
      "true",
    )
    await expect(
      canvas.getByRole("button", { name: "New conversation" }),
    ).not.toHaveAttribute("aria-keyshortcuts")
    await userEvent.click(search)
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}

/* A collapsible group's label is a button; closed, its rows leave the DOM. */
export const Collapse: Story = {
  name: "Collapsible group",
  render: () => <ConversationsSidebar />,
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole("button", { name: "Favorites" })
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await waitFor(() =>
      expect(canvas.queryByRole("link", { name: "Launch plan" })).toBeNull(),
    )
    await userEvent.keyboard("{Enter}")
    const reopened = await canvas.findByRole("link", { name: "Launch plan" })
    await waitFor(() => expect(reopened).toBeVisible())
  },
}

/* The main menu: sidebar gray, a header with the workspace, counts at the end and an account row below. */
export const Nav: Story = {
  name: "Main menu",
  args: { onClick: fn() },
  render: function Render({ onClick }) {
    return (
      <Sidebar aria-label="Main">
        <SidebarHeader>
          <WorkspaceSwitcher
            variant="ghost"
            items={[
              { id: "northwind", label: "Northwind" },
              { id: "acme", label: "Acme Studio" },
            ]}
            value="northwind"
          />
        </SidebarHeader>
        <SidebarContent>
          <SidebarItem href="#/home" icon={<IconHome />} label="Home" current />
          <SidebarItem
            href="#/inbox"
            icon={<IconInbox />}
            label="Inbox"
            end="12"
          />
          <SidebarItem
            href="#/tasks"
            icon={<IconChecklist />}
            label="Tasks"
            end="4"
          />
          <SidebarGroup
            label="Projects"
            action={
              <IconAction
                label="New project"
                icon={IconPlus}
                size="xs"
                onClick={(event) => onClick?.(event)}
              />
            }
          >
            <SidebarItem
              href="#/p/brand"
              icon={<IconFolder />}
              label="Brand refresh"
            />
            <SidebarItem
              href="#/p/site"
              icon={<IconFolder />}
              label="Website"
              unread
            />
          </SidebarGroup>
          <SidebarGroup label="Agents">
            <SidebarItem
              href="#/a/research"
              icon={<AgentAvatar hue="uranus" size={16} />}
              label="Research agent"
            />
            <SidebarItem
              href="#/a/billing"
              icon={<AgentAvatar hue="saturn" size={16} />}
              label="Billing assistant"
            />
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarItem
            href="#/settings"
            icon={<IconSettings />}
            label="Settings"
          />
        </SidebarFooter>
      </Sidebar>
    )
  },
  play: async ({ canvas, args }) => {
    const nav = canvas.getByRole("navigation", { name: "Main" })
    await expect(nav).toHaveAttribute("data-variant", "nav")
    await expect(nav.getBoundingClientRect().width).toBe(256)
    await expect(canvas.getByRole("link", { name: "Inbox 12" })).toBeVisible()
    await expect(canvas.getByRole("link", { name: "Home" })).toHaveAttribute(
      "aria-current",
      "page",
    )
    await expect(
      canvas.getByRole("link", { name: /^Website\s?, unread$/ }),
    ).toBeVisible()
    const projects = canvas.getByRole("group", { name: "Projects" })
    await userEvent.click(
      within(projects).getByRole("button", { name: "New project" }),
    )
    await expect(args.onClick).toHaveBeenCalledOnce()
    await expect(canvas.queryByRole("button", { name: "Agents" })).toBeNull()
  },
}

function RouterLink(props: React.ComponentProps<"a">) {
  return <a data-router-link="" {...props} />
}

/* `render` swaps the `<a>` for the router's link, which gets `href`, `data-slot` and the row's classes. */
export const RouterLinks: Story = {
  name: "Router links",
  render: () => (
    <Sidebar variant="page" aria-label="Projects">
      <SidebarContent>
        <SidebarItem
          href="/projects/brand"
          label="Brand refresh"
          render={<RouterLink className="italic" />}
          current
        />
        <SidebarItem
          href="/projects/site"
          label="Website"
          render={<RouterLink />}
        />
      </SidebarContent>
    </Sidebar>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Brand refresh" })
    await expect(link).toHaveAttribute("data-router-link")
    await expect(link).toHaveAttribute("href", "/projects/brand")
    await expect(link).toHaveAttribute("data-slot", "sidebar-item")
    await expect(link).toHaveAttribute("aria-current", "page")
    await expect(link).toHaveClass("italic", "h-6.5")
  },
}

/* Without `href` or `render`, a row is a button: for an app with no addresses, such as a desktop tool. */
export const Buttons: Story = {
  name: "Rows without an address",
  args: { onClick: fn() },
  render: function Render({ onClick }) {
    const [currentId, setCurrentId] = React.useState("research")
    return (
      <Sidebar aria-label="Agents">
        <SidebarContent>
          <SidebarGroup label="Agents">
            {threads
              .filter((thread) => thread.kind === "agent")
              .map((thread) => (
                <SidebarItem
                  key={thread.id}
                  icon={<AgentAvatar hue={thread.hue} size={16} />}
                  label={thread.name}
                  current={thread.id === currentId}
                  onClick={(event) => {
                    setCurrentId(thread.id)
                    onClick?.(event)
                  }}
                />
              ))}
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    )
  },
  play: async ({ canvas, args }) => {
    await expect(canvas.queryAllByRole("link")).toHaveLength(0)
    const billing = canvas.getByRole("button", { name: "Billing assistant" })
    await expect(billing).toHaveAttribute("type", "button")
    await expect(billing).toHaveAttribute("data-slot", "sidebar-item")
    await userEvent.click(billing)
    await expect(args.onClick).toHaveBeenCalledOnce()
    await expect(billing).toHaveAttribute("aria-current", "page")
    await expect(
      canvas.getByRole("button", { name: "Research agent" }),
    ).not.toHaveAttribute("aria-current")
  },
}

/* When the list is the page, `render` turns the title into its `h1`. */
export const TitleLevel: Story = {
  name: "Title as the page heading",
  render: () => (
    <Sidebar variant="page">
      <SidebarHeader>
        {/* biome-ignore lint/a11y/useHeadingContent: SidebarTitle puts the text inside the h1 */}
        <SidebarTitle render={<h1 />}>Inbox</SidebarTitle>
      </SidebarHeader>
      <SidebarContent>
        <SidebarItem href="#/inbox/1" label="Quarterly report" />
      </SidebarContent>
    </Sidebar>
  ),
  play: async ({ canvas }) => {
    const title = canvas.getByRole("heading", { level: 1, name: "Inbox" })
    await expect(title).toHaveAttribute("data-slot", "sidebar-title")
    await expect(
      canvas.getByRole("navigation", { name: "Inbox" }),
    ).toBeVisible()
  },
}

const longNames: Thread[] = [
  {
    id: "long-channel",
    name: "Quarterly planning for the northern region and the partner network",
    kind: "channel",
    hue: "tide",
    unread: 8,
  },
  {
    id: "long-person",
    name: "Alexandra Montgomery-Fitzgerald Whitaker",
    kind: "person",
    hue: "mars",
  },
]

/* A long name ends in an ellipsis; the dot and the count keep their place. */
export const LongNames: Story = {
  name: "Long names",
  render: () => (
    <Sidebar variant="page" aria-label="Conversations">
      <SidebarContent>
        <SidebarGroup label="A group label long enough to need an ellipsis at the end">
          {longNames.map((thread) => (
            <ThreadItem key={thread.id} thread={thread} />
          ))}
          <SidebarItem
            href="#/long-count"
            label="Customer feedback from the spring survey"
            end="1,204"
          />
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  ),
  play: async ({ canvasElement }) => {
    const content = canvasElement.querySelector<HTMLElement>(
      "[data-slot=sidebar-content]",
    )
    if (!content) throw new Error("sidebar content not found")
    await expect(content.scrollWidth).toBeLessThanOrEqual(content.clientWidth)
    for (const row of content.querySelectorAll<HTMLElement>("a")) {
      await expect(row.getBoundingClientRect().height).toBe(26)
      const label = row.querySelector<HTMLElement>(".truncate")
      await expect(label?.scrollWidth).toBeGreaterThan(label?.clientWidth ?? 0)
    }
    const dot = content.querySelector<HTMLElement>("[data-slot=status-dot]")
    await expect(dot?.getBoundingClientRect().width).toBe(6)
  },
}

/* With `emptyLabel`, an empty group shows a line of faint text in place of the list. */
export const Empty: Story = {
  name: "Empty group",
  render: () => (
    <Sidebar variant="page">
      <SidebarHeader>
        <SidebarTitle>Conversations</SidebarTitle>
      </SidebarHeader>
      <SidebarContent>
        <SidebarAction icon={<IconMessagePlus />} label="New conversation" />
        <SidebarGroup
          label="Favorites"
          emptyLabel="Star a conversation to keep it here."
        />
        <SidebarGroup label="Conversations" emptyLabel="No conversations yet.">
          {[]}
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("No conversations yet.")).toBeVisible()
    await expect(
      canvas.getByText("Star a conversation to keep it here."),
    ).toBeVisible()
    await expect(canvas.queryAllByRole("list")).toHaveLength(0)
    await expect(canvas.queryAllByRole("link")).toHaveLength(0)
  },
}

const many: Thread[] = Array.from({ length: 40 }, (_, index) => {
  const base = threads[index % threads.length]
  return {
    ...base,
    id: `${base.id}-${index}`,
    name: `${base.name} ${index + 1}`,
  }
})

/* The content scrolls between a fixed header and footer. */
export const ManyItems: Story = {
  name: "Many items that scroll",
  render: () => (
    <Sidebar aria-label="Main">
      <SidebarHeader>
        <SidebarTitle>Acme Studio</SidebarTitle>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup label="Conversations">
          {many.map((thread) => (
            <ThreadItem
              key={thread.id}
              thread={thread}
              current={thread.id === "weekly-5"}
            />
          ))}
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarItem
          href="#/settings"
          icon={<IconSettings />}
          label="Settings"
        />
      </SidebarFooter>
    </Sidebar>
  ),
  play: async ({ canvasElement, canvas }) => {
    const content = canvasElement.querySelector<HTMLElement>(
      "[data-slot=sidebar-content]",
    )
    const header = canvasElement.querySelector<HTMLElement>(
      "[data-slot=sidebar-header]",
    )
    if (!content || !header) throw new Error("sidebar parts not found")
    await expect(content.scrollHeight).toBeGreaterThan(content.clientHeight)
    const top = header.getBoundingClientRect().top
    content.scrollTop = content.scrollHeight
    await waitFor(() => expect(content.scrollTop).toBeGreaterThan(0))
    await expect(header.getBoundingClientRect().top).toBe(top)
    await expect(canvas.getByRole("link", { name: "Settings" })).toBeVisible()
  },
}

/* In a narrow column the rows shrink with it and nothing spills sideways. */
export const Narrow: Story = {
  name: "Narrow width",
  parameters: { frame: { width: 200 } },
  render: () => (
    <Sidebar variant="page" className="w-full">
      <SidebarHeader>
        <SidebarTitle>Conversations</SidebarTitle>
        <IconAction label="New conversation" icon={IconMessagePlus} size="xs" />
      </SidebarHeader>
      <SidebarContent>
        <SidebarAction icon={<IconSearch />} label="Search" shortcut="mod+k" />
        <SidebarGroup label="Recent">
          {threads.slice(0, 5).map((thread) => (
            <ThreadItem key={thread.id} thread={thread} />
          ))}
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  ),
  play: async ({ canvasElement }) => {
    const sidebar = canvasElement.querySelector<HTMLElement>(
      "[data-slot=sidebar]",
    )
    if (!sidebar) throw new Error("sidebar not found")
    await expect(sidebar.getBoundingClientRect().width).toBeLessThanOrEqual(200)
    for (const part of sidebar.querySelectorAll<HTMLElement>(
      "[data-slot=sidebar-header], [data-slot=sidebar-content]",
    ))
      await expect(part.scrollWidth).toBeLessThanOrEqual(part.clientWidth)
  },
}
