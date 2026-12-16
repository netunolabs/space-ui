import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconCalendarTime,
  IconClipboardList,
  IconFileTypePdf,
  IconListCheck,
  IconSpeakerphone,
} from "@tabler/icons-react"
import {
  type TextEditorAdapter,
  textFieldAdapter,
} from "@ui-sdk/react/trigger-menu"
import * as React from "react"
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import { formatDay, formatNumber } from "./chat-format"
import { Composer, type ComposerProps } from "./composer"
import { ComposerMenu } from "./composer-menu"
import {
  type MentionGroup,
  type MentionItem,
  MentionMenu,
  MentionMenuInput,
  type MentionMenuProps,
} from "./mention-menu"

const results: MentionGroup[] = [
  {
    id: "agents",
    label: "Agents",
    items: [
      {
        value: "topic-research",
        label: "Topic research",
        context: "working",
        kind: "Agent",
        avatar: "agent",
        hue: "saturn",
      },
      {
        value: "community-manager",
        label: "Community manager",
        context: "waiting for you",
        kind: "Agent",
        avatar: "agent",
        hue: "uranus",
      },
    ],
  },
  {
    id: "campaigns",
    label: "Campaigns",
    items: [
      {
        value: "holiday-2026",
        label: "Holiday 2026",
        context: "active · $1,200/day",
        kind: "Campaign",
        icon: IconSpeakerphone,
        status: "success",
      },
      {
        value: "holiday-kit-remarketing",
        label: "Holiday Kit: remarketing",
        context: "paused · $300/day",
        kind: "Campaign",
        icon: IconSpeakerphone,
        status: "warning",
      },
    ],
  },
  {
    id: "posts",
    label: "Posts",
    items: [
      {
        value: "holiday-kit-carousel",
        label: "Holiday Kit carousel",
        context: formatDay("2026-12-03"),
        kind: "Post",
        image: sampleImages[1].src,
      },
      {
        value: "holiday-kit-reels",
        label: "Reels: opening the Holiday Kit",
        context: formatDay("2026-12-05"),
        kind: "Post",
        image: sampleImages[4].src,
      },
    ],
  },
  {
    id: "files",
    label: "Brand files",
    items: [
      {
        value: "holiday-moodboard",
        label: "holiday-moodboard.pdf",
        context: `${formatNumber(2.4)} MB`,
        kind: "File",
        icon: IconFileTypePdf,
      },
    ],
  },
  {
    id: "people",
    label: "People",
    items: [
      {
        value: "nicholas-souza",
        label: "Nicholas Souza",
        context: "social media",
        kind: "Person",
        avatar: "person",
      },
    ],
  },
]

const commands: MentionItem[] = [
  {
    value: "briefing",
    label: "briefing",
    context: "Starts a campaign briefing",
    icon: IconClipboardList,
  },
  {
    value: "plan",
    label: "plan",
    context: "Asks for a plan before acting",
    icon: IconListCheck,
  },
  {
    value: "weekly-summary",
    label: "weekly summary",
    context: "The numbers for the last 7 days",
    icon: IconCalendarTime,
  },
]

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()

/* The search belongs to whoever uses the menu: here, a local filter in place of the API. */
function search(groups: MentionGroup[], query: string) {
  if (!query) return []
  return groups.map((group) => ({
    ...group,
    items: group.items.filter((item) =>
      plain(item.label).includes(plain(query)),
    ),
  }))
}

function Playground({ groups = [], onQueryChange, ...args }: MentionMenuProps) {
  const [box, setBox] = React.useState<HTMLDivElement | null>(null)
  const [query, setQuery] = React.useState("")
  return (
    <div className="w-[min(100%,46rem)] px-4 pt-80 pb-4">
      <MentionMenu
        {...args}
        groups={search(groups, query)}
        anchor={box}
        onQueryChange={(next, details) => {
          setQuery(next)
          onQueryChange?.(next, details)
        }}
      >
        <div
          ref={setBox}
          className="rounded-xl bg-background shadow-composer ring-1 ring-border"
        >
          <MentionMenuInput
            aria-label="Message to Paid media"
            placeholder="Ask Paid media for something. Use @ to mention campaigns and posts"
            className="block min-h-24 w-full resize-none bg-transparent px-4 pt-3 text-sm outline-none placeholder:text-faint-foreground"
          />
        </div>
      </MentionMenu>
    </div>
  )
}

