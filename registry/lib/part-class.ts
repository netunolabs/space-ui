import { cn } from "cn"

// In ui-sdk a part's `className` can be a function of the state, and `cn` only takes strings.
type PartClassName<S> = string | ((state: S) => string | undefined) | undefined

function partClass<S>(base: string, className: PartClassName<S>) {
  return typeof className === "function"
    ? (state: S) => cn(base, className(state))
    : cn(base, className)
}

export type { PartClassName }
export { partClass }
