"use client"

import {
  IconBulb,
  IconCheck,
  IconFlask,
  IconPencil,
  IconRefresh,
  IconTextSize,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Checkbox } from "@/components/ui/checkbox"
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIcon,
  MenuTrigger,
} from "@/components/ui/menu"

import { Skeleton } from "./activity-motion"
import { useRetryFocus } from "./chat-hooks"
import { IconAction } from "./icon-action"
import { StatusLabel } from "./status-label"

type CreativeRedo = "shorter" | "angle"

type CreativeVariation = {
  id: string
  /** "A", "B", "C". */
  label: string
  /** "emotion" becomes "Angle: emotion". */
  angle?: string
  image?: { src: string; alt: string }
  headline: string
  text: string
  cta?: string
  /** The excerpts that change between variations: Compare lights up each one. */
  changes?: string[]
  generating?: boolean
  inTest?: boolean
}

const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

function Marked({ text, changes }: { text: string; changes?: string[] }) {
  const marks = changes?.filter(Boolean)
  if (!marks?.length) return text
  const parts = text.split(new RegExp(`(${marks.map(escapeRegExp).join("|")})`))
  return parts.map((part, index) =>
    marks.includes(part) ? (
      <mark
        key={index}
        className="rounded-[3px] bg-status-warning/24 text-foreground ring-1 ring-status-warning/24"
      >
        {part}
      </mark>
    ) : (
      part
    ),
  )
}

type CreativeVariationColumnProps = {
  variation: CreativeVariation
  selected: boolean
  compare: boolean
  limits: { headline: number; text: number }
  checkboxRef: (node: HTMLElement | null) => void
  onSelect: (selected: boolean) => void
  onMove: (step: number) => void
  onRedo?: (redo: CreativeRedo) => void
  onHeadlineChange?: (headline: string) => void
}

function Headline({
  variation,
  draft,
  compare,
  onDraft,
  onDone,
}: Pick<CreativeVariationColumnProps, "variation" | "compare"> & {
  draft: string | null
  onDraft: (draft: string) => void
  onDone: (commit: boolean, restoreFocus: boolean) => void
}) {
  if (draft === null)
    return (
      <p className="text-sm leading-5 font-medium">
        <Marked
          text={variation.headline}
          changes={compare ? variation.changes : undefined}
        />
      </p>
    )
  return (
    <textarea
      // biome-ignore lint/a11y/noAutofocus: the field only exists after the click on Edit headline
      autoFocus
      rows={1}
      value={draft}
      aria-label={`Variation ${variation.label} headline`}
      className="field-sizing-content w-full resize-none rounded-xs bg-transparent text-sm leading-5 font-medium outline-2 outline-offset-2 outline-ring"
      onChange={(event) => onDraft(event.target.value)}
      onBlur={() => onDone(true, false)}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== "Escape") return
        event.preventDefault()
        onDone(event.key === "Enter", true)
      }}
    />
  )
}

function Counts({
  headline,
  text,
  limits,
}: {
  headline: number
  text: number
  limits: CreativeVariationColumnProps["limits"]
}) {
  const over = headline > limits.headline
  return (
    <p className="text-[11px] leading-[14px] text-faint-foreground tabular-nums">
      <span className={cn(over && "text-status-danger-text")}>
        Headline {headline}/{limits.headline}
        {over && <span className="sr-only">, over the limit</span>}
      </span>
      {" · "}
      <span className={cn(text > limits.text && "text-status-danger-text")}>
        Text {text}/{limits.text}
      </span>
    </p>
  )
}

function ColumnTools({
  variation,
  selected,
  checkboxRef,
  onSelect,
  onMove,
  onRedo,
  editRef,
  onEdit,
}: Omit<
  CreativeVariationColumnProps,
  "compare" | "limits" | "onHeadlineChange"
> & {
  editRef: React.Ref<HTMLButtonElement>
  onEdit: () => void
}) {
  const { label } = variation
  return (
    <div className="mt-auto -mr-1 -mb-1 -ml-0.5 flex items-center gap-0.5">
      {/* biome-ignore lint/a11y/noLabelWithoutControl: the ui-sdk Checkbox is the control */}
      <label className="inline-flex h-7 items-center gap-1.5 pr-1.5 pl-0.5 text-[13px] text-muted-foreground">
        <Checkbox
          ref={checkboxRef}
          variant="neutral"
          checked={selected}
          onCheckedChange={(checked) => onSelect(checked === true)}
          onKeyDown={(event) => {
            const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
            if (!step) return
            event.preventDefault()
            onMove(step)
          }}
        />
        Select<span className="sr-only"> variation {label}</span>
      </label>
      <Menu onAction={(value) => onRedo?.(value as CreativeRedo)}>
        <MenuTrigger
          render={
            <IconAction
              label={`Redo variation ${label}`}
              tooltip="Redo this one"
              icon={IconRefresh}
              className="ml-auto"
            />
          }
        />
        <MenuContent align="end" side="top">
          <MenuItem value="shorter">
            <MenuItemIcon>
              <IconTextSize />
            </MenuItemIcon>
            Shorter
          </MenuItem>
          <MenuItem value="angle">
            <MenuItemIcon>
              <IconBulb />
            </MenuItemIcon>
            Another angle
          </MenuItem>
        </MenuContent>
      </Menu>
      <IconAction
        ref={editRef}
        label={`Edit the headline of variation ${label}`}
        tooltip="Edit headline"
        icon={IconPencil}
        onClick={onEdit}
      />
    </div>
  )
}