const meta = {
  title: "AI Chat/Composer/Mention menu",
  component: MentionMenu,
  tags: ["autodocs"],
  args: {
    groups: results,
    commands,
    onQueryChange: fn(),
    onSelect: fn(),
    onRetry: fn(),
    children: null,
  },
  render: (args) => <Playground {...args} />,
  parameters: { a11y: { test: "error" } },
} satisfies Meta<typeof MentionMenu>

export default meta
type Story = StoryObj<typeof meta>

async function typeInto(canvasElement: HTMLElement, text: string) {
  const field = within(canvasElement).getByRole("textbox", {
    name: "Message to Paid media",
  })
  await userEvent.type(field, text)
  /* To the field, userEvent is not real typing: Control+Space opens the menu at the typed trigger. */
  await userEvent.keyboard("{Control>} {/Control}")
  await waitFor(() =>
    expect(
      canvasElement.ownerDocument.querySelector(
        "[data-slot=trigger-menu-content]",
      ),
    ).toBeVisible(),
  )
  return { field }
}

const menu = (canvasElement: HTMLElement) =>
  canvasElement.ownerDocument.querySelector(
    "[data-slot=trigger-menu-content]",
  ) as HTMLElement

export const Hint: Story = {
  name: "Hint (type to search)",
  play: async ({ canvasElement, args }) => {
    await typeInto(canvasElement, "@")
    await expect(menu(canvasElement)).toHaveTextContent(
      "Type to search campaigns, posts, files, agents and people",
    )
    await expect(within(menu(canvasElement)).queryAllByRole("option")).toEqual(
      [],
    )
    await expect(args.onSelect).not.toHaveBeenCalled()
  },
}

export const Searching: Story = {
  name: "Searching",
  args: { groups: [], status: "loading" },
  play: async ({ canvasElement, args }) => {
    await typeInto(canvasElement, "@hol")
    await expect(menu(canvasElement)).toHaveTextContent("Searching…")
    await expect(
      menu(canvasElement).querySelector("[data-slot=spinner]"),
    ).not.toBeNull()
    await expect(args.onQueryChange).toHaveBeenLastCalledWith("hol", {
      trigger: "@",
    })
  },
}

export const GroupedResults: Story = {
  name: "Grouped results",
  play: async ({ canvasElement }) => {
    const { field } = await typeInto(
      canvasElement,
      "Compare the performance of @hol",
    )
    const list = within(menu(canvasElement))
    await expect(list.getAllByRole("group").map((g) => g.textContent)).toEqual(
      expect.arrayContaining([expect.stringContaining("Campaigns")]),
    )
    await expect(list.getAllByRole("option")).toHaveLength(6)
    await expect(
      list.getByRole("option", { name: /Holiday 2026/ }),
    ).toHaveAttribute("title", "Campaign: Holiday 2026")
    await expect(
      list.getByRole("option", { name: "Nicholas Souza social media" }),
    ).toBeVisible()
    await expect(field).toHaveAttribute(
      "aria-controls",
      list.getByRole("listbox").id,
    )
    await expect(field).toHaveFocus()
  },
}

