import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, screen, userEvent, waitFor } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import { formatCurrency, formatDay } from "./chat-format"
import {
  type CreativeVariation,
  CreativeVariations,
} from "./creative-variations"

const emotion: CreativeVariation = {
  id: "a",
  label: "A",
  angle: "emotion",
  image: sampleImages[3],
  headline: "A gift that cares",
  text: "The Lumi Holiday Kit brings serum, moisturizer and face mask together in a box ready to give.",
  cta: "Buy now",
}

const price: CreativeVariation = {
  id: "b",
  label: "B",
  angle: "price",
  image: sampleImages[0],
  headline: "Holiday Kit 20% off",
  text: "Serum, moisturizer and face mask for $159.90 until Sunday. Free shipping over $150.",
  cta: "Buy now",
  changes: ["20% off", "$159.90 until Sunday"],
}

const urgency: CreativeVariation = {
  id: "c",
  label: "C",
  angle: "urgency",
  image: sampleImages[7],
  headline: "Arrives before the holidays",
  text: "Order by December 20 and get it in 2 business days in state capitals. Lumi Holiday Kit, ready to give.",
  cta: "Buy now",
  changes: ["Arrives before the holidays", "in 2 business days"],
}

const meta = {
  title: "AI Chat/Media/Creative variations",
  component: CreativeVariations,
  tags: ["autodocs"],
  args: {
    variations: [emotion, price, urgency],
    onSelectedChange: fn(),
    onCompareChange: fn(),
    onRedo: fn(),
    onRedoAll: fn(),
    onHeadlineChange: fn(),
    onCreateTest: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CreativeVariations>

export default meta
type Story = StoryObj<typeof meta>

/* Each column has its own skeleton and arrives on its own; the one generating is aria-busy and has no actions. */
export const Generating: Story = {
  name: "Generating (each column on its own)",
  args: {
    variations: [
      emotion,
      { ...price, generating: true },
      { ...urgency, generating: true },
    ],
  },
  play: async ({ canvas }) => {
    const busy = canvas.getByRole("group", { name: "Variation B, generating" })
    await expect(busy).toHaveAttribute("aria-busy", "true")
    await expect(
      canvas.getByRole("group", { name: "Variation C, generating" }),
    ).toBeInTheDocument()
    await expect(canvas.getAllByRole("checkbox")).toHaveLength(1)
    await expect(
      canvas.getByRole("button", { name: "Select 2 or 3 to test" }),
    ).toHaveAttribute("aria-disabled", "true")
  },
}

/* Arrows move between columns and Space checks; the group name says whether it is selected. */
export const Ready: Story = {
  name: "Ready",
  play: async ({ args, canvas }) => {
    const [first, second] = canvas.getAllByRole("checkbox")
    first.focus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(second).toHaveFocus()
    await expect(second).toHaveAccessibleName("Select variation B")
    await userEvent.keyboard(" ")
    await expect(second).toBeChecked()
    await expect(
      canvas.getByRole("group", { name: "Variation B, selected" }),
    ).toBeInTheDocument()
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(["b"])
    await userEvent.keyboard(" ")
    await expect(second).not.toBeChecked()
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}")
    await expect(canvas.getAllByRole("checkbox")[2]).toHaveFocus()
    await userEvent.click(canvas.getByRole("button", { name: "Redo all" }))
    await expect(args.onRedoAll).toHaveBeenCalledOnce()
  },
}

export const Selected: Story = {
  name: "Selected",
  args: { defaultSelected: ["a", "b"] },
  play: async ({ args, canvas }) => {
    const first = canvas.getByRole("checkbox", {
      name: "Select variation A",
    })
    await expect(first).toHaveAttribute("data-variant", "neutral")
    await userEvent.click(first)
    await userEvent.click(first)
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(["a", "b"])
    const create = canvas.getByRole("button", {
      name: "2 selected · Create A/B test",
    })
    await userEvent.click(create)
    await expect(args.onCreateTest).toHaveBeenCalledWith(["a", "b"])
    const third = canvas.getByRole("checkbox", {
      name: "Select variation C",
    })
    await userEvent.click(third)
    await expect(create).toHaveTextContent("3 selected · Create A/B test")
    await userEvent.click(third)
    await expect(create).toHaveTextContent("2 selected · Create A/B test")
  },
}

/* Two checks in the same instant, with no render between them, both stay. */
export const SameTickSelection: Story = {
  name: "Two selections in the same instant",
  play: async ({ args, canvas }) => {
    const [first, second] = canvas.getAllByRole("checkbox")
    first.click()
    second.click()
    await waitFor(() => expect(second).toBeChecked())
    await expect(first).toBeChecked()
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(["a", "b"])
  },
}

/* Redo opens the menu: "Another angle" and then "Shorter". When it comes back, the screen reader hears "Variation B ready". */
export const RedoingOne: Story = {
  name: "Redoing one",
  render: function Render(args) {
    const [variations, setVariations] = React.useState([
      emotion,
      price,
      { ...urgency, generating: true },
    ])
    const busy = (id: string, generating: boolean) =>
      setVariations((list) =>
        list.map((item) => (item.id === id ? { ...item, generating } : item)),
      )
    return (
      <CreativeVariations
        {...args}
        variations={variations}
        onRedo={(variation, redo) => {
          args.onRedo?.(variation, redo)
          busy(variation.id, true)
          window.setTimeout(() => busy(variation.id, false), 600)
        }}
      />
    )
  },
  play: async ({ args, canvas, canvasElement }) => {
    const toggleBoth = async () => {
      for (const label of ["A", "B"])
        await userEvent.click(
          canvas.getByRole("checkbox", {
            name: `Select variation ${label}`,
          }),
        )
    }
    await toggleBoth()
    const create = canvas.getByRole("button", { name: /Create A\/B test$/ })
    await expect(create).toHaveTextContent("2 selected")
    const redo = async (item: string) => {
      await userEvent.click(
        canvas.getByRole("button", { name: "Redo variation B" }),
      )
      const menu = await screen.findByRole("menu")
      await waitFor(() => expect(menu).toBeVisible())
      await userEvent.click(screen.getByRole("menuitem", { name: item }))
    }
    await redo("Another angle")
    await expect(args.onRedo).toHaveBeenCalledWith(price, "angle")
    const column = canvas.getByRole("group", {
      name: "Variation B, generating",
    })
    await expect(column).toHaveAttribute("aria-busy", "true")
    await waitFor(() => expect(column).toHaveFocus())
    await expect(create).toHaveTextContent("Select 2 or 3 to test")
    create.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onCreateTest).not.toHaveBeenCalled()
    const live = canvasElement.querySelector(
      "[data-slot=creative-variations] > [data-slot=announcer]",
    )
    await waitFor(() => expect(live).toHaveTextContent("Variation B ready"))
    await expect(create).toHaveTextContent("2 selected")
    const spoken = live?.firstElementChild
    await redo("Shorter")
    await expect(args.onRedo).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: price.id }),
      "shorter",
    )
    await waitFor(() => {
      expect(live?.firstElementChild).not.toBe(spoken)
      expect(live).toHaveTextContent("Variation B ready")
    })
    await expect(
      canvas.getByRole("group", { name: "Variation C, generating" }),
    ).toBeInTheDocument()
    await toggleBoth()
  },
}

