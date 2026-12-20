import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconPencil,
  IconPlugConnected,
  IconPlus,
  IconTrash,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"
import { MenuItem } from "@/components/ui/menu"
import {
  WorkspaceSwitcher,
  type WorkspaceSwitcherItem,
  type WorkspaceSwitcherProps,
} from "./workspace-switcher"

const workspaces: WorkspaceSwitcherItem[] = [
  {
    id: "northwind",
    label: "Northwind",
    description: "Pro plan",
    meta: "Owner",
  },
  {
    id: "acme",
    label: "Acme Studio",
    description: "Team plan",
    meta: "Member",
  },
  { id: "globex", label: "Globex", description: "Free plan", meta: "Guest" },
]

const environments: WorkspaceSwitcherItem[] = [
  {
    id: "production",
    label: "Production",
    description: "api.example.com",
    meta: "us-east",
    status: "online",
  },
  {
    id: "staging",
    label: "Staging",
    description: "staging.example.com",
    meta: "eu-west",
    status: "checking",
  },
  {
    id: "preview",
    label: "Preview",
    description: "preview.example.com",
    meta: "us-west",
    status: "offline",
  },
  {
    id: "local",
    label: "Local",
    description: "localhost:8787",
    meta: "local",
    status: "unknown",
  },
]

const many: WorkspaceSwitcherItem[] = Array.from(
  { length: 40 },
  (_, index) => ({
    id: `workspace-${index + 1}`,
    label: `Workspace ${index + 1}`,
  }),
)

const createAction = (
  <MenuItem>
    <IconPlus aria-hidden="true" />
    Create workspace
  </MenuItem>
)

const page = () => within(document.body)

/* Controlled like an app: the trigger follows the pick. */
function Switcher(args: WorkspaceSwitcherProps) {
  const [value, setValue] = React.useState(args.value)
  return (
    <WorkspaceSwitcher
      {...args}
      value={value}
      onValueChange={(id) => {
        setValue(id)
        args.onValueChange?.(id)
      }}
    />
  )
}

const meta = {
  title: "App/Navigation/Workspace switcher",
  component: WorkspaceSwitcher,
  tags: ["autodocs"],
  args: {
    items: workspaces,
    value: "northwind",
    onValueChange: fn(),
    actions: createAction,
  },
  render: Switcher,
  decorators: [
    (Story) => (
      <div className="w-64">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof WorkspaceSwitcher>

export default meta
type Story = StoryObj<typeof meta>

/* The raised control: the current workspace, its plan and the menu with a check on it. */
export const Default: Story = {
  name: "Default",
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: /^Switch workspace: Northwind/,
    })
    await expect(trigger).toHaveAttribute("aria-haspopup", "menu")
    await userEvent.click(trigger)
    const menu = await page().findByRole("menu")
    const choices = within(menu).getAllByRole("menuitemradio")
    await expect(choices).toHaveLength(3)
    await expect(choices[0]).toHaveAttribute("aria-checked", "true")
    await expect(choices[0]).toHaveAccessibleName("Northwind Owner")
    await waitFor(() =>
      expect(within(menu).getByText("Workspaces")).toBeVisible(),
    )
    await expect(menu.offsetWidth).toBeGreaterThanOrEqual(224)
    await userEvent.click(choices[1])
    await expect(args.onValueChange).toHaveBeenCalledWith("acme")
    await waitFor(() => expect(page().queryByRole("menu")).toBeNull())
    await expect(trigger).toHaveAccessibleName(/^Switch workspace: Acme Studio/)
    await expect(canvas.getByText("Team plan")).toBeVisible()
  },
}

/* Arrows move through the list, Enter picks and the focus goes back to the trigger. */
export const Keyboard: Story = {
  name: "Keyboard",
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", { name: /^Switch workspace/ })
    trigger.focus()
    await userEvent.keyboard("{Enter}")
    const menu = await page().findByRole("menu")
    await waitFor(() =>
      expect(
        within(menu).getByRole("menuitemradio", { name: /^Northwind/ }),
      ).toHaveFocus(),
    )
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}")
    await expect(args.onValueChange).toHaveBeenCalledWith("globex")
    await waitFor(() => expect(trigger).toHaveFocus())
    trigger.blur()
  },
}

/* A plain row for a sidebar header, in the 44px row of the page headers. */
export const Ghost: Story = {
  name: "Ghost, in a sidebar header",
  args: {
    variant: "ghost",
    items: workspaces.map(({ id, label, meta }) => ({ id, label, meta })),
  },
  decorators: [
    (Story) => (
      <div className="flex h-11 w-65 items-center border-b bg-sidebar px-2.5">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Switch workspace: Northwind",
    })
    await expect(trigger).toHaveAttribute("data-variant", "ghost")
    await expect(trigger.offsetHeight).toBe(26)
    await expect(getComputedStyle(trigger).cursor).toBe("pointer")
  },
}

/* With a second line, the row still leaves room above and below it in the header. */
export const GhostWithDescription: Story = {
  name: "Ghost, with a second line",
  args: { variant: "ghost" },
  decorators: Ghost.decorators,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Switch workspace: Northwind Pro plan",
    })
    await expect(trigger.offsetHeight).toBe(36)
    await expect(canvas.getByText("Pro plan")).toBeVisible()
  },
}

