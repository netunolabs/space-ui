"use client"

import {
  IconAlertCircle,
  IconChevronRight,
  IconPlayerPauseFilled,
  IconPlayerPlayFilled,
} from "@tabler/icons-react"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { ShineText } from "./activity-motion"
import { AudioWaveform, type AudioWaveformProps } from "./audio-attachment.chip"
import { formatClock, formatNumber } from "./chat-format"
import { useChange } from "./chat-hooks"
import { textLink } from "./chat-prose"
import { IconAction } from "./icon-action"

const SPEEDS = [1, 1.5, 2] as const
const SEEK_STEP = 5

type AudioSpeed = (typeof SPEEDS)[number]

type AudioTranscriptLine = {
  /** In seconds, from the start of the audio. */
  start: number
  text: string
}

type AudioAttachmentHandle = {
  /** Takes the audio to a point, such as the "at 0:18" the agent quotes. */
  seek: (seconds: number, options?: { play?: boolean }) => void
}

type AudioAttachmentProps = Omit<
  React.ComponentProps<"div">,
  "children" | "ref"
> &
  Pick<AudioWaveformProps, "peaks"> & {
    ref?: React.Ref<AudioAttachmentHandle>
    src?: string
    /** In seconds, the duration measured on upload. */
    duration: number
    /** The text alternative of the audio, in passages with the time of each one. */
    transcript?: AudioTranscriptLine[]
    transcribing?: boolean
    transcriptOpen?: boolean
    defaultTranscriptOpen?: boolean
    onTranscriptOpenChange?: (open: boolean) => void
    defaultSpeed?: AudioSpeed
  }

function usePlayer(
  duration: number,
  defaultSpeed: AudioSpeed,
  playable: boolean,
) {
  const audio = React.useRef<HTMLAudioElement>(null)
  const [time, setTime] = React.useState(0)
  const [playing, setPlaying] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const [speed, setSpeed] = React.useState<AudioSpeed>(defaultSpeed)

  React.useEffect(() => {
    if (audio.current) audio.current.playbackRate = speed
  }, [speed])
  /* An error before hydration doesn't reach onError: the player checks when it mounts. */
  React.useEffect(() => {
    if (audio.current?.error) setFailed(true)
  }, [])

  const seek = (seconds: number) => {
    const next = Math.min(duration, Math.max(0, seconds))
    if (failed || !Number.isFinite(next)) return
    setTime(next)
    if (audio.current) audio.current.currentTime = next
  }
  /* Without a file, the browser's play() fires the play event and the button would pretend to play. */
  const play = () => {
    const element = audio.current
    if (!element || !playable) return
    element.playbackRate = speed
    element.play().catch(() => setPlaying(false))
  }
  const toggle = () => (playing ? audio.current?.pause() : play())
  const cycleSpeed = () =>
    setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])

  const events = {
    ref: audio,
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
    onEnded: () => setPlaying(false),
    onTimeUpdate: () => setTime(audio.current?.currentTime ?? 0),
    onLoadStart: () => setFailed(false),
    onError: () => {
      setPlaying(false)
      setFailed(true)
    },
  }
  return {
    time,
    playing,
    failed,
    speed,
    seek,
    play,
    toggle,
    cycleSpeed,
    events,
  }
}

type Player = ReturnType<typeof usePlayer>

const seekKeys: Record<string, (time: number, duration: number) => number> = {
  ArrowRight: (time) => time + SEEK_STEP,
  ArrowLeft: (time) => time - SEEK_STEP,
  Home: () => 0,
  End: (_, duration) => duration,
}

