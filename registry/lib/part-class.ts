import { cn } from "cn"

// No ui-sdk o `className` de uma parte pode ser função do estado, e o `cn` só aceita strings.
type PartClassName<S> = string | ((state: S) => string | undefined) | undefined

function partClass<S>(base: string, className: PartClassName<S>) {
  return typeof className === "function"
    ? (state: S) => cn(base, className(state))
    : cn(base, className)
}

export type { PartClassName }
export { partClass }