export const KeyboardHighlight: Story = {
  name: "Item chosen with the keyboard",
  play: async ({ canvasElement, step }) => {
    const { field } = await typeInto(canvasElement, "@hol")
    const list = within(menu(canvasElement))
    const options = list.getAllByRole("option")
    const [first, second] = options
    const last = options[options.length - 1]
    await step(
      "the arrow keys move the highlight and wrap around",
      async () => {
        await expect(first).toHaveAttribute("data-highlighted")
        await userEvent.keyboard("{ArrowUp}")
        await expect(last).toHaveAttribute("data-highlighted")
        await expect(field).toHaveAttribute("aria-activedescendant", last.id)
        await userEvent.keyboard("{ArrowDown}")
        await expect(field).toHaveAttribute("aria-activedescendant", first.id)
        await userEvent.keyboard("{ArrowDown}")
        await expect(second).toHaveAttribute("data-highlighted")
        await expect(field).toHaveAttribute("aria-activedescendant", second.id)
      },
    )
    await step("Esc closes and keeps the text and focus", async () => {
      await userEvent.keyboard("{Escape}")
      await waitFor(() => expect(menu(canvasElement)).toBeNull())
      await expect(field).toHaveValue("@hol")
      await expect(field).toHaveFocus()
    })
    await step("Control+Space opens again for the screenshot", async () => {
      await userEvent.keyboard("{Control>} {/Control}")
      await waitFor(() => expect(menu(canvasElement)).toBeVisible())
      await userEvent.keyboard("{ArrowDown}")
      await expect(
        within(menu(canvasElement)).getAllByRole("option")[1],
      ).toHaveAttribute("data-highlighted")
    })
  },
}

const announcer = (canvasElement: HTMLElement) =>
  canvasElement.querySelector("[data-slot=announcer]")

export const ChooseInserts: Story = {
  name: "Enter, Tab and click insert the mention",
  play: async ({ canvasElement, args, step }) => {
    const { field } = await typeInto(
      canvasElement,
      "Compare the performance of @hol",
    )
    await step("Enter inserts and announces", async () => {
      await userEvent.keyboard("{Enter}")
      await expect(args.onSelect).toHaveBeenCalledWith(
        expect.objectContaining({ value: "holiday-2026" }),
        expect.objectContaining({ trigger: "@" }),
      )
      await expect(field).toHaveValue(
        "Compare the performance of @Holiday 2026 ",
      )
      await waitFor(() => expect(menu(canvasElement)).toBeNull())
      await expect(announcer(canvasElement)).toHaveTextContent(
        "Inserted: Holiday 2026",
      )
    })
    await step("Tab completes", async () => {
      await userEvent.clear(field)
      await typeInto(canvasElement, "@caro")
      await userEvent.keyboard("{Tab}")
      await expect(field).toHaveValue("@Holiday Kit carousel ")
      await expect(field).toHaveFocus()
    })
    await step(
      "a click inserts without taking focus from the field",
      async () => {
        await userEvent.clear(field)
        await typeInto(canvasElement, "@reels")
        await userEvent.click(
          within(menu(canvasElement)).getByRole("option", { name: /Reels/ }),
        )
        await expect(field).toHaveValue("@Reels: opening the Holiday Kit ")
        await expect(field).toHaveFocus()
        await expect(args.onSelect).toHaveBeenCalledTimes(3)
      },
    )
  },
}

export const NothingFound: Story = {
  name: "Nothing found",
  play: async ({ canvasElement }) => {
    await typeInto(canvasElement, "@black")
    await expect(menu(canvasElement)).toHaveTextContent(
      "Nothing found for “black”",
    )
    await expect(within(menu(canvasElement)).queryAllByRole("option")).toEqual(
      [],
    )
  },
}

const spokenStatus = (canvasElement: HTMLElement) =>
  canvasElement.ownerDocument.querySelector(
    "[data-slot=trigger-menu-status]",
  ) as HTMLElement

