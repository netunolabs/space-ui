import type { Meta, StoryObj } from "@storybook/react-vite"
import { type AgentStep, createAgent } from "@ui-sdk/react/agent"
import * as React from "react"
import { ConfirmDialog, confirm } from "./alert-dialog"
import { Button } from "./button"
import {
  DatePicker,
  DatePickerField,
  DatePickerInput,
  DatePickerTrigger,
} from "./date-picker"
import { Field, FieldDescription, FieldLabel } from "./field"
import { Input } from "./input"
import { PlatformPicker, PlatformPickerItem } from "./platform-picker"
import { Select, SelectContent, SelectItem, SelectTrigger } from "./select"
import { Switch } from "./switch"

// The agent reads the components by their visible name and acts through their API; `data-agent-confirm` asks the person first.

type Bridge = ReturnType<typeof createAgent>

let bridge: Bridge | undefined
function getBridge() {
  bridge ??= createAgent({
    allow: (step) =>
      step.confirm
        ? confirm({
            title: "The agent wants to continue",
            description: step.confirm,
            confirmLabel: "Allow",
            cancelLabel: "Decline",
          })
        : true,
  })
  return bridge
}

/* The plan an LLM would return for "set up the Black Friday campaign". */
const plan: AgentStep[] = [
  { ref: "Campaign name", action: "setValue", args: ["Black Friday 2026"] },
  { ref: "Goal", action: "setValue", args: ["Conversions"] },
  { ref: "Daily budget", action: "setValue", args: ["80"] },
  { ref: "Networks", action: "setValue", args: [["instagram", "tiktok"]] },
  { ref: "Start", action: "setValue", args: ["2026-11-27"] },
  { ref: "Ask for approval", action: "setChecked", args: [false] },
  { ref: "Publish campaign", action: "press" },
]

const networks = [
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "tiktok", label: "TikTok" },
  { value: "linkedin", label: "LinkedIn" },
]

function CampaignScreen({ onLog }: { onLog: (line: string) => void }) {
  const [submitted, setSubmitted] = React.useState<string | null>(null)
  return (
    <form
      className="flex w-96 flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(
          [...new FormData(event.currentTarget)]
            .map(([name, value]) => `${name}=${value}`)
            .join("\n"),
        )
      }}
    >
      <Field name="name">
        <FieldLabel>Campaign name</FieldLabel>
        <Input
          placeholder="Black Friday 2026"
          onValueChange={(value, details) =>
            onLog(`name ← "${value}" (source: ${details.source})`)
          }
        />
      </Field>
      <Field name="goal">
        <FieldLabel>Goal</FieldLabel>
        <Select placeholder="Choose a goal">
          <SelectTrigger className="w-full" />
          <SelectContent>
            <SelectItem value="reach">Reach</SelectItem>
            <SelectItem value="traffic">Traffic</SelectItem>
            <SelectItem value="conversions">Conversions</SelectItem>
          </SelectContent>
        </Select>
      </Field>
      <Field name="budget">
        <FieldLabel>Daily budget ($)</FieldLabel>
        <Input type="number" min={6} defaultValue="50" />
      </Field>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium" id="networks-label">
          Networks
        </span>
        <PlatformPicker name="networks" aria-labelledby="networks-label">
          {networks.map((network) => (
            <PlatformPickerItem key={network.value} value={network.value}>
              {network.label}
            </PlatformPickerItem>
          ))}
        </PlatformPicker>
      </div>
      <div className="flex flex-col gap-2">
        <DatePicker name="start" defaultValue="2026-11-20">
          <DatePickerField>
            <DatePickerInput aria-label="Start" />
            <DatePickerTrigger />
          </DatePickerField>
        </DatePicker>
      </div>
      <Field name="approval">
        <Switch defaultChecked value="yes" />
        <FieldLabel>Ask for approval before publishing</FieldLabel>
        <FieldDescription>
          The agent prepares it and waits for your OK.
        </FieldDescription>
      </Field>
      <Button
        type="submit"
        data-agent-confirm="Publishes the campaign and starts spending the budget."
      >
        Publish campaign
      </Button>
      {submitted && (
        <pre className="rounded-lg bg-muted p-3 text-xs">{submitted}</pre>
      )}
    </form>
  )
}

function AgentPanel({ log }: { log: string[] }) {
  const [output, setOutput] = React.useState("")
  return (
    <div className="flex w-[28rem] flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          onClick={() =>
            setOutput(JSON.stringify(getBridge().snapshot(), null, 2))
          }
        >
          Read the screen (snapshot)
        </Button>
        <Button
          onClick={async () => {
            const result = await getBridge().act({ steps: plan })
            setOutput(JSON.stringify(result, null, 2))
          }}
        >
          Run the agent's plan
        </Button>
      </div>
      <pre
        data-testid="agent-output"
        className="max-h-[28rem] overflow-auto rounded-lg bg-muted p-3 text-xs"
      >
        {output || "The agent's output shows up here."}
      </pre>
      {log.length > 0 && (
        <pre className="rounded-lg border p-3 text-xs">{log.join("\n")}</pre>
      )}
    </div>
  )
}

function AgentBridge() {
  const [log, setLog] = React.useState<string[]>([])
  React.useEffect(() => {
    getBridge()
  }, [])
  return (
    <div className="flex flex-wrap items-start gap-10">
      <CampaignScreen onLog={(line) => setLog((l) => [...l, line])} />
      {/* The panel stays outside the bridge: the agent should not read its own buttons. */}
      <div data-agent-hidden>
        <AgentPanel log={log} />
      </div>
      <ConfirmDialog />
    </div>
  )
}

const meta = {
  title: "Agents/Agent bridge",
  component: AgentBridge,
  parameters: { layout: "padded" },
} satisfies Meta<typeof AgentBridge>

export default meta
type Story = StoryObj<typeof meta>

// "Read the screen" shows what an LLM would get; "Run the agent's plan" stops at the last step and asks for permission.
export const SetUpCampaign: Story = {}