function Track({
  player,
  duration,
  peaks,
}: Pick<AudioAttachmentProps, "duration" | "peaks"> & { player: Player }) {
  const { failed } = player
  const seekTo = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    player.seek(((event.clientX - box.left) / box.width) * duration)
  }
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === " ") player.toggle()
    else if (seekKeys[event.key])
      player.seek(seekKeys[event.key](player.time, duration))
    else return
    event.preventDefault()
  }
  return (
    <div
      role="slider"
      tabIndex={failed ? undefined : 0}
      aria-label="Audio position"
      aria-disabled={failed || undefined}
      aria-valuemin={0}
      aria-valuemax={Math.round(duration)}
      aria-valuenow={Math.round(player.time)}
      aria-valuetext={`${formatClock(player.time)} of ${formatClock(duration)}`}
      className="min-w-0 flex-1 cursor-pointer touch-none rounded-sm outline-ring focus-visible:outline-2 focus-visible:outline-offset-2 aria-disabled:cursor-default"
      onKeyDown={onKeyDown}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        seekTo(event)
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId))
          seekTo(event)
      }}
    >
      <AudioWaveform
        peaks={peaks}
        progress={duration ? player.time / duration : 0}
      />
    </div>
  )
}

function Transcript({
  lines,
  player,
  ...props
}: Pick<
  AudioAttachmentProps,
  "transcriptOpen" | "defaultTranscriptOpen" | "onTranscriptOpenChange"
> & { lines: AudioTranscriptLine[]; player: Player }) {
  const started = player.playing || player.time > 0
  const current = started
    ? lines.findLastIndex((line) => line.start <= player.time)
    : -1
  return (
    <Collapsible
      open={props.transcriptOpen}
      defaultOpen={props.defaultTranscriptOpen}
      onOpenChange={(open) => props.onTranscriptOpenChange?.(open)}
      className="contents"
    >
      <CollapsibleTrigger className="mt-1.5 inline-flex h-5 items-center gap-0.5 rounded-sm px-0.5 text-xs text-muted-foreground outline-ring hover:text-foreground focus-visible:outline-2 data-open:[&>svg]:rotate-90">
        <IconChevronRight
          aria-hidden="true"
          stroke={1.75}
          className="size-3 transition-transform duration-150 reduced-motion:transition-none"
        />
        Transcript
      </CollapsibleTrigger>
      <CollapsiblePanel className="mt-1 grid w-80 max-w-full gap-0.5">
        {lines.map((line, index) => (
          <button
            key={`${line.start}-${index}`}
            type="button"
            disabled={player.failed}
            aria-current={index === current || undefined}
            className="grid grid-cols-[30px_minmax(0,1fr)] gap-1.5 rounded-sm px-1 py-0.5 text-left text-[13px] leading-[18px] text-muted-foreground outline-ring enabled:hover:bg-accent focus-visible:outline-2 aria-current:text-foreground"
            onClick={() => {
              player.seek(line.start)
              player.play()
            }}
          >
            <span className="text-xs text-faint-foreground tabular-nums">
              {formatClock(line.start)}
            </span>
            <span>{line.text}</span>
          </button>
        ))}
      </CollapsiblePanel>
    </Collapsible>
  )
}

/* Audio that didn't load swaps the time and the speed for a visible notice; the disabled Play says why. */
function PlayerEnd({ player, duration }: { player: Player; duration: number }) {
  if (player.failed)
    return (
      <span className="inline-flex items-center gap-1 pr-1 text-xs whitespace-nowrap text-status-danger-text">
        <IconAlertCircle aria-hidden="true" stroke={1.75} className="size-3" />
        Didn't load
      </span>
    )
  return (
    <>
      <span
        aria-hidden="true"
        className="text-xs whitespace-nowrap text-muted-foreground tabular-nums"
      >
        {formatClock(player.time)} / {formatClock(duration)}
      </span>
      <Button
        variant="ghost"
        size="xs"
        className="h-5 min-w-8 rounded-sm bg-surface-recessed px-1 text-muted-foreground tabular-nums hover:bg-state-active"
        onClick={player.cycleSpeed}
      >
        <span className="sr-only">Speed</span>
        {`${formatNumber(player.speed)}x`}
      </Button>
    </>
  )
}

