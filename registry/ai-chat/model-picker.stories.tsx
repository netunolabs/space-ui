import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import {
  type ModelOption,
  ModelPicker,
  type ModelPickerProps,
  type ModelPickerStatus,
} from "./model-picker"

const models: ModelOption[] = [
  {
    value: "opus-5.5",
    name: "Opus 5.5",
    description: "Best for strategy and long texts",
  },
  {
    value: "sonnet-4.6",
    name: "Sonnet 4.6",
    description: "Balance between quality and speed",
  },
  { value: "haiku-4.5", name: "Haiku 4.5", description: "Quick replies" },
]

const moreModels: ModelOption[] = [
  {
    value: "opus-4.6",
    name: "Opus 4.6",
    description: "The previous Opus version",
  },
  {
    value: "sonnet-4.5",
    name: "Sonnet 4.5",
    description: "To compare with old replies",
  },
]

const manyModels: ModelOption[] = [
  ...models,
  { value: "opus-5", name: "Opus 5", description: "For long texts" },
  { value: "sonnet-5", name: "Sonnet 5", description: "Fast and precise" },
  { value: "haiku-5", name: "Haiku 5", description: "For short drafts" },
  { value: "opus-5-mini", name: "Opus 5 Mini", description: "Light and cheap" },
]

const olderModels: ModelOption[] = [
  ...moreModels,
  { value: "haiku-4", name: "Haiku 4", description: "The first light version" },
  { value: "opus-4", name: "Opus 4", description: "To compare with 2025" },
]

