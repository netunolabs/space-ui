"use client"

import { IconArrowsDiff, IconFlask } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { useAnnouncer } from "./announcer"
import { formatCount } from "./chat-format"
import { type StateUpdate, useControllableState } from "./chat-hooks"
import {
  type CreativeRedo,
  type CreativeVariation,
  CreativeVariationColumn,
} from "./creative-variations.column"
import { IconBox } from "./icon-box"

type CreativeTest = {
  summary: React.ReactNode
  actionLabel?: string
  onAction?: () => void
}

type CreativeVariationsProps = Omit<React.ComponentProps<"div">, "children"> & {
  variations: CreativeVariation[]
  selected?: string[]
  defaultSelected?: string[]
  onSelectedChange?: (ids: string[]) => void
  compare?: boolean
  defaultCompare?: boolean
  onCompareChange?: (compare: boolean) => void
  /** The Meta Ads limits: 40 in the headline and 125 in the text. */
  headlineLimit?: number
  textLimit?: number
  onRedo?: (variation: CreativeVariation, redo: CreativeRedo) => void
  onRedoAll?: () => void
  onHeadlineChange?: (variation: CreativeVariation, headline: string) => void
  onCreateTest?: (ids: string[]) => void
  /** After sending, the footer becomes the test summary. */
  test?: CreativeTest
}

const none: string[] = []

function selectHint(count: number) {
  if (count <= 2) return "Select both to test"
  if (count === 3) return "Select 2 or 3 to test"
  return `Select 2 to ${count} to test`
}

const busyIds = (variations: CreativeVariation[]) =>
  new Set(variations.filter((v) => v.generating).map((v) => v.id))

function useReadyAnnouncement(variations: CreativeVariation[]) {
  const { announce, region } = useAnnouncer()
  const generating = React.useRef(busyIds(variations))
  React.useEffect(() => {
    const busy = busyIds(variations)
    const ready = variations.filter(
      (v) => generating.current.has(v.id) && !busy.has(v.id),
    )
    if (ready.length)
      announce(ready.map((v) => `Variation ${v.label} ready`).join(". "))
    generating.current = busy
  }, [variations, announce])
  return region
}

function TestSummary({ summary, actionLabel, onAction }: CreativeTest) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px] leading-[18px]">
      <IconBox icon={IconFlask} />
      <span className="min-w-0">{summary}</span>
      {onAction && (
        <Button
          variant="quiet"
          size="compact"
          className="ml-auto font-normal"
          onClick={onAction}
        >
          {actionLabel ?? "View the test"}
        </Button>
      )}
    </div>
  )
}

function Footer({
  count,
  selected,
  compare,
  onCompare,
  onCreateTest,
  onRedoAll,
}: Pick<CreativeVariationsProps, "onCreateTest" | "onRedoAll"> & {
  count: number
  selected: string[]
  compare: boolean
  onCompare: () => void
}) {
  const ready = selected.length >= 2
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <Button
        size="compact"
        className="font-normal"
        disabled={!ready}
        focusableWhenDisabled
        onClick={() => onCreateTest?.(selected)}
      >
        {ready
          ? `${formatCount(selected.length, "selected", "selected")} · Create A/B test`
          : selectHint(count)}
      </Button>
      <Button
        variant="quiet"
        size="compact"
        className="font-normal"
        onClick={onRedoAll}
      >
        Redo all
      </Button>
      <Button
        variant="quiet"
        size="compact"
        aria-pressed={compare}
        className="ml-auto font-normal aria-pressed:bg-state-active aria-pressed:text-foreground"
        onClick={onCompare}
      >
        <IconArrowsDiff aria-hidden="true" stroke={1.75} />
        Compare
      </Button>
    </div>
  )
}

function useSelection(
  variations: CreativeVariation[],
  setSelected: (next: StateUpdate<string[]>) => void,
) {
  const boxes = React.useRef(new Map<string, HTMLElement>())
  const select = (id: string, on: boolean) =>
    setSelected((selected) => {
      const next = on
        ? [...selected, id]
        : selected.filter((item) => item !== id)
      return variations.filter((v) => next.includes(v.id)).map((v) => v.id)
    })
  const move = (index: number, step: number) => {
    const order = [
      ...variations.slice(index + 1),
      ...variations.slice(0, index),
    ]
    const target = (step > 0 ? order : order.reverse()).find(
      (v) => !v.generating,
    )
    if (target) boxes.current.get(target.id)?.focus()
  }
  const register = (id: string) => (node: HTMLElement | null) => {
    if (node) boxes.current.set(id, node)
    else boxes.current.delete(id)
  }
  return { select, move, register }
}

/* Side by side from a 640px container up; below that, one column under the other. */
function CreativeVariations({
  variations,
  selected: selectedProp,
  defaultSelected = none,
  onSelectedChange,
  compare: compareProp,
  defaultCompare = false,
  onCompareChange,
  headlineLimit = 40,
  textLimit = 125,
  onRedo,
  onRedoAll,
  onHeadlineChange,
  onCreateTest,
  test,
  className,
  style,
  ...props
}: CreativeVariationsProps) {
  const [selected, setSelected] = useControllableState({
    value: selectedProp,
    defaultValue: defaultSelected,
    onChange: onSelectedChange,
  })
  const [compare, setCompare] = useControllableState({
    value: compareProp,
    defaultValue: defaultCompare,
    onChange: onCompareChange,
  })
  const announcer = useReadyAnnouncement(variations)
  const { select, move, register } = useSelection(variations, setSelected)
  const limits = { headline: headlineLimit, text: textLimit }
  const testable = variations
    .filter((v) => !v.generating && selected.includes(v.id))
    .map((v) => v.id)

  return (
    <div
      data-slot="creative-variations"
      className={cn("@container min-w-0 text-sm", className)}
      style={{ "--cols": variations.length, ...style } as React.CSSProperties}
      {...props}
    >
      <div className="grid grid-cols-1 divide-y divide-border overflow-hidden rounded-xl border @min-[640px]:grid-cols-[repeat(var(--cols),minmax(0,1fr))] @min-[640px]:divide-x @min-[640px]:divide-y-0">
        {variations.map((variation, index) => (
          <CreativeVariationColumn
            key={variation.id}
            variation={variation}
            selected={selected.includes(variation.id)}
            compare={compare}
            limits={limits}
            checkboxRef={register(variation.id)}
            onSelect={(on) => select(variation.id, on)}
            onMove={(step) => move(index, step)}
            onRedo={(redo) => onRedo?.(variation, redo)}
            onHeadlineChange={(headline) =>
              onHeadlineChange?.(variation, headline)
            }
          />
        ))}
      </div>
      {test ? (
        <TestSummary {...test} />
      ) : (
        <Footer
          count={variations.length}
          selected={testable}
          compare={compare}
          onCompare={() => setCompare(!compare)}
          onCreateTest={onCreateTest}
          onRedoAll={onRedoAll}
        />
      )}
      {announcer}
    </div>
  )
}

export type {
  CreativeRedo,
  CreativeTest,
  CreativeVariation,
  CreativeVariationsProps,
}
export { CreativeVariations }
