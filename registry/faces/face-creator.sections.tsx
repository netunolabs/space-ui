"use client"

import { IconArrowBackUp, IconArrowsShuffle } from "@tabler/icons-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

import {
  FACE_STATES,
  Face,
  type FaceHue,
  type FaceRecipe,
  type FaceState,
  type FaceStyle,
  type FaceText,
  faceLooks,
} from "./face"
import {
  paintingUrl,
  partOptions,
  partValue,
  withLook,
  withPart,
} from "./face-creator.model"
import {
  CreatorSection,
  FaceOption,
  LockToggle,
  OptionGrid,
} from "./face-creator.parts"
import { RuneGrid } from "./face-creator.runes"
import { faceHueVar } from "./face-frame"

type Creator = {
  value: FaceRecipe
  change: (next: FaceRecipe) => void
  label: FaceText
  paintings?: readonly string[]
  locks: readonly string[]
  toggleLock: (key: string) => void
}

const CreatorContext = React.createContext<Creator | null>(null)

function useCreator() {
  const creator = React.useContext(CreatorContext)
  if (!creator) throw new Error("A creator section must be inside FaceCreator.")
  return creator
}

function PartLock({ part }: { part: string }) {
  const { label, locks, toggleLock } = useCreator()
  return (
    <LockToggle
      name={label("lock", part)}
      hint={label("lock")}
      locked={locks.includes(part)}
      onToggle={() => toggleLock(part)}
    />
  )
}

function PartSection({ part }: { part: string }) {
  const { value, change, label, paintings } = useCreator()
  const current = partValue(value, part)
  const name = label(part)
  return (
    <CreatorSection title={name} actions={<PartLock part={part} />}>
      {(titleId) =>
        value.style === "runes" ? (
          <RuneGrid
            aria-labelledby={titleId}
            value={value}
            label={label}
            onPick={change}
          />
        ) : (
          <OptionGrid aria-labelledby={titleId}>
            {partOptions(value, part).map((option) => {
              const recipe = withPart(value, part, option)
              return (
                <FaceOption
                  key={String(option)}
                  recipe={recipe}
                  name={`${name}: ${label(part, option)}`}
                  caption={label(part, option)}
                  pressed={current === option}
                  painting={paintingUrl(recipe, paintings)}
                  onPress={() => change(recipe)}
                />
              )
            })}
          </OptionGrid>
        )
      }
    </CreatorSection>
  )
}

function ColorSection({ hues }: { hues: readonly FaceHue[] }) {
  const { value, change, label } = useCreator()
  const name = label("color")
  return (
    <CreatorSection title={name} actions={<PartLock part="color" />}>
      {(titleId) => (
        <OptionGrid aria-labelledby={titleId} className="flex flex-wrap">
          {hues.map((hue) => (
            <button
              key={hue}
              type="button"
              aria-label={`${name}: ${label("color", hue)}`}
              aria-pressed={value.color === hue}
              onClick={() => change({ ...value, color: hue })}
              className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border pr-3 pl-2 text-sm transition-colors outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring aria-pressed:border-foreground aria-pressed:inset-ring-1 aria-pressed:inset-ring-foreground"
            >
              <span
                aria-hidden="true"
                className="size-5 rounded-md"
                style={{ background: faceHueVar(hue) }}
              />
              {label("color", hue)}
            </button>
          ))}
        </OptionGrid>
      )}
    </CreatorSection>
  )
}

function LookSection() {
  const { value, change, label, paintings } = useCreator()
  const name = label("look")
  return (
    <CreatorSection title={name}>
      {(titleId) => (
        <OptionGrid aria-labelledby={titleId}>
          {faceLooks(value.style, paintings).map((look) => {
            const recipe = withLook(value, look)
            return (
              <FaceOption
                key={look}
                recipe={recipe}
                name={`${name}: ${label("look", look)}`}
                caption={label("look", look)}
                pressed={value.look === look}
                painting={paintingUrl(recipe, paintings)}
                onPress={() => change(recipe)}
              />
            )
          })}
        </OptionGrid>
      )}
    </CreatorSection>
  )
}

