import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconLock } from "@tabler/icons-react"
import { expect } from "storybook/test"

import { Alert, AlertDescription, AlertTitle } from "./alert"
import { Button } from "./button"

const meta = {
  title: "Components/Alert",
  component: Alert,
  tags: ["autodocs"],
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

/* `danger` interrupts the screen reader; the others wait for a pause. */
export const Variants: Story = {
  render: () => (
    <div className="grid gap-3">
      <Alert>
        <AlertDescription>
          You already have an account. Sign in to continue.
        </AlertDescription>
      </Alert>
      <Alert variant="info">
        <AlertTitle>Reviews take up to 24 hours</AlertTitle>
        <AlertDescription>Your ad starts after the approval.</AlertDescription>
      </Alert>
      <Alert variant="success">
        <AlertTitle>Domain verified</AlertTitle>
        <AlertDescription>You can now send from example.com.</AlertDescription>
      </Alert>
      <Alert variant="warning">
        <AlertTitle>Budget almost used up</AlertTitle>
        <AlertDescription>$12 left in the daily budget.</AlertDescription>
      </Alert>
      <Alert variant="danger">
        <AlertTitle>Payment failed</AlertTitle>
        <AlertDescription>
          <a href="https://example.com/billing">Update the card</a> to keep the
          campaign on.
        </AlertDescription>
      </Alert>
    </div>
  ),
  play: async ({ canvas }) => {
    const statuses = canvas.getAllByRole("status")
    await expect(statuses).toHaveLength(4)
    await expect(statuses[0].querySelector("svg")).toBeNull()
    await expect(canvas.getByRole("alert")).toHaveTextContent("Payment failed")
  },
}

export const CustomIcon: Story = {
  render: () => (
    <div className="grid gap-3">
      <Alert icon={<IconLock aria-hidden="true" />}>
        <AlertDescription>Only admins see this page.</AlertDescription>
      </Alert>
      <Alert variant="info" icon={null}>
        <AlertDescription>No icon.</AlertDescription>
      </Alert>
    </div>
  ),
  play: async ({ canvas }) => {
    const [locked, plain] = canvas.getAllByRole("status")
    await expect(locked.querySelectorAll("svg")).toHaveLength(1)
    await expect(plain.querySelector("svg")).toBeNull()
  },
}

export const WithAction: Story = {
  render: () => (
    <Alert variant="warning">
      <AlertTitle>Your session expired</AlertTitle>
      <AlertDescription>Sign in again to publish the draft.</AlertDescription>
      <Button size="xs" variant="outline" className="mt-1.5 self-start">
        Sign in
      </Button>
    </Alert>
  ),
}
