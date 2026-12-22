import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, waitFor } from "storybook/test"

import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "./accordion"

const meta = {
  title: "Components/Accordion",
  component: Accordion,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-full max-w-md">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Accordion>

export default meta
type Story = StoryObj<typeof meta>

const questions = [
  {
    value: "publish",
    label: "When does a scheduled post go out?",
    answer: "At the time you picked, in the time zone of the workspace.",
  },
  {
    value: "edit",
    label: "Can I edit a post after it is approved?",
    answer: "Yes. The edit sends it back to review.",
  },
  {
    value: "invite",
    label: "How do I invite someone?",
    answer: "Open the workspace settings and add their email.",
  },
]

const items = questions.map(({ value, label, answer }) => (
  <AccordionItem key={value} value={value}>
    <AccordionTrigger>{label}</AccordionTrigger>
    <AccordionPanel>{answer}</AccordionPanel>
  </AccordionItem>
))

/* One panel at a time: opening another closes the first. */
export const Default: Story = {
  args: { defaultValue: ["publish"] },
  render: (args) => <Accordion {...args}>{items}</Accordion>,
  play: async ({ canvas }) => {
    const first = canvas.getByRole("button", { name: /scheduled post/ })
    const second = canvas.getByRole("button", { name: /edit a post/ })
    await expect(first).toHaveAttribute("aria-expanded", "true")
    await userEvent.click(second)
    await expect(second).toHaveAttribute("aria-expanded", "true")
    await expect(first).toHaveAttribute("aria-expanded", "false")
    await waitFor(() =>
      expect(canvas.queryByText(/time zone/)).not.toBeInTheDocument(),
    )
  },
}

export const Multiple: Story = {
  args: { multiple: true, defaultValue: ["publish"] },
  render: (args) => <Accordion {...args}>{items}</Accordion>,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /invite/ }))
    await expect(canvas.getByText(/time zone/)).toBeVisible()
    await waitFor(() =>
      expect(canvas.getByText(/add their email/)).toBeVisible(),
    )
  },
}

/* The description and the end are part of the button's name, with a space between them. */
export const Details: Story = {
  render: () => (
    <Accordion defaultValue={["react"]}>
      <AccordionItem value="react">
        <AccordionTrigger description="Meta" end="MIT" headingLevel={4}>
          React
        </AccordionTrigger>
        <AccordionPanel>
          <p className="rounded-lg bg-muted p-3 font-mono text-xs">
            Copyright (c) Meta Platforms, Inc. and affiliates.
          </p>
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="long">
        <AccordionTrigger
          description="the maintainers of a project with a long name"
          end="Apache 2.0"
          headingLevel={4}
        >
          a-package-with-a-long-name
        </AccordionTrigger>
        <AccordionPanel>The license text.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "React Meta MIT" }),
    ).toBeVisible()
    await expect(canvas.getAllByRole("heading", { level: 4 })).toHaveLength(2)
  },
}

/* A disabled item stays in the tab order and doesn't open. */
export const Disabled: Story = {
  render: () => (
    <Accordion>
      <AccordionItem value="team">
        <AccordionTrigger>Team</AccordionTrigger>
        <AccordionPanel>Five people.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="billing" disabled>
        <AccordionTrigger>Billing</AccordionTrigger>
        <AccordionPanel>Only the owner sees this.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  ),
  play: async ({ canvas }) => {
    const billing = canvas.getByRole("button", { name: "Billing" })
    await expect(billing).toHaveAttribute("aria-disabled", "true")
    billing.focus()
    await userEvent.keyboard("{Enter}")
    await expect(billing).toHaveAttribute("aria-expanded", "false")
  },
}
