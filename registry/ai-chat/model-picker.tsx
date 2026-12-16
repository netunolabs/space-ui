"use client"

import { IconAlertCircle, IconChevronDown } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

import { useAnnouncer } from "./announcer"
import { useControllableState, useRetryFocus } from "./chat-hooks"
import { menuPanel, sheetGrabber } from "./composer.parts"
import {
  EffortControl,
  effortLabel,
  efforts,
  ModelChooser,
  type ModelEffort,
  ModelError,
  type ModelOption,
  type ModelPickerStatus,
  ModelSkeleton,
} from "./model-picker.panel"

type ModelPickerProps = {
  models: ModelOption[]
  /** The "More models" submenu: older versions or ones to compare. */
  moreModels?: ModelOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** The current model's name while the list has not arrived ("Opus 5.5"); without it, the trigger says "Model". */
  valueLabel?: string
  effort?: ModelEffort
  defaultEffort?: ModelEffort
  onEffortChange?: (effort: ModelEffort) => void
  status?: ModelPickerStatus
  /** What went wrong, in the error's "Details". */
  errorDetails?: React.ReactNode
  onRetry?: () => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** While a sent message is edited: only shows the model, without opening. */
  readOnly?: boolean
  /** By default the effort hides when the composer is up to 480px wide; this forces it. */
  showEffort?: boolean
  /** Phone: a 36px trigger with 14px text. */
  touch?: boolean
  presentation?: React.ComponentProps<typeof Popover>["presentation"]
  className?: string
}

type TriggerProps = {
  name: string
  effort: ModelEffort
  status: ModelPickerStatus
  showEffort?: boolean
}

function TriggerLabel({ name, effort, status, showEffort }: TriggerProps) {
  if (status === "error")
    return (
      <>
        <IconAlertCircle aria-hidden="true" className="size-3.5" />
        Models unavailable
      </>
    )
  return (
    <>
      {name}
      <span
        className={cn(
          "text-faint-foreground group-hover/model:text-muted-foreground group-data-open/model:text-muted-foreground",
          showEffort === undefined && "@max-[30rem]/composer:hidden",
          showEffort === false && "hidden",
        )}
      >
        · {effortLabel(effort)}
      </span>
    </>
  )
}

const trigger =
  "group/model h-7 gap-1 rounded-lg px-1.5 text-[13px] font-normal text-muted-foreground has-[>svg]:px-1.5 hover:bg-accent hover:text-foreground data-open:bg-state-active data-open:text-foreground"

type PickerStateInput = Pick<
  ModelPickerProps,
  | "models"
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "effort"
  | "defaultEffort"
  | "onEffortChange"
  | "open"
  | "defaultOpen"
  | "onOpenChange"
  | "valueLabel"
> & { moreModels: ModelOption[] }

/* With no choice, the first model in the list counts, and it may not have arrived yet. */
function usePickerState(input: PickerStateInput) {
  const all = [...input.models, ...input.moreModels]
  const [chosen, setChosen] = useControllableState({
    value: input.value,
    defaultValue: input.defaultValue ?? "",
    onChange: input.onValueChange,
  })
  const [level, setLevel] = useControllableState<ModelEffort>({
    value: input.effort,
    defaultValue: input.defaultEffort ?? "medium",
    onChange: input.onEffortChange,
  })
  const [open, setOpen] = useControllableState({
    value: input.open,
    defaultValue: input.defaultOpen ?? false,
    onChange: input.onOpenChange,
  })
  const { announce, region } = useAnnouncer()
  const current = input.value ?? (chosen || input.models[0]?.value || "")
  const nameOf = (value: string) =>
    all.find((model) => model.value === value)?.name
  const pick = (next: string) => {
    setChosen(next)
    setOpen(false)
    announce(`Model: ${nameOf(next) ?? next}`)
  }
  const changeEffort = (next: ModelEffort) => {
    setLevel(next)
    announce(`${effortLabel(next)} reasoning`)
  }
  const step = (event: React.KeyboardEvent) => {
    const delta = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
    if (!delta || open) return
    event.preventDefault()
    const index = efforts.findIndex((option) => option.value === level)
    const next =
      efforts[Math.max(0, Math.min(efforts.length - 1, index + delta))]
    if (next && next.value !== level) changeEffort(next.value)
  }
  return {
    current,
    name: nameOf(current) ?? input.valueLabel ?? "Model",
    level,
    open,
    setOpen,
    region,
    pick,
    changeEffort,
    step,
  }
}