function ColumnTop({
  variation,
  selected,
}: Pick<CreativeVariationColumnProps, "variation" | "selected">) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center gap-0.5 rounded-sm bg-surface-recessed px-1.5 text-xs font-medium in-data-selected:bg-foreground in-data-selected:text-background">
        {selected && (
          <IconCheck aria-hidden="true" stroke={2.5} className="size-3" />
        )}
        {variation.label}
      </span>
      {variation.angle && (
        <span className="truncate text-xs text-muted-foreground">
          Angle: {variation.angle}
        </span>
      )}
      {variation.inTest && (
        <StatusLabel
          tone="info"
          mark={IconFlask}
          className="ml-auto px-[7px] text-xs font-normal"
        >
          In the test
        </StatusLabel>
      )}
    </div>
  )
}

function CreativeVariationColumn({
  variation,
  selected,
  compare,
  limits,
  ...props
}: CreativeVariationColumnProps) {
  const [draft, setDraft] = React.useState<string | null>(null)
  const editRef = React.useRef<HTMLButtonElement>(null)
  const { label, generating } = variation
  /* Redo leaves with the menu while it generates: focus goes to the column itself. */
  const box = React.useRef<HTMLFieldSetElement>(null)
  const armRedo = useRetryFocus(Boolean(generating), { container: box })
  const state = generating ? ", generating" : selected ? ", selected" : ""
  const editing = React.useRef(false)
  const edit = () => {
    editing.current = true
    setDraft(variation.headline)
  }
  /* Enter and Esc return focus to the pencil, and the blur this causes must not save again. */
  const done = (commit: boolean, restoreFocus: boolean) => {
    if (!editing.current) return
    editing.current = false
    if (commit && draft !== null && draft !== variation.headline)
      props.onHeadlineChange?.(draft)
    setDraft(null)
    if (restoreFocus) editRef.current?.focus()
  }
  return (
    <fieldset
      ref={box}
      tabIndex={-1}
      aria-label={`Variation ${label}${state}`}
      aria-busy={generating || undefined}
      data-selected={(selected && !generating) || undefined}
      className="flex min-w-0 flex-col gap-2 p-3 outline-none transition-colors data-selected:bg-foreground/3 reduced-motion:transition-none"
    >
      <ColumnTop variation={variation} selected={selected && !generating} />
      {generating ? (
        <div aria-hidden="true" className="flex flex-col gap-2">
          <Skeleton
            variant="shimmer"
            className="aspect-square h-auto w-full rounded-lg"
          />
          {["w-[70%]", "w-full", "w-[85%]", "w-2/5"].map((width) => (
            <Skeleton
              key={width}
              variant="shimmer"
              className={cn("h-3", width)}
            />
          ))}
        </div>
      ) : (
        <>
          {variation.image && (
            <img
              src={variation.image.src}
              alt={variation.image.alt}
              className="aspect-square w-full rounded-lg object-cover"
            />
          )}
          <Headline
            variation={variation}
            draft={draft}
            compare={compare}
            onDraft={setDraft}
            onDone={done}
          />
          <p className="line-clamp-4 min-h-[72px] text-[13px] leading-[18px] text-muted-foreground">
            <Marked
              text={variation.text}
              changes={compare ? variation.changes : undefined}
            />
          </p>
          {variation.cta && (
            <span className="inline-flex h-6 items-center self-start rounded-md border px-2 text-xs">
              {variation.cta}
            </span>
          )}
          <Counts
            headline={(draft ?? variation.headline).length}
            text={variation.text.length}
            limits={limits}
          />
          <ColumnTools
            variation={variation}
            selected={selected}
            editRef={editRef}
            onEdit={edit}
            {...props}
            onRedo={(redo) => {
              armRedo()
              props.onRedo?.(redo)
            }}
          />
        </>
      )}
    </fieldset>
  )
}

export type { CreativeRedo, CreativeVariation, CreativeVariationColumnProps }
export { CreativeVariationColumn }
