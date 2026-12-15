import { IconLoader2 } from "@tabler/icons-react"
import { cn } from "cn"
import { useId, useState } from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DatePicker,
  DatePickerContent,
  DatePickerField,
  DatePickerInput,
  DatePickerTrigger,
} from "@/components/ui/date-picker"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import {
  PlatformPicker,
  PlatformPickerItem,
} from "@/components/ui/platform-picker"
import { RadioGroup, RadioOption } from "@/components/ui/radio-group"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { TimeInput } from "@/components/ui/time-input"
import { toast } from "@/components/ui/toast"
import {
  hashtagTrigger,
  TokenInput,
  TokenInputEditor,
  TokenInputSuggestions,
} from "@/components/ui/token-input"
import {
  type Format,
  firstDraft,
  networks,
  type Post,
  Preview,
  review,
} from "./schedule-post.draft"

const repeats = [
  { value: "once", label: "Doesn’t repeat" },
  { value: "weekly", label: "Every week" },
  { value: "monthly", label: "Every month" },
]

const TODAY = "2026-12-14"

const tagTriggers = [
  hashtagTrigger(["nightritual", "skincare", "holidaykit", "selfcare"]),
]

const count = (value: number) => value.toLocaleString("en-US")

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

type FieldsProps = {
  post: Post
  set: <K extends keyof Post>(key: K, value: Post[K]) => void
}

function ContentFields({ post, set }: FieldsProps) {
  const networkLabel = useId()
  const formatLabel = useId()
  const { length, excess, strictest } = review(post)
  const over = excess > 0
  return (
    <>
      <div className="flex flex-col gap-2">
        <span id={networkLabel} className="text-sm font-medium">
          Publish to
        </span>
        <PlatformPicker
          aria-labelledby={networkLabel}
          value={post.channels}
          onValueChange={(next) => set("channels", next)}
        >
          {Object.entries(networks).map(([id, network]) => (
            <PlatformPickerItem key={id} value={id}>
              <network.icon aria-hidden="true" />
              {network.name}
            </PlatformPickerItem>
          ))}
        </PlatformPicker>
      </div>
      <div className="flex flex-col gap-2">
        <span id={formatLabel} className="text-sm font-medium">
          Format
        </span>
        <SegmentedControl<Format>
          aria-labelledby={formatLabel}
          value={post.format}
          onValueChange={(next) => next && set("format", next)}
        >
          <SegmentedControlItem value="post">Post</SegmentedControlItem>
          <SegmentedControlItem value="story">Story</SegmentedControlItem>
          <SegmentedControlItem value="reel">Reel</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <Field>
        <FieldLabel>Caption</FieldLabel>
        <Textarea
          autoResize
          value={post.caption}
          onValueChange={(next) => set("caption", next)}
          aria-invalid={over || undefined}
        />
        <FieldDescription className="flex justify-between gap-3">
          <span>
            {strictest
              ? `${strictest.name} takes up to ${count(strictest.limit)} characters.`
              : "Each network has its own limit."}
          </span>
          <span
            className={cn("tabular-nums", over && "text-status-danger-text")}
          >
            {count(length)}
            {strictest && `/${count(strictest.limit)}`}
          </span>
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Hashtags</FieldLabel>
        <TokenInput
          value={post.tags}
          onValueChange={(next) => set("tags", next)}
        >
          <TokenInputEditor
            placeholder="Type # to add one…"
            className="min-h-9"
          />
          <TokenInputSuggestions triggers={tagTriggers} />
        </TokenInput>
      </Field>
      <Field>
        <Switch
          checked={post.tagsInComment}
          onCheckedChange={(next) => set("tagsInComment", next)}
        />
        <FieldLabel>Hashtags in the first comment</FieldLabel>
        <FieldDescription>
          They stay out of the caption and its character count.
        </FieldDescription>
      </Field>
    </>
  )
}