/* Status dots in place of the initials; screen readers hear the status after the name. */
export const Environments: Story = {
  name: "Environments with status",
  args: {
    items: environments,
    value: "production",
    label: "Switch environment",
    groupLabel: "Environments",
    statusLabels: { online: "Responding", offline: "Not responding" },
    actions: (
      <>
        <MenuItem>
          <IconPlugConnected aria-hidden="true" />
          Connect environment…
        </MenuItem>
        <MenuItem>
          <IconPencil aria-hidden="true" />
          Edit Production
        </MenuItem>
        <MenuItem variant="destructive">
          <IconTrash aria-hidden="true" />
          Remove Production
        </MenuItem>
      </>
    ),
  },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: /^Switch environment: Production\s?, Responding api\.example\.com$/,
    })
    await userEvent.click(trigger)
    const menu = await page().findByRole("menu")
    for (const name of [
      /^Production\s?, Responding us-east$/,
      /^Staging\s?, Checking eu-west$/,
      /^Preview\s?, Not responding us-west$/,
      /^Local\s?, Unknown local$/,
    ])
      await waitFor(() =>
        expect(within(menu).getByRole("menuitemradio", { name })).toBeVisible(),
      )
    const dots = menu.querySelectorAll("[data-slot=status-dot]")
    await expect([...dots].map((dot) => dot.getAttribute("data-tone"))).toEqual(
      ["success", "warning", "danger", "neutral"],
    )
    await expect(within(menu).getAllByRole("menuitem")).toHaveLength(3)
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(trigger).toHaveFocus())
    trigger.blur()
  },
}

export const CustomAvatars: Story = {
  name: "Custom avatars",
  args: {
    items: [
      {
        id: "northwind",
        label: "Northwind",
        avatar: (
          <PersonAvatar
            name="Northwind"
            initials={1}
            shape="square"
            tone="brand"
            hue="tide"
          />
        ),
      },
      {
        id: "acme",
        label: "Acme Studio",
        avatar: (
          <PersonAvatar
            name="Acme Studio"
            shape="square"
            tone="brand"
            hue="mars"
          />
        ),
      },
    ],
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /^Switch/ }))
    const menu = await page().findByRole("menu")
    const avatars = menu.querySelectorAll("[data-slot=person-avatar]")
    await expect([...avatars].map((avatar) => avatar.textContent)).toEqual([
      "N",
      "AS",
    ])
  },
}

/* No item picked: the placeholder, and no check in the menu. */
export const NothingPicked: Story = {
  name: "Nothing picked",
  args: { value: null },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Switch workspace: No workspace",
    })
    await userEvent.click(trigger)
    const menu = await page().findByRole("menu")
    for (const choice of within(menu).getAllByRole("menuitemradio"))
      await expect(choice).toHaveAttribute("aria-checked", "false")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(trigger).toHaveFocus())
    trigger.blur()
  },
}

/* With no items, the menu holds only the actions, without a separator. */
export const Empty: Story = {
  name: "Empty",
  args: { items: [], value: null },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Switch workspace: No workspace" }),
    )
    const menu = await page().findByRole("menu")
    await expect(within(menu).queryAllByRole("menuitemradio")).toHaveLength(0)
    await expect(within(menu).queryByRole("separator")).toBeNull()
    await waitFor(() =>
      expect(
        within(menu).getByRole("menuitem", { name: "Create workspace" }),
      ).toBeVisible(),
    )
  },
}

/* Long names end in an ellipsis in the trigger and in the menu; the trigger never grows. */
export const LongNames: Story = {
  name: "Long names, narrow",
  args: {
    items: [
      {
        id: "northwind",
        label: "Northwind Trading Company International",
        description: "Enterprise plan with priority support and audit logs",
        meta: "Owner",
      },
      { id: "acme", label: "Acme Studio of Design and Motion", meta: "Member" },
    ],
  },
  decorators: [
    (Story) => (
      <div className="w-44">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: /^Switch workspace/ })
    await expect(trigger.offsetWidth).toBe(176)
    const name = canvas.getByText("Northwind Trading Company International")
    await expect(name.scrollWidth).toBeGreaterThan(name.clientWidth)
    await userEvent.click(trigger)
    const menu = await page().findByRole("menu")
    await expect(menu.offsetWidth).toBeGreaterThanOrEqual(224)
    await expect(menu.scrollWidth).toBeLessThanOrEqual(menu.clientWidth)
    await waitFor(() => expect(within(menu).getByText("Owner")).toBeVisible())
  },
}

/* Forty workspaces: the menu scrolls inside the room left on the screen. */
export const ManyItems: Story = {
  name: "Many items",
  args: { items: many, value: "workspace-1" },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /^Switch/ }))
    const menu = await page().findByRole("menu")
    await expect(within(menu).getAllByRole("menuitemradio")).toHaveLength(40)
    await waitFor(() =>
      expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight),
    )
    await expect(menu.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      window.innerHeight,
    )
  },
}