/* The headline goes over 40: the count turns red and says "over the limit". Editing shows the count live. */
export const OverLimit: Story = {
  name: "Field over the limit",
  args: {
    variations: [
      emotion,
      { ...price, headline: "Lumi Holiday Kit 20% off + free shipping today" },
      urgency,
    ],
  },
  play: async ({ args, canvas }) => {
    const count = canvas.getByText(/Headline 46\/40/)
    await expect(count).toHaveClass("text-status-danger-text")
    await expect(count).toHaveTextContent("over the limit")
    const edit = canvas.getByRole("button", {
      name: "Edit the headline of variation B",
    })
    await userEvent.click(edit)
    const field = canvas.getByRole("textbox", { name: "Variation B headline" })
    await expect(field).toHaveFocus()
    await userEvent.clear(field)
    await userEvent.type(field, "Holiday Kit ships for free")
    await expect(canvas.getByText(/Headline 26\/40/)).not.toHaveClass(
      "text-status-danger-text",
    )
    await userEvent.keyboard("{Escape}")
    await expect(args.onHeadlineChange).not.toHaveBeenCalled()
    await expect(edit).toHaveFocus()
    await userEvent.click(edit)
    await userEvent.clear(
      canvas.getByRole("textbox", { name: "Variation B headline" }),
    )
    await userEvent.keyboard("Holiday Kit ships for free{Enter}")
    await expect(args.onHeadlineChange).toHaveBeenCalledWith(
      expect.objectContaining({ id: "b" }),
      "Holiday Kit ships for free",
    )
    await expect(edit).toHaveFocus()
    await userEvent.click(edit)
    await userEvent.type(
      canvas.getByRole("textbox", { name: "Variation B headline" }),
      " today",
    )
    await userEvent.tab()
    await expect(
      canvas.getByRole("checkbox", { name: "Select variation B" }),
    ).toHaveFocus()
    await expect(args.onHeadlineChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: "b" }),
      "Lumi Holiday Kit 20% off + free shipping today today",
    )
  },
}