const noModels: ModelOption[] = []

function markedOption(panel: HTMLElement | null) {
  return (
    panel?.querySelector<HTMLElement>(
      '[role="option"][aria-selected="true"]',
    ) ??
    panel?.querySelector<HTMLElement>(
      '[role="option"]:not([aria-disabled="true"])',
    ) ??
    panel
  )
}

/* Try again leaves the screen: while loading, focus goes to the panel, then to the checked option or the new Try again. */
function useModelRetryFocus(status: ModelPickerStatus, onRetry?: () => void) {
  const panel = React.useRef<HTMLDivElement>(null)
  const retryButton = React.useRef<HTMLButtonElement>(null)
  const arm = useRetryFocus(status, {
    container: panel,
    target: (now) => {
      if (now === "error") return retryButton.current
      return now === "ready" ? markedOption(panel.current) : panel.current
    },
    settled: (now) => now !== "loading",
  })
  const retry =
    onRetry &&
    (() => {
      arm()
      onRetry()
    })
  return { panel, retryButton, retry }
}

/* The trigger shows the model and the effort; ← and → change the effort without opening.
   Picking a model closes it; changing the effort does not. */
function ModelPicker({
  models,
  moreModels = noModels,
  status = "ready",
  errorDetails,
  onRetry,
  readOnly,
  showEffort,
  touch,
  presentation,
  className,
  ...controls
}: ModelPickerProps) {
  const state = usePickerState({ models, moreModels, ...controls })
  const focus = useModelRetryFocus(status, onRetry)
  const effortText = effortLabel(state.level)
  const title = `Model ${state.name} · ${effortText.toLowerCase()} reasoning`
  if (readOnly)
    return (
      <span
        data-slot="model-picker"
        data-readonly=""
        title={title}
        className={cn(
          "inline-flex h-7 items-center gap-1 px-1.5 text-[13px] text-muted-foreground",
          touch && "h-9 text-sm",
          className,
        )}
      >
        {state.name} · {effortText}
      </span>
    )
  const failed = status === "error"
  return (
    <Popover
      open={state.open}
      onOpenChange={(next) => state.setOpen(next)}
      presentation={presentation}
    >
      <PopoverTrigger
        render={<Button variant="ghost" size="sm" data-slot="model-picker" />}
        aria-label={
          failed
            ? "Model and reasoning: models unavailable"
            : `Model and reasoning: ${state.name}, ${effortText.toLowerCase()}`
        }
        title={failed ? undefined : title}
        onKeyDown={state.step}
        data-status={status}
        className={cn(
          trigger,
          touch && "h-9 text-sm",
          failed &&
            "text-status-danger-text hover:text-status-danger-text data-open:text-status-danger-text",
          className,
        )}
      >
        <TriggerLabel
          name={state.name}
          effort={state.level}
          status={status}
          showEffort={showEffort}
        />
        <IconChevronDown
          aria-hidden="true"
          className={cn("size-3", !failed && "text-faint-foreground")}
        />
      </PopoverTrigger>
      <PopoverContent
        ref={focus.panel}
        side="top"
        align="start"
        sideOffset={6}
        aria-label="Model and reasoning"
        className={cn(menuPanel, "w-72 gap-0")}
      >
        <div aria-hidden="true" className={sheetGrabber} />
        {status === "loading" && <ModelSkeleton />}
        {status === "ready" && (
          <ModelChooser
            models={models}
            moreModels={moreModels}
            value={state.current}
            onPick={state.pick}
          />
        )}
        {failed ? (
          <ModelError
            errorDetails={errorDetails}
            retryRef={focus.retryButton}
            onRetry={focus.retry}
          />
        ) : (
          <EffortControl value={state.level} onChange={state.changeEffort} />
        )}
      </PopoverContent>
      {state.region}
    </Popover>
  )
}

export type { ModelEffort, ModelOption, ModelPickerProps, ModelPickerStatus }
export { ModelPicker }
