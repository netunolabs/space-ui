import { IconBuildingSkyscraper, IconKey } from "@tabler/icons-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { SeparatorLabel } from "@/components/ui/separator"

export default function CardSignIn() {
  return (
    <Card className="max-w-md gap-7 rounded-[20px] p-8">
      <CardHeader>
        <CardTitle headingLevel={3} className="text-2xl tracking-tight">
          Sign in
        </CardTitle>
        <CardDescription>Good to have you back.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-col gap-3">
          <Button size="xl" variant="raised" className="justify-start">
            <IconBuildingSkyscraper aria-hidden="true" className="text-icon" />
            Continue with SSO
          </Button>
          <Button size="xl" variant="raised" className="justify-start">
            <IconKey aria-hidden="true" className="text-icon" />
            Continue with a passkey
          </Button>
        </div>
        <SeparatorLabel>or</SeparatorLabel>
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => event.preventDefault()}
        >
          <Field name="email">
            <FieldLabel className="sr-only">Email</FieldLabel>
            <Input
              type="email"
              placeholder="Email"
              autoComplete="email"
              required
              className="h-11"
            />
            <FieldError>Enter a valid email.</FieldError>
          </Field>
          <Button type="submit" size="xl">
            Continue with email
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
