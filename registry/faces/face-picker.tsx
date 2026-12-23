"use client"

import { useFieldControl } from "@ui-sdk/react/field"
import { cn } from "cn"
import * as React from "react"

import { Field, FieldLabel } from "@/components/ui/field"
import { RadioGroup, RadioOption } from "@/components/ui/radio-group"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

import {
  FACE_STYLES,
  Face,
  type FaceLook,
  type FaceRecipe,
  type FaceState,
  type FaceStyle,
  type FaceText,
  faceLooks,
  faceText,
} from "./face"
import { faceSamples } from "./face-recipe.samples"

const PREVIEW_COUNT = 4

type FacePickerValue = { style: FaceStyle; look: FaceLook }

type FacePickerProps = Omit<
  React.ComponentProps<typeof RadioGroup<FaceStyle>>,
  "value" | "defaultValue" | "onValueChange" | "children"
> & {
  value: FacePickerValue
  onValueChange: (value: FacePickerValue) => void
  /** The patterns on offer, in this order. */
  styles?: readonly FaceStyle[]
  /** The state the still preview faces show, such as `wait`. */
  state?: FaceState
  /** Image URLs for the `painting` look; without them that look isn't offered. */
  paintings?: readonly string[]
  /** Every text in the picker, for translation. */
  getLabel?: FaceText
}

/* Another pattern keeps the look when it has it, so a workspace on Black stays on Black. */
function lookFor(
  style: FaceStyle,
  look: FaceLook,
  paintings?: readonly string[],
) {
  const looks = faceLooks(style, paintings)
  return looks.includes(look) ? look : looks[0]
}

const sampleCache = new Map<FaceStyle, readonly FaceRecipe[]>()

function samplesOf(style: FaceStyle) {
  let samples = sampleCache.get(style)
  if (!samples) {
    samples = faceSamples(style)
    sampleCache.set(style, samples)
  }
  return samples
}

const inLook = (recipe: FaceRecipe, look: FaceLook, painting?: string) =>
  ({ ...recipe, look, painting: painting ? 0 : undefined }) as FaceRecipe

type OptionProps = {
  style: FaceStyle
  value: FacePickerValue
  onValueChange: (value: FacePickerValue) => void
  state: FaceState
  paintings?: readonly string[]
  label: FaceText
}

function PickerOption({
  style,
  value,
  onValueChange,
  state,
  paintings,
  label,
}: OptionProps) {
  const aboutId = React.useId()
  const checked = style === value.style
  const look = checked ? value.look : lookFor(style, value.look, paintings)
  const painting = look === "painting" ? paintings?.[0] : undefined
  const samples = samplesOf(style)
  const looks = faceLooks(style, paintings)
  return (
    <div
      data-slot="face-picker-option"
      data-checked={checked || undefined}
      className="grid rounded-xl transition-colors data-checked:bg-state-active"
    >
      <RadioOption
        value={style}
        aria-label={label("style", style)}
        aria-describedby={aboutId}
        className="flex-wrap items-center gap-x-3 gap-y-2 rounded-xl px-3 py-2.5 data-checked:bg-transparent data-checked:hover:bg-transparent"
      >
        <span className="grid min-w-40 flex-1 gap-0.5">
          <span className="font-medium">{label("style", style)}</span>
          <span
            id={aboutId}
            className="text-xs leading-4 text-muted-foreground"
          >
            {label("about", style)}
          </span>
        </span>
        <span className="flex gap-1.5">
          {samples.slice(0, PREVIEW_COUNT).map((sample) => (
            <Face
              key={sample.seed}
              recipe={inLook(sample, look, painting)}
              size={32}
              state={state}
              painting={painting}
              still
            />
          ))}
        </span>
      </RadioOption>
      {checked && looks.length > 1 && (
        /* Its own Field: inside the app's Field, the looks would take that label and id. */
        <Field className="mr-3 mb-3 ml-10 w-auto max-w-[calc(100%-3.25rem)]">
          <FieldLabel className="sr-only">
            {`${label("style", style)}: ${label("look")}`}
          </FieldLabel>
          <SegmentedControl<FaceLook>
            value={value.look}
            onValueChange={(next) =>
              next && onValueChange({ style, look: next })
            }
            className="max-w-full overflow-x-auto"
          >
            {looks.map((option) => (
              <SegmentedControlItem key={option} value={option}>
                <Face
                  recipe={inLook(samples[0], option, paintings?.[0])}
                  size={20}
                  painting={option === "painting" ? paintings?.[0] : undefined}
                  still
                />
                {label("look", option)}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </Field>
      )}
    </div>
  )
}

/* The workspace's pattern: each option shows four of its faces, and the chosen one offers its looks. */
function FacePicker({
  value,
  onValueChange,
  styles = FACE_STYLES,
  state = "idle",
  paintings,
  getLabel = faceText,
  className,
  ...props
}: FacePickerProps) {
  /* An `aria-label` wins over the label of the Field around it: the default name stays out there. */
  const inField = useFieldControl() !== null
  return (
    <RadioGroup<FaceStyle>
      data-slot="face-picker"
      aria-label={inField ? undefined : getLabel("style")}
      value={value.style}
      onValueChange={(style) =>
        style &&
        onValueChange({ style, look: lookFor(style, value.look, paintings) })
      }
      className={cn("gap-1", className)}
      {...props}
    >
      {styles.map((style) => (
        <PickerOption
          key={style}
          style={style}
          value={value}
          onValueChange={onValueChange}
          state={state}
          paintings={paintings}
          label={getLabel}
        />
      ))}
    </RadioGroup>
  )
}

export type { FacePickerProps, FacePickerValue }
export { FacePicker }