const meta = {
  title: "AI Chat/Composer/Model picker",
  component: ModelPicker,
  tags: ["autodocs"],
  args: {
    models,
    moreModels,
    defaultValue: "opus-5.5",
    onValueChange: fn(),
    onEffortChange: fn(),
    onRetry: fn(),
  },
  decorators: [
    (Story) => (
      <div className="flex h-[420px] w-[min(560px,calc(100vw-2rem))] items-end rounded-xl bg-background px-2.5 pb-2 shadow-composer">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ModelPicker>

export default meta
type Story = StoryObj<typeof meta>

const trigger = (name: RegExp = /^Model and reasoning/) =>
  screen.getByRole("button", { name })

/* The trigger says the model and the effort; ← and → change the effort without opening and the reader hears it. */
export const Normal: Story = {
  name: "Normal ('Opus 5.5 · Medium')",
  play: async ({ args }) => {
    const button = trigger()
    await expect(button).toHaveAttribute("data-slot", "model-picker")
    await expect(button).toHaveTextContent("Opus 5.5· Medium")
    await expect(button).toHaveAttribute(
      "title",
      "Model Opus 5.5 · medium reasoning",
    )
    button.focus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(args.onEffortChange).toHaveBeenLastCalledWith("deep")
    await expect(await screen.findByText("Deep reasoning")).toBeInTheDocument()
    await userEvent.keyboard("{ArrowLeft}")
    await expect(args.onEffortChange).toHaveBeenLastCalledWith("medium")
    await expect(trigger()).toHaveAccessibleName(
      "Model and reasoning: Opus 5.5, medium",
    )
  },
}

/* In a composer up to 480px wide the effort leaves the trigger; the name still says it. */
export const Narrow: Story = {
  name: "Narrow (without the effort)",
  decorators: [
    (Story) => (
      <div className="@container/composer w-[440px]">
        <Story />
      </div>
    ),
  ],
  play: async () => {
    await expect(screen.getByText("· Medium")).not.toBeVisible()
    await expect(trigger()).toHaveAccessibleName(
      "Model and reasoning: Opus 5.5, medium",
    )
  },
}

/* Enter opens with focus on the chosen model; the arrows move through the list, Esc closes and returns focus. */
export const Open: Story = {
  name: "Open",
  play: async () => {
    trigger().focus()
    await userEvent.keyboard("{Enter}")
    const dialog = await screen.findByRole("dialog", {
      name: "Model and reasoning",
    })
    const list = within(dialog).getByRole("listbox", { name: "Model" })
    const options = within(list).getAllByRole("option")
    await expect(options).toHaveLength(3)
    await expect(options[0]).toHaveAttribute("aria-selected", "true")
    await waitFor(() => expect(options[0]).toHaveFocus())
    await userEvent.keyboard("{ArrowDown}")
    await waitFor(() => expect(options[1]).toHaveFocus())
    await expect(
      within(dialog).getByRole("radio", { name: "Medium" }),
    ).toBeChecked()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(trigger()).toHaveFocus())
    await userEvent.click(trigger())
    await screen.findByRole("dialog", { name: "Model and reasoning" })
  },
}

/* ↓↓ and Enter pick Haiku and close; the reader hears the switch. Changing the effort does not close. */
export const Choose: Story = {
  name: "Pick a model and effort",
  play: async ({ args }) => {
    trigger().focus()
    await userEvent.keyboard("{Enter}")
    const dialog = await screen.findByRole("dialog")
    await waitFor(() =>
      expect(
        within(dialog).getByRole("option", { name: /Opus/ }),
      ).toHaveFocus(),
    )
    await userEvent.keyboard("{ArrowDown}{ArrowDown}")
    await waitFor(() =>
      expect(
        within(dialog).getByRole("option", { name: /Haiku/ }),
      ).toHaveFocus(),
    )
    await userEvent.keyboard("{Enter}")
    await expect(args.onValueChange).toHaveBeenLastCalledWith("haiku-4.5")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await expect(
      await screen.findByText("Model: Haiku 4.5"),
    ).toBeInTheDocument()
    await userEvent.click(trigger())
    const again = await screen.findByRole("dialog")
    await userEvent.click(within(again).getByRole("radio", { name: "Fast" }))
    await expect(args.onEffortChange).toHaveBeenLastCalledWith("fast")
    await waitFor(() => expect(again).toBeVisible())
    await expect(trigger()).toHaveAccessibleName(
      "Model and reasoning: Haiku 4.5, fast",
    )
  },
}

/* "More models" opens to the side, with the older versions. */
export const More: Story = {
  name: "More models",
  play: async ({ args }) => {
    await userEvent.click(trigger())
    await userEvent.click(
      await screen.findByRole("button", { name: "More models" }),
    )
    const sub = await screen.findByRole("listbox", { name: "More models" })
    await userEvent.click(within(sub).getByRole("option", { name: /Opus 4.6/ }))
    await expect(args.onValueChange).toHaveBeenLastCalledWith("opus-4.6")
    await waitFor(() => expect(trigger()).toHaveTextContent("Opus 4.6"))
  },
}

/* Until the list arrives, the trigger shows the name the app already knows, never the model id. */
export const Loading: Story = {
  name: "Loading models",
  args: {
    status: "loading",
    models: [],
    moreModels: [],
    valueLabel: "Opus 5.5",
    defaultOpen: true,
  },
  play: async () => {
    await expect(trigger()).toHaveTextContent("Opus 5.5· Medium")
    const skeleton = await screen.findByRole("status", {
      name: "Loading models",
    })
    await waitFor(() => expect(skeleton).toBeVisible())
    await expect(screen.getByRole("radio", { name: "Medium" })).toBeChecked()
  },
}

/* The trigger warns in red; inside, try again and the details. */
export const Failed: Story = {
  name: "Failed to load",
  args: {
    status: "error",
    models: [],
    moreModels: [],
    errorDetails:
      "The model service didn't answer in 10 s. Your request continues with Opus 5.5.",
  },
  play: async ({ args }) => {
    const button = trigger(/models unavailable/)
    await expect(button).toHaveTextContent("Models unavailable")
    await userEvent.click(button)
    const dialog = await screen.findByRole("dialog")
    await userEvent.click(within(dialog).getByText("Details"))
    await waitFor(() =>
      expect(within(dialog).getByText(/didn't answer in 10 s/)).toBeVisible(),
    )
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Try again" }),
    )
    await expect(args.onRetry).toHaveBeenCalledOnce()
  },
}

type RetryFlowProps = ModelPickerProps & { outcome: ModelPickerStatus }

/* The list fails; Try again loads for 300 ms and ends in `outcome`. */
function RetryFlow({ outcome, ...args }: RetryFlowProps) {
  const [status, setStatus] = React.useState<ModelPickerStatus>("error")
  React.useEffect(() => {
    if (status !== "loading") return
    const timer = window.setTimeout(() => setStatus(outcome), 300)
    return () => window.clearTimeout(timer)
  }, [status, outcome])
  return (
    <ModelPicker
      {...args}
      models={status === "ready" ? models : []}
      moreModels={[]}
      status={status}
      valueLabel="Sonnet 4.6"
      onRetry={() => setStatus("loading")}
    />
  )
}

async function retryFromKeyboard() {
  trigger(/models unavailable/).focus()
  await userEvent.keyboard("{Enter}")
  const dialog = await screen.findByRole("dialog")
  const retry = within(dialog).getByRole("button", { name: "Try again" })
  await waitFor(() => expect(retry).toHaveFocus())
  await userEvent.keyboard("{Enter}")
  await within(dialog).findByRole("status", { name: "Loading models" })
  return dialog
}

/* The button leaves during the load and focus stays in the panel; when the list arrives, it goes to the checked option. */
export const RetryLoads: Story = {
  name: "Try again brings the list",
  args: { defaultValue: "sonnet-4.6" },
  render: (args) => <RetryFlow {...args} outcome="ready" />,
  play: async () => {
    const dialog = await retryFromKeyboard()
    await expect(dialog).toHaveFocus()
    const sonnet = await within(dialog).findByRole("option", {
      name: /Sonnet 4.6/,
    })
    await waitFor(() => expect(sonnet).toHaveFocus())
    await userEvent.keyboard("{ArrowDown}")
    await waitFor(() =>
      expect(
        within(dialog).getByRole("option", { name: /Haiku/ }),
      ).toHaveFocus(),
    )
  },
}

/* If the new attempt fails, focus returns to the Try again that shows up again. */
export const RetryFailsAgain: Story = {
  name: "Try again fails once more",
  render: (args) => <RetryFlow {...args} outcome="error" />,
  play: async () => {
    const dialog = await retryFromKeyboard()
    await expect(dialog).toHaveFocus()
    const retry = await within(dialog).findByRole("button", {
      name: "Try again",
    })
    await waitFor(() => expect(retry).toHaveFocus())
  },
}

/* Whoever moved to the reasoning control during the load stays there when the list arrives. */
export const RetryFocusLeft: Story = {
  name: "Try again with focus already elsewhere",
  args: { defaultValue: "sonnet-4.6" },
  render: (args) => <RetryFlow {...args} outcome="ready" />,
  play: async () => {
    const dialog = await retryFromKeyboard()
    await userEvent.tab()
    const effort = within(dialog).getByRole("radio", { name: "Medium" })
    await expect(effort).toHaveFocus()
    await within(dialog).findByRole("option", { name: /Sonnet 4.6/ })
    await expect(effort).toHaveFocus()
  },
}

/* Past 6 models the search shows up: ↓ moves into the list and the total is spoken.
   With no result, the "More models" link opens the submenu. */
export const NoResults: Story = {
  name: "Search with no result",
  args: { models: manyModels },
  play: async ({ canvasElement }) => {
    await userEvent.click(trigger())
    const dialog = await screen.findByRole("dialog")
    const search = within(dialog).getByRole("searchbox", {
      name: "Search models",
    })
    await userEvent.type(search, "son")
    const found = within(dialog).getAllByRole("option")
    await expect(found).toHaveLength(2)
    await expect(within(dialog).getByRole("status")).toHaveTextContent(
      "2 models",
    )
    await userEvent.keyboard("{ArrowDown}")
    await waitFor(() => expect(found[0]).toHaveFocus())
    await userEvent.clear(search)
    await userEvent.type(search, "gemini")
    await expect(
      await within(dialog).findByText(/Nothing found for “gemini”/),
    ).toBeVisible()
    await expect(within(dialog).queryByRole("listbox")).toBeNull()
    await expect(within(dialog).getByRole("status")).toHaveTextContent(
      "Nothing found",
    )
    const link = within(dialog).getByRole("button", { name: "More models" })
    await userEvent.click(link)
    await screen.findByRole("listbox", { name: "More models" })
    await userEvent.keyboard("{Escape}")
    await waitFor(() =>
      expect(screen.queryByRole("listbox", { name: "More models" })).toBeNull(),
    )
    await userEvent.click(search)
    await expect(canvasElement.ownerDocument.activeElement).toBe(search)
  },
}

/* The search only filters the main list: with 3 models in it and 4 in "More models", it does not show. */
export const ShortListNoSearch: Story = {
  name: "Short list, no search",
  args: { moreModels: olderModels },
  play: async () => {
    await userEvent.click(trigger())
    const dialog = await screen.findByRole("dialog")
    await expect(within(dialog).getAllByRole("option")).toHaveLength(3)
    await expect(within(dialog).queryByRole("searchbox")).toBeNull()
    await userEvent.click(
      within(dialog).getByRole("button", { name: "More models" }),
    )
    const sub = await screen.findByRole("listbox", { name: "More models" })
    await expect(within(sub).getAllByRole("option")).toHaveLength(4)
  },
}

/* A model out of the plan stays at 50% and the tooltip says why; it cannot be picked. */
export const OutOfPlan: Story = {
  name: "Model out of the plan",
  args: {
    defaultValue: "sonnet-4.6",
    models: [
      {
        ...models[0],
        disabledReason: "Available on the Pro plan",
      } as ModelOption,
      ...models.slice(1),
    ],
  },
  play: async ({ args }) => {
    await userEvent.click(trigger())
    const opus = await screen.findByRole("option", { name: /Opus 5.5/ })
    await expect(opus).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(opus)
    await expect(args.onValueChange).not.toHaveBeenCalled()
    await userEvent.hover(opus)
    const tip = await screen.findByRole("tooltip", {
      name: "Available on the Pro plan",
    })
    await waitFor(() => expect(tip).toBeVisible())
  },
}

/* While a sent message is edited, the model is only text: it does not open or take focus. */
export const ReadOnly: Story = {
  name: "Read only (editing a message)",
  args: { readOnly: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByRole("button")).toBeNull()
    await expect(
      within(canvasElement).getByText("Opus 5.5 · Medium"),
    ).toBeVisible()
  },
}

/* On a phone the picker rises as a sheet: the model label becomes its title and the rows get 44px. */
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
    await expect(trigger().getBoundingClientRect().height).toBe(36)
    await userEvent.click(trigger())
    const sheet = await screen.findByRole("dialog", {
      name: "Model and reasoning",
    })
    await expect(sheet).toHaveAttribute("data-presentation", "sheet")
    const heading = within(sheet).getByText("Model", { selector: "div" })
    await expect(getComputedStyle(heading).fontSize).toBe("16px")
    const options = within(sheet).getAllByRole("option")
    await expect(options[0].offsetHeight).toBeGreaterThanOrEqual(44)
    await waitFor(() =>
      expect(sheet.getAnimations({ subtree: true })).toHaveLength(0),
    )
    await userEvent.click(options[1])
    await expect(args.onValueChange).toHaveBeenLastCalledWith("sonnet-4.6")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await userEvent.click(trigger())
    const again = await screen.findByRole("dialog")
    await waitFor(() =>
      expect(again.getAnimations({ subtree: true })).toHaveLength(0),
    )
  },
}