export const SearchFailed: Story = {
  name: "Search failed",
  args: { status: "error" },
  play: async ({ canvasElement, args, step }) => {
    await step("the / commands don't inherit the search error", async () => {
      const { field } = await typeInto(canvasElement, "/")
      await expect(
        within(menu(canvasElement)).getAllByRole("option"),
      ).toHaveLength(3)
      await waitFor(() =>
        expect(spokenStatus(canvasElement)).toHaveTextContent(
          "3 results. Use the arrow keys and Enter to choose.",
        ),
      )
      await userEvent.keyboard("{Escape}")
      await userEvent.clear(field)
    })
    const { field } = await typeInto(canvasElement, "@hol")
    await expect(menu(canvasElement)).toHaveTextContent(
      "The search failed.Try again",
    )
    await waitFor(() =>
      expect(spokenStatus(canvasElement)).toHaveTextContent(
        "The search failed. Enter tries again.",
      ),
    )
    await expect(spokenStatus(canvasElement)).not.toHaveTextContent("result")
    const retry = within(menu(canvasElement)).getByRole("option", {
      name: "Try again",
    })
    await expect(retry).toHaveAttribute("data-highlighted")
    await userEvent.keyboard("{Enter}")
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await expect(field).toHaveValue("@hol")
    await waitFor(() =>
      expect(
        within(menu(canvasElement)).getByRole("option", {
          name: "Try again",
        }),
      ).toHaveAttribute("data-highlighted"),
    )
    await userEvent.click(
      within(menu(canvasElement)).getByRole("option", {
        name: "Try again",
      }),
    )
    await expect(args.onRetry).toHaveBeenCalledTimes(2)
    await expect(field).toHaveFocus()
    await expect(args.onSelect).not.toHaveBeenCalled()
  },
}

export const Commands: Story = {
  name: "Commands with /",
  play: async ({ canvasElement, args, step }) => {
    const { field } = await typeInto(canvasElement, "/")
    const list = within(menu(canvasElement))
    await expect(list.getAllByRole("option")).toHaveLength(3)
    await expect(list.getAllByRole("option")[0]).toHaveTextContent(
      "/briefing Starts a campaign briefing",
    )
    await step("filters and inserts the command", async () => {
      await userEvent.type(field, "pl")
      await waitFor(() => expect(list.getAllByRole("option")).toHaveLength(1))
      await userEvent.keyboard("{Enter}")
      await expect(args.onSelect).toHaveBeenCalledWith(
        expect.objectContaining({ value: "plan" }),
        expect.objectContaining({ trigger: "/" }),
      )
      await expect(field).toHaveValue("/plan ")
    })
    await step("opens again for the screenshot", async () => {
      await userEvent.clear(field)
      await typeInto(canvasElement, "/")
    })
  },
}

/* userEvent doesn't count as typing for the menu; the end of an IME composition does, and is the way in here. */
function compose(field: HTMLTextAreaElement, value: string) {
  fireEvent.compositionStart(field)
  field.value = value
  fireEvent.compositionEnd(field)
}

const textbox = (canvasElement: HTMLElement) =>
  within(canvasElement).getByRole<HTMLTextAreaElement>("textbox", {
    name: "Message to Paid media",
  })

/* Really typed, the @ opens the menu on its own; the @ in an email doesn't, and a click outside closes it. */
export const OpensAfterAt: Story = {
  name: "Opens after the @ (not in an email)",
  play: async ({ canvasElement, args, step }) => {
    const input = textbox(canvasElement)
    await userEvent.click(input)
    await step("the @ in an email doesn't open it", async () => {
      compose(input, "Send to ana@lumi")
      await userEvent.keyboard("{Control>} {/Control}")
      await expect(menu(canvasElement)).toBeNull()
      await expect(args.onQueryChange).not.toHaveBeenCalled()
    })
    await step("the @ after a space opens it", async () => {
      compose(input, "Send to ana@lumi the report and mention @")
      await waitFor(() => expect(menu(canvasElement)).toBeVisible())
      await expect(menu(canvasElement)).toHaveTextContent(
        "Type to search campaigns, posts, files, agents and people",
      )
    })
    await step("a click outside closes it", async () => {
      await userEvent.click(canvasElement.ownerDocument.body)
      await waitFor(() => expect(menu(canvasElement)).toBeNull())
      await expect(input).toHaveValue(
        "Send to ana@lumi the report and mention @",
      )
    })
  },
}

/* Without `commands`, a leading slash is text: the menu doesn't open with only the @ hint. */
export const NoCommands: Story = {
  name: "Without commands, the slash is text",
  args: { commands: [] },
  play: async ({ canvasElement }) => {
    const input = textbox(canvasElement)
    await userEvent.click(input)
    compose(input, "/")
    await userEvent.keyboard("{Control>} {/Control}")
    await new Promise((resolve) => setTimeout(resolve, 100))
    await expect(menu(canvasElement)).toBeNull()
    compose(input, "/ or @")
    await waitFor(() => expect(menu(canvasElement)).toBeVisible())
  },
}

