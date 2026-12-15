import { Fragment } from "react"

// Os textos dos guias são dados simples: o que vem entre crases vira `<code>`.
export function RichText({ text }: { text: string }) {
  let offset = 0
  const parts = text.split(/(`[^`]+`)/).filter((part) => part !== "")
  return parts.map((part) => {
    const key = offset
    offset += part.length
    return part.length > 1 && part.startsWith("`") && part.endsWith("`") ? (
      <code key={key}>{part.slice(1, -1)}</code>
    ) : (
      <Fragment key={key}>{part}</Fragment>
    )
  })
}
