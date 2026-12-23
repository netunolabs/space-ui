"use client"

import * as React from "react"

/* The object is the key: a component and its translation meet on the same `defineText`, with no names to keep unique. */
type KitText<T extends object = object> = { readonly defaults: T }

type KitTranslation = { readonly text: KitText; readonly values: object }

/* The fixed words of a component, in English. A text that depends on a value is a function. */
function defineText<T extends object>(defaults: T): KitText<T> {
  return { defaults }
}

/* A translation can be partial: what it leaves out stays in English. */
function translate<T extends object>(
  text: KitText<T>,
  values: Partial<NoInfer<T>>,
): KitTranslation {
  return { text, values }
}

const KitTextContext = React.createContext<ReadonlyMap<KitText, object>>(
  new Map(),
)

type KitTextProviderProps = {
  /** One `translate(text, values)` per component. Keep the list outside the render. */
  texts: readonly KitTranslation[]
  children?: React.ReactNode
}

/* An explicit `undefined` would leave the component with no text. */
const defined = (values: object) =>
  Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== undefined),
  )

/* Nested, each provider adds to the ones around it. */
function KitTextProvider({ texts, children }: KitTextProviderProps) {
  const outer = React.useContext(KitTextContext)
  const value = React.useMemo(() => {
    const merged = new Map(outer)
    for (const { text, values } of texts)
      merged.set(text, {
        ...text.defaults,
        ...merged.get(text),
        ...defined(values),
      })
    return merged
  }, [outer, texts])
  return <KitTextContext value={value}>{children}</KitTextContext>
}

/* The words a component shows: the app's, or the English ones outside a provider. */
function useKitText<T extends object>(text: KitText<T>) {
  const values = React.useContext(KitTextContext).get(text)
  return (values ?? text.defaults) as T
}

export type { KitText, KitTextProviderProps, KitTranslation }
export { defineText, KitTextProvider, translate, useKitText }