/* An error midway takes the speed, the bar and the lines out of Tab: the focus that was on them goes to Play, which says why. */
function useFailureFocus(failed: boolean) {
  const box = React.useRef<HTMLDivElement>(null)
  const toggle = React.useRef<HTMLButtonElement>(null)
  const from = React.useRef<Element | null>(null)
  useChange(failed, (now) => {
    const was = from.current
    from.current = null
    if (!now || !was || was === toggle.current) return
    if (!was.isConnected || was.matches(":disabled, [aria-disabled=true]"))
      toggle.current?.focus()
  })
  const noteFocus = () => {
    const active = document.activeElement
    from.current = active && box.current?.contains(active) ? active : null
  }
  return { box, toggle, noteFocus }
}

function offReason(failed: boolean, src?: string) {
  if (failed) return "The audio couldn't load"
  if (!src) return "The audio is not available yet"
  return undefined
}

/* The audio in a sent message: player, speed and the transcript, which is the text alternative. */
function AudioAttachment({
  ref,
  src,
  duration,
  peaks,
  transcript,
  transcribing,
  transcriptOpen,
  defaultTranscriptOpen,
  onTranscriptOpenChange,
  defaultSpeed = 1,
  className,
  ...props
}: AudioAttachmentProps) {
  const player = usePlayer(duration, defaultSpeed, Boolean(src))
  const focus = useFailureFocus(player.failed)
  React.useImperativeHandle(ref, () => ({
    seek: (seconds, options) => {
      player.seek(seconds)
      if (options?.play) player.play()
    },
  }))
  return (
    <div
      ref={focus.box}
      data-slot="audio-attachment"
      className={cn("flex min-w-0 flex-col items-start", className)}
      {...props}
    >
      <audio
        src={src}
        preload="metadata"
        className="hidden"
        {...player.events}
        onError={() => {
          focus.noteFocus()
          player.events.onError()
        }}
      />
      <div className="flex h-9 w-80 max-w-full items-center gap-2 rounded-lg border bg-background pr-1.5 pl-1">
        <IconAction
          ref={focus.toggle}
          size="xs"
          label={player.playing ? "Pause audio" : "Play audio"}
          icon={player.playing ? IconPlayerPauseFilled : IconPlayerPlayFilled}
          className="text-foreground"
          iconClassName="size-3.5"
          disabledReason={offReason(player.failed, src)}
          onClick={player.toggle}
        />
        <Track player={player} duration={duration} peaks={peaks} />
        <PlayerEnd player={player} duration={duration} />
      </div>
      {transcript?.length ? (
        <Transcript
          lines={transcript}
          player={player}
          transcriptOpen={transcriptOpen}
          defaultTranscriptOpen={defaultTranscriptOpen}
          onTranscriptOpenChange={onTranscriptOpenChange}
        />
      ) : (
        transcribing && (
          <p role="status" className="mt-1.5 text-xs">
            <ShineText>Transcribing…</ShineText>
          </p>
        )
      )}
    </div>
  )
}

type AudioTimeLinkProps = Omit<
  React.ComponentProps<"button">,
  "children" | "onClick"
> & {
  seconds: number
  onSeek: (seconds: number) => void
}

/* The time the agent quotes in the reply ("at 0:18"): takes the player to it. */
function AudioTimeLink({
  seconds,
  onSeek,
  className,
  ...props
}: AudioTimeLinkProps) {
  return (
    <button
      type="button"
      className={cn(textLink, "tabular-nums", className)}
      onClick={() => onSeek(seconds)}
      {...props}
    >
      <span className="sr-only">Listen from</span>
      {formatClock(seconds)}
    </button>
  )
}

export type {
  AudioChipProps,
  AudioChipStatus,
  AudioLimitNoticeProps,
  AudioWaveformProps,
} from "./audio-attachment.chip"
export { AudioChip, AudioLimitNotice } from "./audio-attachment.chip"
export type {
  AudioAttachmentHandle,
  AudioAttachmentProps,
  AudioSpeed,
  AudioTimeLinkProps,
  AudioTranscriptLine,
}
export { AudioAttachment, AudioTimeLink }