export const Comparing: Story = {
  name: "Comparing differences",
  play: async ({ args, canvas, canvasElement }) => {
    const toggle = canvas.getByRole("button", { name: "Compare" })
    await expect(canvasElement.querySelectorAll("mark")).toHaveLength(0)
    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute("aria-pressed", "true")
    await expect(args.onCompareChange).toHaveBeenCalledWith(true)
    const marks = canvasElement.querySelectorAll("mark")
    await expect(marks).toHaveLength(4)
    await expect(marks[0]).toHaveTextContent("20% off")
  },
}

/* An empty excerpt in the list of changes doesn't become a mark or clear the others. */
export const EmptyChange: Story = {
  name: "Comparing with an empty excerpt",
  args: {
    defaultCompare: true,
    variations: [emotion, { ...price, changes: ["", "20% off"] }, urgency],
  },
  play: async ({ canvasElement }) => {
    const marks = Array.from(canvasElement.querySelectorAll("mark"))
    await expect(marks.map((mark) => mark.textContent)).toEqual([
      "20% off",
      "Arrives before the holidays",
      "in 2 business days",
    ])
  },
}

/* Sent: the ones in the test get "In test" and the footer sums up the test, with the link to Meta Ads. */
export const SentToTest: Story = {
  name: "Sent to A/B test",
  args: {
    defaultSelected: ["a", "b"],
    variations: [
      { ...emotion, inTest: true },
      { ...price, inTest: true },
      urgency,
    ],
    test: {
      summary: `A/B test created in Meta Ads: A and B, ${formatCurrency(40)} a day, until ${formatDay("2026-12-17")}.`,
      actionLabel: "View in Meta Ads",
      onAction: fn(),
    },
  },
  play: async ({ args, canvas }) => {
    await expect(canvas.getAllByText("In the test")).toHaveLength(2)
    await expect(
      canvas.getByText(/A\/B test created in Meta Ads: A and B/),
    ).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "View in Meta Ads" }),
    )
    await expect(args.test?.onAction).toHaveBeenCalledOnce()
    await expect(
      canvas.queryByRole("button", { name: /Create A\/B test/ }),
    ).not.toBeInTheDocument()
  },
}

/* Below a 640px container, the variations stack one under the other. */
export const Mobile: Story = {
  name: "On a phone",
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const [a, b] = canvas.getAllByRole("group")
    await expect(b.getBoundingClientRect().top).toBeGreaterThan(
      a.getBoundingClientRect().bottom - 1,
    )
  },
}
