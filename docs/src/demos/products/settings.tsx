import { useId, useState } from "react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"

const zones = [
  { value: "America/Sao_Paulo", label: "São Paulo (GMT-3)" },
  { value: "America/Manaus", label: "Manaus (GMT-4)" },
  { value: "America/Noronha", label: "Fernando de Noronha (GMT-2)" },
]

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function save() {
  await wait(900)
  toast.success("Settings saved")
}

function BrandSection() {
  return (
    <FieldSet>
      <FieldLegend>Brand</FieldLegend>
      <FieldGroup>
        <Field>
          <FieldLabel>Brand name</FieldLabel>
          <Input defaultValue="Lumi Cosméticos" />
        </Field>
        <Field>
          <FieldLabel>Voice</FieldLabel>
          <Textarea
            autoResize
            defaultValue="Warm and direct. Short sentences, no slang, one emoji at most."
          />
          <FieldDescription>
            The agents write every caption and reply in this voice.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel>Time zone</FieldLabel>
          <Select defaultValue="America/Sao_Paulo">
            <SelectTrigger className="w-full" />
            <SelectContent>
              {zones.map((zone) => (
                <SelectItem key={zone.value} value={zone.value}>
                  {zone.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      </FieldGroup>
    </FieldSet>
  )
}

function PublishingSection() {
  return (
    <FieldSet>
      <FieldLegend>Publishing</FieldLegend>
      <FieldGroup>
        <Field>
          <Switch defaultChecked />
          <FieldLabel>Ask before publishing</FieldLabel>
          <FieldDescription>
            Posts wait for your approval in the chat.
          </FieldDescription>
        </Field>
        <Field>
          <Switch />
          <FieldLabel>Publish on weekends</FieldLabel>
        </Field>
        <Field>
          <Checkbox defaultChecked />
          <FieldLabel>Email me a weekly report</FieldLabel>
        </Field>
      </FieldGroup>
    </FieldSet>
  )
}

function DisconnectDialog() {
  const [connected, setConnected] = useState(true)
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
      <div className="text-sm">
        <p className="font-medium">Instagram @lumicosmeticos</p>
        <p className="text-muted-foreground">
          {connected ? "Connected" : "Disconnected"}
        </p>
      </div>
      <Dialog pendingAnnouncement="Disconnecting">
        <DialogTrigger
          disabled={!connected}
          focusableWhenDisabled
          render={<Button variant="outline" size="sm" />}
        >
          Disconnect
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Disconnect Instagram?</DialogTitle>
            <DialogDescription>
              Scheduled posts stay in the calendar, but nothing goes out until
              you connect the account again.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose className={buttonVariants({ variant: "outline" })}>
              Cancel
            </DialogClose>
            <DialogClose
              className={buttonVariants({ variant: "destructive" })}
              action={async () => {
                await wait(900)
                setConnected(false)
              }}
            >
              Disconnect
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function SettingsProduct() {
  const form = useId()
  return (
    <div className="flex size-full flex-col bg-background text-foreground">
      <header className="flex items-center justify-between gap-3 border-b px-5 py-3">
        <div className="min-w-0">
          <h2 className="font-medium">Workspace settings</h2>
          <p className="truncate text-sm text-muted-foreground">
            Lumi Cosméticos
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button variant="ghost" type="reset" form={form}>
            Discard
          </Button>
          <Button onClick={save} pendingAnnouncement="Saving">
            Save
          </Button>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-xl flex-col gap-8 px-5 py-6">
          <form
            id={form}
            aria-label="Workspace settings"
            className="flex flex-col gap-8"
            onSubmit={(event) => event.preventDefault()}
          >
            <BrandSection />
            <PublishingSection />
          </form>
          <section aria-labelledby={`${form}-accounts`}>
            <h3 id={`${form}-accounts`} className="mb-3 text-base font-medium">
              Accounts
            </h3>
            <DisconnectDialog />
          </section>
        </div>
      </div>
    </div>
  )
}
