import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconCalendar, IconChartBar, IconPhoto } from "@tabler/icons-react"
import * as React from "react"
import { expect } from "storybook/test"

import { Tabs, TabsList, TabsPanel, TabsTab } from "./tabs"

const meta = {
  title: "Components/Tabs",
  component: Tabs,
  tags: ["autodocs"],
} satisfies Meta<typeof Tabs>

export default meta
type Story = StoryObj<typeof meta>

const panel = "w-96 rounded-lg border p-4 text-sm"

export const Default: Story = {
  render: () => (
    <Tabs defaultValue="posts">
      <TabsList aria-label="Campaign">
        <TabsTab value="posts">Posts</TabsTab>
        <TabsTab value="ads">Ads</TabsTab>
        <TabsTab value="report">Report</TabsTab>
      </TabsList>
      <TabsPanel value="posts" className={panel}>
        12 posts scheduled for this week.
      </TabsPanel>
      <TabsPanel value="ads" className={panel}>
        3 active ads, $1,240 spent.
      </TabsPanel>
      <TabsPanel value="report" className={panel}>
        Reach of 48K accounts, +12% over last month.
      </TabsPanel>
    </Tabs>
  ),
}

export const WithIcons: Story = {
  render: () => (
    <Tabs defaultValue="calendar">
      <TabsList aria-label="View">
        <TabsTab value="calendar">
          <IconCalendar /> Calendar
        </TabsTab>
        <TabsTab value="media">
          <IconPhoto /> Media
        </TabsTab>
        <TabsTab value="metrics">
          <IconChartBar /> Metrics
        </TabsTab>
      </TabsList>
      <TabsPanel value="calendar" className={panel}>
        Editorial calendar.
      </TabsPanel>
      <TabsPanel value="media" className={panel}>
        Media library.
      </TabsPanel>
      <TabsPanel value="metrics" className={panel}>
        Account metrics.
      </TabsPanel>
    </Tabs>
  ),
}

export const Vertical: Story = {
  render: () => (
    <Tabs defaultValue="general" orientation="vertical">
      <TabsList aria-label="Settings">
        <TabsTab value="general">General</TabsTab>
        <TabsTab value="accounts">Connected accounts</TabsTab>
        <TabsTab value="billing">Billing</TabsTab>
      </TabsList>
      <TabsPanel value="general" className={panel}>
        Workspace name and time zone.
      </TabsPanel>
      <TabsPanel value="accounts" className={panel}>
        Instagram, Facebook and TikTok.
      </TabsPanel>
      <TabsPanel value="billing" className={panel}>
        Plan and invoices.
      </TabsPanel>
    </Tabs>
  ),
}

export const DisabledTab: Story = {
  render: () => (
    <Tabs defaultValue="organic">
      <TabsList aria-label="Type">
        <TabsTab value="organic">Organic</TabsTab>
        <TabsTab value="paid" disabled>
          Paid (connect Meta Ads)
        </TabsTab>
      </TabsList>
      <TabsPanel value="organic" className={panel}>
        Organic posts.
      </TabsPanel>
      <TabsPanel value="paid" className={panel}>
        Ads.
      </TabsPanel>
    </Tabs>
  ),
}

/* The track is a tint of the text, not a gray of its own: on the sidebar gray it stays one step darker, as on the page. */
export const OnSidebarGray: Story = {
  name: "On the sidebar gray",
  render: () => (
    <div className="w-96 rounded-lg bg-sidebar p-3">
      <Tabs defaultValue="events">
        <TabsList aria-label="Turn">
          <TabsTab value="events">Events</TabsTab>
          <TabsTab value="timings">Timings</TabsTab>
        </TabsList>
        <TabsPanel value="events" className="p-2 text-sm">
          12 events.
        </TabsPanel>
        <TabsPanel value="timings" className="p-2 text-sm">
          First text after 840 ms.
        </TabsPanel>
      </Tabs>
    </div>
  ),
  play: async ({ canvas }) => {
    const list = canvas.getByRole("tablist", { name: "Turn" })
    const surface = list.closest<HTMLElement>(".bg-sidebar")
    if (!surface) throw new Error("surface missing")
    const track = getComputedStyle(list).backgroundColor
    await expect(track).not.toBe(getComputedStyle(surface).backgroundColor)
    await expect(track).not.toBe("rgba(0, 0, 0, 0)")
  },
}

export const Controlled: Story = {
  render: function Controlled() {
    const [value, setValue] = React.useState("drafts")
    return (
      <div className="flex flex-col gap-2">
        <Tabs value={value} onValueChange={(next) => next && setValue(next)}>
          <TabsList aria-label="Posts">
            <TabsTab value="drafts">Drafts</TabsTab>
            <TabsTab value="scheduled">Scheduled</TabsTab>
            <TabsTab value="published">Published</TabsTab>
          </TabsList>
          <TabsPanel value="drafts" className={panel}>
            4 drafts.
          </TabsPanel>
          <TabsPanel value="scheduled" className={panel}>
            9 scheduled.
          </TabsPanel>
          <TabsPanel value="published" className={panel}>
            31 published.
          </TabsPanel>
        </Tabs>
        <p className="text-sm text-muted-foreground">Tab: {value}</p>
      </div>
    )
  },
}
