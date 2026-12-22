import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconBuildingSkyscraper, IconKey } from "@tabler/icons-react"
import { expect } from "storybook/test"

import { Button } from "./button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./card"
import { Field, FieldLabel } from "./field"
import { Input } from "./input"
import { SeparatorLabel } from "./separator"

const meta = {
  title: "Components/Card",
  component: Card,
  tags: ["autodocs"],
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

/* The title is a heading only when it gets a level. */
export const Default: Story = {
  render: () => (
    <div className="grid gap-4">
      <Card>
        <CardHeader>
          <CardTitle headingLevel={2}>Weekly report</CardTitle>
          <CardDescription>
            A summary of your campaigns, every Monday at 9:00.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm">
          3 campaigns and 12 posts in the last report.
        </CardContent>
        <CardFooter>
          <Button size="sm">Turn on</Button>
          <Button size="sm" variant="ghost">
            See an example
          </Button>
        </CardFooter>
      </Card>
      <Card>
        <CardTitle>No level</CardTitle>
      </Card>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("heading")).toHaveLength(1)
    await expect(
      canvas.getByRole("heading", { level: 2, name: "Weekly report" }),
    ).toBeVisible()
  },
}

/* The kit has no sign-in block: it is this composition, with your icons and your text. */
export const SignIn: Story = {
  name: "Sign-in composition",
  render: () => (
    <Card className="gap-7 rounded-[20px] p-8">
      <CardHeader>
        <CardTitle headingLevel={1} className="text-2xl tracking-tight">
          Sign in
        </CardTitle>
        <CardDescription>Good to have you back.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        <div className="grid gap-3">
          <Button size="xl" variant="raised" className="justify-start">
            <IconBuildingSkyscraper aria-hidden="true" className="text-icon" />
            Continue with SSO
          </Button>
          <Button size="xl" variant="raised" className="justify-start" disabled>
            <IconKey aria-hidden="true" className="text-icon" />
            Continue with a passkey
          </Button>
        </div>
        <SeparatorLabel>or</SeparatorLabel>
        <form className="grid gap-3">
          <Field name="email">
            <FieldLabel className="sr-only">Email</FieldLabel>
            <Input type="email" placeholder="Email" className="h-11" />
          </Field>
          <Button size="xl">Continue with email</Button>
        </form>
      </CardContent>
    </Card>
  ),
  play: async ({ canvas }) => {
    const sso = canvas.getByRole("button", { name: "Continue with SSO" })
    await expect(sso.getBoundingClientRect().height).toBe(44)
    await expect(
      canvas.getByRole("button", { name: "Continue with a passkey" }),
    ).toBeDisabled()
  },
}