function PaintingSection() {
  const { value, change, label, paintings } = useCreator()
  const name = label("painting")
  return (
    <CreatorSection title={name}>
      {(titleId) => (
        <OptionGrid aria-labelledby={titleId}>
          {paintings?.map((url, index) => (
            <FaceOption
              key={url}
              recipe={{ ...value, painting: index }}
              name={`${name}: ${label("painting", index)}`}
              caption={label("painting", index)}
              pressed={(value.painting ?? 0) === index}
              painting={url}
              onPress={() => change({ ...value, painting: index })}
            />
          ))}
        </OptionGrid>
      )}
    </CreatorSection>
  )
}

type PatternSectionProps = {
  styles: readonly FaceStyle[]
  targetOf: (style: FaceStyle) => FaceRecipe
  onSwitch: (style: FaceStyle) => void
}

function PatternSection({ styles, targetOf, onSwitch }: PatternSectionProps) {
  const { value, label, paintings } = useCreator()
  const name = label("style")
  return (
    <CreatorSection title={name}>
      {(titleId) => (
        <OptionGrid aria-labelledby={titleId}>
          {styles.map((style) => {
            const recipe = style === value.style ? value : targetOf(style)
            return (
              <FaceOption
                key={style}
                recipe={recipe}
                name={`${name}: ${label("style", style)}`}
                caption={label("style", style)}
                pressed={style === value.style}
                painting={paintingUrl(recipe, paintings)}
                onPress={() => onSwitch(style)}
              />
            )
          })}
        </OptionGrid>
      )}
    </CreatorSection>
  )
}

type SuggestionSectionProps = {
  suggestions: readonly { key: string; recipe: FaceRecipe }[]
  canUndo: boolean
  onShuffle: () => void
  onUndo: () => void
}

function SuggestionSection({
  suggestions,
  canUndo,
  onShuffle,
  onUndo,
}: SuggestionSectionProps) {
  const { change, label, paintings } = useCreator()
  const actions = (
    <>
      <Button
        variant="ghost"
        size="sm"
        disabled={!canUndo}
        focusableWhenDisabled
        onClick={onUndo}
      >
        <IconArrowBackUp aria-hidden="true" stroke={1.75} />
        {label("undo")}
      </Button>
      <Button variant="outline" size="sm" onClick={onShuffle}>
        <IconArrowsShuffle aria-hidden="true" stroke={1.75} />
        {label("shuffle")}
      </Button>
    </>
  )
  return (
    <CreatorSection title={label("suggestions")} actions={actions}>
      {(titleId) => (
        <OptionGrid aria-labelledby={titleId}>
          {suggestions.map(({ key, recipe }, index) => (
            <FaceOption
              key={key}
              recipe={recipe}
              name={`${label("suggestion")} ${index + 1}`}
              painting={paintingUrl(recipe, paintings)}
              onPress={() => change(recipe)}
            />
          ))}
        </OptionGrid>
      )}
    </CreatorSection>
  )
}

type PreviewProps = {
  state: FaceState
  onStateChange: (state: FaceState) => void
}

function Preview({ state, onStateChange }: PreviewProps) {
  const { value, label, paintings } = useCreator()
  return (
    <div
      data-slot="face-creator-preview"
      className="flex flex-wrap items-start gap-4 @3xl:sticky @3xl:top-4 @3xl:grid"
    >
      <Face
        recipe={value}
        size={96}
        state={state}
        painting={paintingUrl(value, paintings)}
      />
      <SegmentedControl<FaceState>
        size="compact"
        aria-label={label("state")}
        value={state}
        onValueChange={(next) => next && onStateChange(next)}
        className="min-w-48 flex-1 flex-wrap data-[orientation=horizontal]:h-auto"
      >
        {FACE_STATES.map((option) => (
          <SegmentedControlItem key={option} value={option} className="h-7">
            {label("state", option)}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </div>
  )
}

export type { Creator }
export {
  ColorSection,
  CreatorContext,
  LookSection,
  PaintingSection,
  PartSection,
  PatternSection,
  Preview,
  SuggestionSection,
}
