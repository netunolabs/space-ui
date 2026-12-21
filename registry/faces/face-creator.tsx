"use client"

import { cn } from "cn"
import * as React from "react"

import {
  FACE_HUES,
  FACE_STYLES,
  type FaceHue,
  type FaceRecipe,
  type FaceState,
  type FaceStyle,
  type FaceText,
  faceText,
} from "./face"
import {
  HISTORY_LIMIT,
  sameRecipe,
  suggestionsFor,
  switchTarget,
  visibleParts,
} from "./face-creator.model"
import {
  ColorSection,
  type Creator,
  CreatorContext,
  LookSection,
  PaintingSection,
  PartSection,
  PatternSection,
  Preview,
  SuggestionSection,
} from "./face-creator.sections"

type FaceCreatorProps = Omit<
  React.ComponentProps<"div">,
  "children" | "defaultValue" | "onChange"
> & {
  value: FaceRecipe
  onValueChange: (recipe: FaceRecipe) => void
  /** The patterns on offer; with more than one, a row of them switches the pattern and keeps the color. */
  styles?: readonly FaceStyle[]
  /** The colors on offer, as swatches and for the suggestions. */
  hues?: readonly FaceHue[]
  /** Image URLs for the `painting` look; without them that look isn't offered. */
  paintings?: readonly string[]
  /** Rolls the suggestions, such as the agent's name: the same seed shows the same ones. */
  seed?: string
  /** Every text in the creator, for translation. */
  getLabel?: FaceText
}

/* A `value` the creator didn't send, such as another agent's face, starts afresh: Undo never writes one face into another. */
function useHistory(
  value: FaceRecipe,
  onValueChange: (r: FaceRecipe) => void,
  onOutsideChange: () => void,
) {
  const [history, setHistory] = React.useState<readonly FaceRecipe[]>([])
  const [seen, setSeen] = React.useState(value)
  const [sent, setSent] = React.useState(value)
  if (!sameRecipe(value, seen)) {
    setSeen(value)
    if (!sameRecipe(value, sent)) {
      setSent(value)
      setHistory([])
      onOutsideChange()
    }
  }
  const send = (next: FaceRecipe) => {
    setSent(next)
    onValueChange(next)
  }
  const change = (next: FaceRecipe) => {
    if (sameRecipe(next, value)) return
    setHistory((past) => [...past, value].slice(-HISTORY_LIMIT))
    send(next)
  }
  const undo = () => {
    const last = history.at(-1)
    if (!last) return
    setHistory((past) => past.slice(0, -1))
    send(last)
  }
  return { change, undo, canUndo: history.length > 0 }
}

/* Builds a face from its parts. Controlled: each pick calls `onValueChange` with a whole recipe, and Undo walks back the last 40. */
function FaceCreator({
  value,
  onValueChange,
  styles = FACE_STYLES,
  hues = FACE_HUES,
  paintings,
  seed = "",
  getLabel = faceText,
  className,
  ...props
}: FaceCreatorProps) {
  const [locks, setLocks] = React.useState<readonly string[]>([])
  const [draw, setDraw] = React.useState(0)
  const [state, setState] = React.useState<FaceState>("idle")
  const [cache, setCache] = React.useState<
    Partial<Record<FaceStyle, FaceRecipe>>
  >({})
  const { change, undo, canUndo } = useHistory(value, onValueChange, () => {
    setLocks([])
    setDraw(0)
    setCache({})
  })

  const targetOf = (style: FaceStyle) =>
    switchTarget({ value, style, cached: cache[style], seed, hues })
  const switchTo = (style: FaceStyle) => {
    if (style === value.style) return
    setCache((saved) => ({ ...saved, [value.style]: value }))
    setLocks([])
    change(targetOf(style))
  }
  const toggleLock = (key: string) =>
    setLocks((held) =>
      held.includes(key) ? held.filter((k) => k !== key) : [...held, key],
    )
  const creator: Creator = {
    value,
    change,
    label: getLabel,
    paintings,
    locks,
    toggleLock,
  }
  const suggestions = React.useMemo(
    () => suggestionsFor({ value, seed, draw, locks, hues }),
    [value, seed, draw, locks, hues],
  )
  const painted = value.look === "painting" && !!paintings?.length

  return (
    <CreatorContext.Provider value={creator}>
      <div
        data-slot="face-creator"
        data-style={value.style}
        className={cn("@container w-full", className)}
        {...props}
      >
        <div className="grid gap-8 @3xl:grid-cols-[14rem_minmax(0,1fr)] @3xl:items-start @3xl:gap-12">
          <Preview state={state} onStateChange={setState} />
          <div className="grid min-w-0 gap-7">
            {(styles.length > 1 || !styles.includes(value.style)) && (
              <PatternSection
                styles={styles}
                targetOf={targetOf}
                onSwitch={switchTo}
              />
            )}
            <SuggestionSection
              suggestions={suggestions}
              canUndo={canUndo}
              onShuffle={() => setDraw((count) => count + 1)}
              onUndo={undo}
            />
            {visibleParts(value).map((part) => (
              <PartSection key={`${value.style}.${part}`} part={part} />
            ))}
            <ColorSection hues={hues} />
            <LookSection />
            {painted && <PaintingSection />}
          </div>
        </div>
      </div>
    </CreatorContext.Provider>
  )
}

export type { FaceCreatorProps }
export { FaceCreator }
