import { RadioGroup, RadioOption } from "@/components/ui/radio-group"

const goals = [
  {
    value: "profile",
    title: "Profile visits",
    detail: "Reach people who don't follow you yet",
  },
  {
    value: "website",
    title: "Website visits",
    detail: "Send people to the link in your bio",
  },
  {
    value: "messages",
    title: "Direct messages",
    detail: "Connect WhatsApp Business first",
    disabled: true,
  },
]

export default function RadioGroupOptionRows() {
  return (
    <RadioGroup
      aria-label="Boost goal"
      defaultValue="profile"
      className="w-full max-w-sm gap-1"
    >
      {goals.map((goal) => (
        <RadioOption
          key={goal.value}
          value={goal.value}
          disabled={goal.disabled}
          variant="neutral"
        >
          <span className="grid gap-0.5">
            <span className="font-medium">{goal.title}</span>
            <span className="text-muted-foreground">{goal.detail}</span>
          </span>
        </RadioOption>
      ))}
    </RadioGroup>
  )
}
