"use client"

import {
  IconAlertTriangle,
  IconArrowUp,
  IconDownload,
  IconMicrophone,
  IconPlayerStopFilled,
  IconRefresh,
  IconX,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { Spinner } from "./activity-motion"
import { useAnnouncer } from "./announcer"
import { useChange } from "./chat-hooks"
import { Duration } from "./chat-time"
import { useComposer } from "./composer"
import { keepEditorFocus, useComposerEscape } from "./composer.hooks"
import { oneLineTip } from "./composer.parts"
import { IconAction } from "./icon-action"
import { Waveform } from "./voice-recorder.wave"

type VoiceButtonStatus = "idle" | "unsupported" | "warning"

type VoiceButtonProps = {
  status?: VoiceButtonStatus
  /** The notice about the last dictation, shown in the badge and the tooltip. */
  warning?: string
  /** On mobile, with an empty draft, the microphone is the main button (primary color, 40px). */
  primary?: boolean
  touch?: boolean
  onStart?: () => void
  /** Right-click or Shift+F10: the microphone preferences. */
  onPreferences?: () => void
  className?: string
}

function voiceHint(status: VoiceButtonStatus, warning: string, menu: boolean) {
  if (status === "unsupported")
    return "The browser doesn't allow the microphone here"
  if (status === "warning") return warning
  return menu ? "Dictate · right-click to choose the microphone" : "Dictate"
}

/* MicPreferences sets `data-open` on the wrapper: with the panel open, the tooltip doesn't open over it. */
function useHintBesidePanel() {
  const button = React.useRef<HTMLButtonElement>(null)
  const [open, setOpen] = React.useState(false)
  const change = (next: boolean, details: { cancel: () => void }) => {
    const panel = button.current?.closest(
      '[data-slot="mic-preferences-anchor"][data-open]',
    )
    if (next && panel) return details.cancel()
    setOpen(next)
  }
  return { button, open, change, close: () => setOpen(false) }
}

function VoiceButton({
  status = "idle",
  warning = "We heard nothing in the last dictation. Check the microphone",
  primary,
  touch,
  onStart,
  onPreferences,
  className,
}: VoiceButtonProps) {
  const unsupported = status === "unsupported"
  const tip = useHintBesidePanel()
  const openPreferences = (event: React.SyntheticEvent) => {
    tip.close()
    if (!onPreferences || unsupported) return
    event.preventDefault()
    onPreferences()
  }
  return (
    <Tooltip delay={400} open={tip.open} onOpenChange={tip.change}>
      <TooltipTrigger
        render={
          <Button
            ref={tip.button}
            variant={primary ? "default" : "quiet"}
            size={touch ? "icon-lg" : "icon-sm"}
            data-slot="voice-button"
          />
        }
        aria-label="Dictate"
        aria-disabled={unsupported || undefined}
        data-status={status}
        onMouseDown={keepEditorFocus}
        onClick={() => {
          if (!unsupported) onStart?.()
        }}
        onContextMenu={openPreferences}
        onKeyDown={(event) => {
          if (event.key === "F10" && event.shiftKey) openPreferences(event)
        }}
        className={cn(
          "relative",
          touch ? "rounded-[10px]" : "rounded-lg",
          unsupported &&
            "cursor-default hover:bg-transparent hover:text-icon [&>svg]:opacity-50",
          className,
        )}
      >
        <IconMicrophone
          aria-hidden="true"
          stroke={1.75}
          className={touch ? "size-5" : "size-4"}
        />
        {status === "warning" && (
          <span className="absolute right-px bottom-px grid size-3.5 place-items-center rounded-full bg-background">
            <IconAlertTriangle
              aria-hidden="true"
              className="size-2.5 text-status-warning-text"
            />
          </span>
        )}
      </TooltipTrigger>
      <TooltipContent side="top" align="end" className={oneLineTip}>
        {voiceHint(status, warning, Boolean(onPreferences))}
      </TooltipContent>
    </Tooltip>
  )
}

type BarButtonProps = {
  label: string
  hint: string
  busy?: boolean
  disabled?: boolean
  tone: "raised" | "primary"
  onPress?: () => void
  children: React.ReactNode
  buttonRef?: React.Ref<HTMLButtonElement>
}

function BarButton({
  label,
  hint,
  busy,
  disabled,
  tone,
  onPress,
  children,
  buttonRef,
}: BarButtonProps) {
  const blocked = busy || disabled
  return (
    <Tooltip delay={400}>
      <TooltipTrigger
        render={
          <Button
            ref={buttonRef}
            size="icon-sm"
            variant={tone === "raised" ? "raised" : "default"}
          />
        }
        aria-label={label}
        aria-disabled={blocked || undefined}
        aria-busy={busy || undefined}
        onMouseDown={keepEditorFocus}
        onClick={() => {
          if (!blocked) onPress?.()
        }}
        className={cn(
          "rounded-md",
          disabled && "cursor-default [&>svg]:opacity-50",
          disabled && tone === "primary" && "opacity-50 hover:bg-primary",
        )}
      >
        {busy ? <Spinner /> : children}
      </TooltipTrigger>
      <TooltipContent side="top" align="end" className={oneLineTip}>
        {hint}
      </TooltipContent>
    </Tooltip>
  )
}

type RecordingState = "recording" | "transcribing" | "sending"

type RecordingBarProps = {
  /** Recording, transcribing to the draft, or transcribing to send right away. */
  state?: RecordingState
  levels: number[]
  /** Seconds since the recording started. */
  elapsed: number
  onCancel?: () => void
  /** Stops and puts the text in the draft. */
  onStop?: () => void
  onSend?: () => void
  /** Moves focus to stop when the bar mounts. `false` leaves it alone: a bar that mounts already recording (restored state, demo). */
  autoFocus?: boolean
  className?: string
}

const MIN_SECONDS = 1

/* Inside the Composer, its live region speaks; on its own, the bar has one, which starts empty. */
function useRecordingStatus(text: string) {
  const composer = useComposer()
  const own = useAnnouncer()
  const announce = React.useEffectEvent(() =>
    (composer?.announce ?? own.announce)(text),
  )
  React.useEffect(() => announce(), [text])
  return composer ? null : own.region
}

/* Covers the action row (the parent is `relative`). Mounts with focus on stop; when transcribing, focus inside the bar moves to cancel. */
function RecordingBar({
  state = "recording",
  levels,
  elapsed,
  onCancel,
  onStop,
  onSend,
  autoFocus = true,
  className,
}: RecordingBarProps) {
  const bar = React.useRef<HTMLFieldSetElement>(null)
  const stopRef = React.useRef<HTMLButtonElement>(null)
  const cancelRef = React.useRef<HTMLButtonElement>(null)
  const recording = state === "recording"
  useComposerEscape(bar, onCancel)
  const region = useRecordingStatus(recording ? "Recording" : "Transcribing")
  const focusFor = (live: boolean) =>
    (live ? stopRef : cancelRef).current?.focus()
  const focusOnMount = React.useEffectEvent(() => {
    if (autoFocus) focusFor(recording)
  })
  React.useEffect(() => focusOnMount(), [])
  useChange(recording, (live) => {
    if (bar.current?.contains(document.activeElement)) focusFor(live)
  })
  const finish = (next?: () => void) => () => {
    if (elapsed >= MIN_SECONDS) return next?.()
    toast("Recording too short (minimum 1 s)")
    onCancel?.()
  }
  return (
    <fieldset
      ref={bar}
      aria-label="Recording"
      data-slot="recording-bar"
      data-state={state}
      className={cn(
        "absolute inset-0 z-10 m-0 flex min-w-0 items-center gap-2 rounded-b-xl border-0 bg-background px-2 py-1.5 animate-rise reduced-motion:animate-none",
        className,
      )}
    >
      <IconAction
        ref={cancelRef}
        label={recording ? "Cancel recording" : "Cancel transcription"}
        icon={IconX}
        shortcut="Escape"
        side="top"
        onMouseDown={keepEditorFocus}
        onClick={onCancel}
        className="size-8 rounded-full"
      />
      <Waveform levels={levels} frozen={!recording} />
      <Duration
        seconds={elapsed}
        format="clock"
        className="min-w-7.5 text-right text-xs text-muted-foreground"
      />
      {region}
      <BarButton
        buttonRef={stopRef}
        tone="raised"
        label={
          state === "transcribing"
            ? "Transcribing to the draft"
            : "Stop and put in the draft"
        }
        hint="Put in the draft"
        busy={state === "transcribing"}
        disabled={state === "sending"}
        onPress={finish(onStop)}
      >
        <IconPlayerStopFilled aria-hidden="true" className="size-3.5" />
      </BarButton>
      <BarButton
        tone="primary"
        label={state === "sending" ? "Transcribing to send" : "Send"}
        hint="Send"
        busy={state === "sending"}
        disabled={state === "transcribing"}
        onPress={finish(onSend)}
      >
        <IconArrowUp aria-hidden="true" stroke={2} className="size-4" />
      </BarButton>
    </fieldset>
  )
}

type TranscriptionErrorProps = {
  /** Why it failed, after "Couldn't transcribe": "unstable network". */
  reason?: string
  onRetry?: () => void
  onDownload?: () => void
  onDiscard?: () => void
  className?: string
}

/* Sits above the editor with the recording kept: try again, download the audio or discard. */
function TranscriptionError({
  reason,
  onRetry,
  onDownload,
  onDiscard,
  className,
}: TranscriptionErrorProps) {
  return (
    <div
      role="alert"
      data-slot="transcription-error"
      className={cn(
        "mx-2 mt-2 flex items-center gap-2 rounded-[10px] bg-surface-recessed py-1 pr-1 pl-2.5 text-[13px] text-muted-foreground",
        className,
      )}
    >
      <IconMicrophone aria-hidden="true" className="size-3.5 shrink-0" />
      <span className="min-w-0 flex-1 truncate">
        Couldn't transcribe{reason ? ` · ${reason}` : ""}
      </span>
      {onRetry && (
        <Button variant="raised" size="compact" onClick={onRetry}>
          <IconRefresh aria-hidden="true" />
          Try again
        </Button>
      )}
      {onDownload && (
        <IconAction
          label="Download the audio"
          icon={IconDownload}
          onClick={onDownload}
        />
      )}
      {onDiscard && (
        <IconAction
          label="Discard the recording"
          icon={IconX}
          onClick={onDiscard}
          className="-ml-1"
        />
      )}
    </div>
  )
}

export type { WaveformProps } from "./voice-recorder.wave"
export type {
  RecordingBarProps,
  RecordingState,
  TranscriptionErrorProps,
  VoiceButtonProps,
  VoiceButtonStatus,
}
export { RecordingBar, TranscriptionError, VoiceButton, Waveform }
