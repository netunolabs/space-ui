import { useSearchParams } from "react-router"

export type Audience = "human" | "agent"

const PARAM = "view"

export function useAudience(): [Audience, (next: Audience) => void] {
  const [params, setParams] = useSearchParams()
  const audience: Audience = params.get(PARAM) === "agent" ? "agent" : "human"
  const setAudience = (next: Audience) => {
    setParams(
      (current) => {
        const updated = new URLSearchParams(current)
        if (next === "agent") updated.set(PARAM, next)
        else updated.delete(PARAM)
        return updated
      },
      { replace: true },
    )
  }
  return [audience, setAudience]
}
