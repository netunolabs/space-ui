"use client"

import {
  Waterfall,
  WaterfallBar,
  WaterfallCell,
  type WaterfallDataItem,
  WaterfallRow,
  WaterfallRowHeader,
} from "@ui-sdk/react/waterfall"
import { cn } from "cn"
import * as React from "react"

type TimingTone = "neutral" | "info" | "success" | "warning" | "danger"

type TimingMark = {
  /** Unique in its lane: the waterfall finds the step's row and bar by it. */
  readonly id: string
  readonly label: string
  /** When the step ended, on the lane's clock. Its bar starts at the mark before it. */
  readonly at: number
  readonly tone?: TimingTone
}

type TimingLane = {
  readonly id: string
  readonly label: string
  readonly marks: readonly TimingMark[]
  /** A line under the lane's name, such as the clock it uses. */
  readonly description?: React.ReactNode
  readonly emptyLabel?: React.ReactNode
}

/** A step's start and length, formatted like the times on the right. */
type TimingStepTimes = { readonly start: string; readonly duration: string }

type TimingWaterfallProps = Omit<React.ComponentProps<"div">, "children"> & {
  lanes: readonly TimingLane[]
  /** The least end of the scale: a later mark stretches it. Without it, the latest mark. */
  total?: number
  unit?: string
  formatValue?: (value: number) => string
  totalLabel?: string
  emptyLabel?: React.ReactNode
  /** What screen readers hear for each bar. Without it, "Starts at 0 ms, lasts 120 ms". */
  getBarLabel?: (mark: TimingMark, times: TimingStepTimes) => string
}

const tones: Record<TimingTone, string> = {
  neutral: "bg-faint-foreground",
  info: "bg-status-info",
  success: "bg-status-success",
  warning: "bg-status-warning",
  danger: "bg-status-danger",
}

/* Every row takes the columns of the root, so the bars of all lanes line up and a long time widens them together. */
const line = "col-span-full grid grid-cols-subgrid"

/* An outline with a gap, because the text starts at the very edge of the row. */
const focusRing =
  "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

type Step = WaterfallDataItem & { readonly mark: TimingMark }

/* Each bar runs from the mark before to this one: it shows how long the step took. */
function stepsOf(marks: readonly TimingMark[]): Step[] {
  const sorted = [...marks].sort((a, b) => a.at - b.at)
  return sorted.map((mark, index) => {
    const start = index === 0 ? 0 : (sorted[index - 1]?.at ?? 0)
    return {
      value: mark.id,
      label: mark.label,
      start,
      duration: Math.max(0, mark.at - start),
      mark,
    }
  })
}

type LaneProps = {
  lane: TimingLane
  range: [number, number]
  format: (value: number) => string
  emptyLabel?: React.ReactNode
  getBarLabel?: TimingWaterfallProps["getBarLabel"]
}

function StepRow({
  step,
  format,
}: {
  step: Step
  format: (value: number) => string
}) {
  const { mark } = step
  const tone = tones[mark.tone ?? "info"]
  return (
    <WaterfallRow
      value={step.value}
      title={`${mark.label}: ${format(mark.at)} (+${format(step.duration)})`}
      className={cn(line, "items-center", focusRing)}
    >
      <WaterfallRowHeader
        className={cn(focusRing, "truncate text-muted-foreground")}
      >
        {mark.label}
      </WaterfallRowHeader>
      <WaterfallBar
        className={cn(focusRing, "relative h-2 rounded-full bg-foreground/6")}
      >
        <span
          data-slot="timing-waterfall-bar"
          className={cn(
            "absolute inset-y-0 start-(--waterfall-start) w-(--waterfall-size) min-w-0.5 rounded-full",
            tone,
          )}
        />
        <span
          className={cn(
            "absolute start-[calc(var(--waterfall-start)_+_var(--waterfall-size))] top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-background rtl:translate-x-1/2",
            tone,
          )}
        />
      </WaterfallBar>
      <WaterfallCell
        className={cn(
          focusRing,
          "text-right font-mono text-[11px] whitespace-nowrap text-muted-foreground tabular-nums",
        )}
      >
        {format(mark.at)}
      </WaterfallCell>
    </WaterfallRow>
  )
}

function Lane({ lane, range, format, emptyLabel, getBarLabel }: LaneProps) {
  const titleId = React.useId()
  const descriptionId = React.useId()
  const steps = stepsOf(lane.marks)
  const getItemLabel =
    getBarLabel &&
    ((item: WaterfallDataItem, times: TimingStepTimes) => {
      const step = steps.find((candidate) => candidate.value === item.value)
      return step ? getBarLabel(step.mark, times) : ""
    })
  return (
    <div data-slot="timing-waterfall-lane" className={cn(line, "gap-y-1.5")}>
      <div className="col-span-full">
        <p id={titleId} className="text-xs font-medium text-foreground">
          {lane.label}
        </p>
        {lane.description && (
          <p id={descriptionId} className="text-[11px] text-faint-foreground">
            {lane.description}
          </p>
        )}
      </div>
      {steps.length === 0 ? (
        <p className="col-span-full rounded-md border border-dashed px-2 py-3 text-center text-[11px] text-faint-foreground">
          {lane.emptyLabel ?? emptyLabel}
        </p>
      ) : (
        <Waterfall
          items={steps}
          range={range}
          value={null}
          format={format}
          getBarLabel={getItemLabel}
          aria-labelledby={titleId}
          aria-describedby={lane.description ? descriptionId : undefined}
          className={cn(line, "gap-y-1.5 text-xs")}
        >
          {steps.map((step) => (
            <StepRow key={step.value} step={step} format={format} />
          ))}
        </Waterfall>
      )}
    </div>
  )
}

function TimingWaterfall({
  lanes,
  total,
  unit = "ms",
  formatValue,
  totalLabel = "Total",
  emptyLabel = "No timings yet",
  getBarLabel,
  className,
  ...props
}: TimingWaterfallProps) {
  const format =
    formatValue ?? ((value: number) => `${Math.round(value)} ${unit}`)
  const scale = Math.max(
    total ?? 0,
    ...lanes.flatMap((lane) => lane.marks.map((mark) => mark.at)),
  )
  const range = React.useMemo<[number, number]>(() => [0, scale], [scale])
  return (
    <div
      data-slot="timing-waterfall"
      className={cn(
        "grid min-w-0 grid-cols-[minmax(0,min(6.5rem,33%))_minmax(0,1fr)_minmax(min(4rem,20%),max-content)] gap-x-2 gap-y-4",
        className,
      )}
      {...props}
    >
      {lanes.length === 0 ? (
        <p
          data-slot="timing-waterfall-empty"
          className="col-span-full py-6 text-center text-xs text-faint-foreground"
        >
          {emptyLabel}
        </p>
      ) : (
        lanes.map((lane) => (
          <Lane
            key={lane.id}
            lane={lane}
            range={range}
            format={format}
            emptyLabel={emptyLabel}
            getBarLabel={getBarLabel}
          />
        ))
      )}
      {total !== undefined && (
        <p
          data-slot="timing-waterfall-total"
          className={cn(line, "items-center border-t pt-2 text-xs font-medium")}
        >
          <span>{totalLabel}</span>
          <span aria-hidden="true" />
          <span className="text-right font-mono text-[11px] whitespace-nowrap tabular-nums">
            {format(total)}
          </span>
        </p>
      )}
    </div>
  )
}

export type {
  TimingLane,
  TimingMark,
  TimingStepTimes,
  TimingTone,
  TimingWaterfallProps,
}
export { TimingWaterfall }