const sendMessage = fn()

/* In the app, the menu connects to the Composer editor through `editor`; Enter with the menu open inserts and doesn't send. */
function InComposer({
  groups = [],
  start,
  defaultValue,
  ...args
}: MentionMenuProps & Pick<ComposerProps, "start" | "defaultValue">) {
  const [box, setBox] = React.useState<HTMLFormElement | null>(null)
  const [editor, setEditor] = React.useState<TextEditorAdapter>()
  const [query, setQuery] = React.useState("")
  const connect = React.useCallback((node: HTMLTextAreaElement | null) => {
    setEditor(node ? textFieldAdapter(node) : undefined)
  }, [])
  return (
    <div className="w-[min(100%,46rem)] px-4 pt-80 pb-4">
      <MentionMenu
        {...args}
        groups={search(groups, query)}
        editor={editor}
        anchor={box}
        onQueryChange={setQuery}
      >
        <Composer
          ref={setBox}
          editorRef={connect}
          label="Message to Paid media"
          placeholder="Ask Paid media for something. Use @ to mention campaigns and posts"
          shortcut={null}
          start={start}
          defaultValue={defaultValue}
          onSubmit={(text) => sendMessage(text)}
        />
      </MentionMenu>
    </div>
  )
}

export const WithComposer: Story = {
  name: "In the Composer editor",
  render: (args) => <InComposer {...args} />,
  play: async ({ canvasElement, args }) => {
    sendMessage.mockClear()
    const { field: input } = await typeInto(canvasElement, "Compare @hol")
    await expect(input).toHaveAttribute("aria-controls")
    await userEvent.keyboard("{Enter}")
    await expect(input).toHaveValue("Compare @Holiday 2026 ")
    await expect(sendMessage).not.toHaveBeenCalled()
    await expect(args.onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ value: "holiday-2026" }),
      expect.objectContaining({ trigger: "@" }),
    )
    await waitFor(() => expect(menu(canvasElement)).toBeNull())
    await userEvent.keyboard("{Enter}")
    await expect(sendMessage).toHaveBeenCalledWith("Compare @Holiday 2026")
    await typeInto(canvasElement, "@reels")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(menu(canvasElement)).toBeNull())
    await expect(input).toHaveFocus()
    await userEvent.keyboard("{Control>} {/Control}")
    await waitFor(() => expect(menu(canvasElement)).toBeVisible())
  },
}

/* "Mention" in the + menu adds the @ as if typed: the menu opens on the hint, and choosing doesn't repeat the space already there. */
export const CiteFromPlus: Story = {
  name: "Mention from the + menu",
  render: (args) => (
    <InComposer
      {...args}
      defaultValue="Compare with last week"
      start={<ComposerMenu actions={["mention"]} />}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole<HTMLTextAreaElement>("textbox", {
      name: "Message to Paid media",
    })
    await userEvent.click(input)
    input.setSelectionRange(8, 8)
    await userEvent.click(
      canvas.getByRole("button", { name: "Add to the request" }),
    )
    await userEvent.click(
      await within(canvasElement.ownerDocument.body).findByRole("menuitem", {
        name: "Mention a campaign or post",
      }),
    )
    await waitFor(() => expect(menu(canvasElement)).toBeVisible())
    await expect(menu(canvasElement)).toHaveTextContent(
      "Type to search campaigns, posts, files, agents and people",
    )
    await expect(input).toHaveFocus()
    await expect(input).toHaveValue("Compare @ with last week")
    await expect(input.selectionStart).toBe(9)
    await userEvent.keyboard("hol{Control>} {/Control}")
    await within(menu(canvasElement)).findByRole("option", {
      name: /Holiday 2026/,
    })
    await userEvent.keyboard("{Enter}")
    await expect(input).toHaveValue("Compare @Holiday 2026 with last week")
  },
}
