"use client"

import * as React from "react"

import { FACE_PARTS, type FaceRecipe, type FaceText } from "./face"
import { OptionGrid } from "./face-creator.parts"
import { RuneGlyph } from "./rune-face"

type RuneGridProps = {
  "aria-labelledby": string
  value: FaceRecipe
  label: FaceText
  onPick: (recipe: FaceRecipe) => void
}

/* All the signs at once, in a box that scrolls: it opens on the chosen one without scrolling the page. */
function RuneGrid({ value, label, onPick, ...props }: RuneGridProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const box = ref.current
    const chosen = box?.querySelector<HTMLElement>("[aria-pressed=true]")
    if (box && chosen)
      box.scrollTop =
        chosen.offsetTop - (box.clientHeight - chosen.offsetHeight) / 2
  }, [])
  if (value.style !== "runes") return null
  const name = label("sign")
  return (
    <div
      ref={ref}
      data-slot="face-creator-runes"
      className="relative max-h-68 overflow-y-auto rounded-xl bg-muted p-2"
    >
      <OptionGrid
        className="grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-1 @max-lg:grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] @max-lg:gap-1"
        {...props}
      >
        {FACE_PARTS.runes.sign.map((sign) => (
          <button
            key={sign}
            type="button"
            aria-label={`${name}: ${label("sign", sign)}`}
            aria-pressed={value.sign === sign}
            onClick={() => onPick({ ...value, sign })}
            className="aspect-square cursor-pointer rounded-lg p-1.5 text-foreground transition-colors outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring aria-pressed:bg-foreground aria-pressed:text-background"
          >
            <RuneGlyph sign={sign} />
          </button>
        ))}
      </OptionGrid>
    </div>
  )
}

export { RuneGrid }