function TimingFields({ post, set }: FieldsProps) {
  return (
    <>
      <Field>
        <FieldLabel>When</FieldLabel>
        <RadioGroup
          value={post.timing}
          onValueChange={(next) => next && set("timing", next)}
          className="gap-1"
        >
          <RadioOption value="fixed">On a date I choose</RadioOption>
          <RadioOption value="best">
            When my followers are most active
          </RadioOption>
        </RadioGroup>
      </Field>
      {post.timing === "fixed" && (
        <div className="grid grid-cols-[1fr_auto] gap-3">
          <Field>
            <FieldLabel>Date</FieldLabel>
            <DatePicker
              locale="en-US"
              today={TODAY}
              min={TODAY}
              value={post.date}
              onValueChange={(next) =>
                set("date", typeof next === "string" ? next : null)
              }
            >
              <DatePickerField>
                <DatePickerInput />
                <DatePickerTrigger />
              </DatePickerField>
              <DatePickerContent />
            </DatePicker>
          </Field>
          <Field>
            <FieldLabel>Time</FieldLabel>
            <TimeInput
              locale="en-US"
              value={post.time}
              onValueChange={(next) => set("time", next)}
            />
          </Field>
        </div>
      )}
      <Field>
        <FieldLabel>Repeat</FieldLabel>
        <Select
          value={post.repeat}
          onValueChange={(next) => next && set("repeat", next)}
        >
          <SelectTrigger className="w-full" />
          <SelectContent>
            {repeats.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
    </>
  )
}

type ScheduleDialogProps = {
  post: Post
  describedBy: string
  onScheduled: (slot: string | null) => void
}

function ScheduleDialog({
  post,
  describedBy,
  onScheduled,
}: ScheduleDialogProps) {
  const { slot, problem } = review(post)
  const names = new Intl.ListFormat("en-US").format(
    post.channels.map((id) => networks[id].name),
  )
  const schedule = async () => {
    await wait(900)
    onScheduled(slot)
    toast.success("Post scheduled", { description: `${names} · ${slot}` })
  }
  return (
    <AlertDialog pendingAnnouncement="Scheduling the post">
      <AlertDialogTrigger
        disabled={problem !== null}
        focusableWhenDisabled
        aria-describedby={describedBy}
        className={buttonVariants()}
      >
        Schedule
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Schedule for {slot}?</AlertDialogTitle>
          <AlertDialogDescription>
            It goes out on {names} as a {post.format}
            {post.repeat === "once" ? "" : `, then ${post.repeat}`}. You can
            still edit it until then.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep editing</AlertDialogCancel>
          <AlertDialogAction action={schedule}>
            <IconLoader2
              aria-hidden="true"
              data-show="pending"
              className="animate-spin motion-reduce:animate-none"
            />
            Schedule
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export default function SchedulePostProduct() {
  const [post, setPost] = useState(firstDraft)
  const [scheduled, setScheduled] = useState<string | null>(null)
  const status = useId()
  const { problem } = review(post)
  const set: FieldsProps["set"] = (key, value) => {
    setPost((current) => ({ ...current, [key]: value }))
    setScheduled(null)
  }

  return (
    <div className="@container flex size-full flex-col bg-background text-foreground">
      <header className="flex items-center justify-between gap-3 border-b px-5 py-3">
        <div className="min-w-0">
          <h2 className="font-medium">New post</h2>
          <p
            id={status}
            className={cn(
              "truncate text-sm",
              problem ? "text-status-danger-text" : "text-muted-foreground",
            )}
          >
            {problem ?? (scheduled ? `Scheduled for ${scheduled}` : "Draft")}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button variant="ghost" onClick={() => toast("Draft saved")}>
            Save draft
          </Button>
          <ScheduleDialog
            post={post}
            describedBy={status}
            onScheduled={setScheduled}
          />
        </div>
      </header>
      <div className="flex min-h-0 flex-1">
        <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-5">
          <ContentFields post={post} set={set} />
          <TimingFields post={post} set={set} />
        </div>
        <Preview post={post} />
      </div>
    </div>
  )
}
