import {
  Alert,
  AlertDescription,
  AlertTitle,
  type AlertVariant,
} from "@/components/ui/alert"

const alerts: { variant: AlertVariant; title: string; text: string }[] = [
  {
    variant: "default",
    title: "You already have an account",
    text: "Sign in to continue.",
  },
  {
    variant: "info",
    title: "New report format",
    text: "Next Monday's report comes with charts.",
  },
  {
    variant: "success",
    title: "Domain verified",
    text: "You can now send from example.com.",
  },
  {
    variant: "warning",
    title: "Budget almost used up",
    text: "$12 left in the daily budget.",
  },
  {
    variant: "danger",
    title: "Instagram disconnected",
    text: "Scheduled posts are on hold.",
  },
]

export default function AlertVariants() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {alerts.map(({ variant, title, text }) => (
        <Alert key={variant} variant={variant}>
          <AlertTitle>{title}</AlertTitle>
          <AlertDescription>{text}</AlertDescription>
        </Alert>
      ))}
    </div>
  )
}
