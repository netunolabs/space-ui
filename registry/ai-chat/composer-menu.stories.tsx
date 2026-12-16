import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  expect,
  fn,
  screen,
  spyOn,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { Composer } from "./composer"
import { ComposerMenu } from "./composer-menu"
import { type ModelOption, ModelPicker } from "./model-picker"

const LABEL = "Message to Paid media"
const PLACEHOLDER =
  "Ask Paid media for something. Use @ to mention campaigns and posts"

const models: ModelOption[] = [{ value: "opus-5.5", name: "Opus 5.5" }]

const meta = {
  title: "AI Chat/Composer/Menu +",
  component: ComposerMenu,
  tags: ["autodocs"],
  args: { onSelect: fn() },
  decorators: [
    (Story) => (
      <div className="w-[min(560px,calc(100vw-2rem))] pt-72 pb-6">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <Composer
      label={LABEL}
      placeholder={PLACEHOLDER}
      shortcut={null}
      start={
        <>
          <ComposerMenu {...args} />
          <ModelPicker models={models} />
        </>
      }
    />
  ),
} satisfies Meta<typeof ComposerMenu>

export default meta
type Story = StoryObj<typeof meta>

const plus = () => screen.getByRole("button", { name: "Add to the request" })
const field = () =>
  screen.getByRole("textbox", { name: LABEL }) as HTMLTextAreaElement

/* Enter opens it from the keyboard; Esc closes and returns focus to the "+" (only a choice goes to the editor). */
export const Idle: Story = {
  name: "Stopped",
  play: async () => {
    await expect(plus()).toHaveAttribute("data-slot", "composer-menu")
    await expect(plus()).toHaveAttribute("aria-haspopup", "menu")
    await expect(plus()).toHaveAttribute("aria-expanded", "false")
    plus().focus()
    await userEvent.keyboard("{Enter}")
    await screen.findByRole("menu")
    await waitFor(() =>
      expect(
        screen.getByRole("menuitem", { name: "Attach file" }),
      ).toHaveFocus(),
    )
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await waitFor(() => expect(plus()).toHaveFocus())
    plus().blur()
  },
}

/* Mention puts @ at the cursor; briefing and plan start the request with the command. */
export const Open: Story = {
  name: "Open",
  play: async ({ args }) => {
    await userEvent.click(field())
    await userEvent.keyboard("See ")
    await userEvent.click(plus())
    const menu = await screen.findByRole("menu")
    await expect(within(menu).getAllByRole("menuitem")).toHaveLength(6)
    await expect(within(menu).getByRole("separator")).toBeInTheDocument()
    await userEvent.click(
      within(menu).getByRole("menuitem", {
        name: "Mention a campaign or post",
      }),
    )
    await expect(args.onSelect).toHaveBeenLastCalledWith("mention")
    await waitFor(() => expect(field()).toHaveFocus())
    await expect(field()).toHaveValue("See @")
    await userEvent.click(plus())
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Start a briefing" }),
    )
    await expect(field()).toHaveValue("/briefing See @")
    await userEvent.clear(field())
    await userEvent.click(plus())
    await screen.findByRole("menu")
  },
}

/* An @ in the middle of the draft gets a space after it, with the cursor right by it; ⌘Z undoes it like typing. */
export const MentionMidDraft: Story = {
  name: "Mention in the middle of the draft",
  render: (args) => (
    <Composer
      label={LABEL}
      shortcut={null}
      defaultValue="/briefing New Year campaign"
      start={<ComposerMenu {...args} />}
    />
  ),
  play: async () => {
    const choose = async (name: string) => {
      await userEvent.click(plus())
      await userEvent.click(await screen.findByRole("menuitem", { name }))
      await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    }
    await choose("Ask for a plan first")
    await expect(field()).toHaveValue("/plan New Year campaign")
    await expect(field().selectionStart).toBe(6)
    await choose("Mention a campaign or post")
    await expect(field()).toHaveValue("/plan @ New Year campaign")
    await expect(field().selectionStart).toBe(7)
    field().setSelectionRange(9, 9)
    await choose("Mention a campaign or post")
    await expect(field()).toHaveValue("/plan @ N @ ew Year campaign")
    await waitFor(() => expect(field()).toHaveFocus())
    await expect(document.execCommand("undo")).toBe(true)
    await expect(field()).toHaveValue("/plan @ N ew Year campaign")
    await expect(document.execCommand("undo")).toBe(true)
    await expect(field()).toHaveValue("/plan @ New Year campaign")
    field().blur()
  },
}

/* The disabled item stays reachable with the arrow keys, with the reason in the tooltip; choosing it does nothing. */
export const DisabledItem: Story = {
  name: "Disabled item",
  args: { disabledReasons: { media: "Limit of 10 attachments per message" } },
  play: async ({ args }) => {
    await userEvent.click(plus())
    const media = await screen.findByRole("menuitem", {
      name: /Photo or video/,
    })
    await expect(media).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(media)
    await expect(args.onSelect).not.toHaveBeenCalled()
    await expect(screen.getByRole("menu")).toBeInTheDocument()
    await userEvent.hover(media)
    const tip = await screen.findByRole("tooltip", {
      name: "Limit of 10 attachments per message",
    })
    await waitFor(() => expect(tip).toBeVisible())
  },
}

/* The item opens the system picker on the same click; without `onFiles` on the menu, the files go to the Composer's. */
export const PickFiles: Story = {
  name: "Attach through the picker",
  args: { onFiles: fn() },
  render: ({ onFiles, ...args }) => (
    <Composer
      label={LABEL}
      placeholder={PLACEHOLDER}
      shortcut={null}
      onFiles={onFiles}
      start={
        <>
          <ComposerMenu {...args} />
          <ModelPicker models={models} />
        </>
      }
    />
  ),
  play: async ({ args, canvasElement }) => {
    const inputs =
      canvasElement.querySelectorAll<HTMLInputElement>('input[type="file"]')
    const input = inputs[1] as HTMLInputElement
    await expect(input).toHaveAttribute("accept", "image/*,video/*")
    const opened = spyOn(input, "click").mockImplementation(() => {})
    await userEvent.click(plus())
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Photo or video" }),
    )
    await expect(opened).toHaveBeenCalledOnce()
    await expect(args.onSelect).toHaveBeenLastCalledWith("media")
    opened.mockRestore()
    const photo = new File(["x"], "window.jpg", { type: "image/jpeg" })
    await userEvent.upload(input, photo)
    await expect(args.onFiles).toHaveBeenCalledWith([photo])
    await expect(input.value).toBe("")
  },
}

/* On phones the menu becomes a sheet with a title and 44px targets. */
export const MobileSheet: Story = {
  name: "Sheet on a phone",
  args: { presentation: "sheet", touch: true },
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ args }) => {
    await expect(plus().getBoundingClientRect().width).toBe(40)
    await userEvent.click(plus())
    const menu = await screen.findByRole("menu")
    await expect(menu).toHaveAttribute("data-presentation", "sheet")
    const item = within(menu).getByRole("menuitem", {
      name: "Ask for a plan first",
    })
    await expect(item.offsetHeight).toBe(44)
    await waitFor(() =>
      expect(menu.getAnimations({ subtree: true })).toHaveLength(0),
    )
    await userEvent.click(item)
    await expect(args.onSelect).toHaveBeenLastCalledWith("plan")
    await expect(field()).toHaveValue("/plan ")
    await userEvent.click(plus())
    const sheet = await screen.findByRole("menu")
    await waitFor(() =>
      expect(sheet.getAnimations({ subtree: true })).toHaveLength(0),
    )
  },
}
