function* cssRules(list: CSSRuleList): Generator<CSSRule> {
  for (const rule of Array.from(list)) {
    yield rule
    if ("cssRules" in rule) yield* cssRules((rule as CSSGroupingRule).cssRules)
  }
}

function* pageRules(): Generator<CSSRule> {
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList
    try {
      rules = sheet.cssRules
    } catch {
      continue
    }
    yield* cssRules(rules)
  }
}

/* Fora do `\:` de um nome de classe escapado, como em `aria-disabled\:hover\:bg-transparent`. */
const HOVER = /(?<!\\):hover/
const HOVERS = new RegExp(HOVER, "g")

/* Evento sintético não liga o `:hover` do CSS: as regras trocam o `:hover` por `[data-hover]`,
   com a mesma especificidade, enquanto `run` lê o estilo. */
async function withHover<T>(
  element: Element,
  run: () => T | Promise<T>,
): Promise<T> {
  const changed: [CSSStyleRule, string][] = []
  for (const rule of pageRules()) {
    if (!(rule instanceof CSSStyleRule) || !HOVER.test(rule.selectorText))
      continue
    changed.push([rule, rule.selectorText])
    rule.selectorText = rule.selectorText.replace(HOVERS, "[data-hover]")
  }
  element.setAttribute("data-hover", "")
  try {
    return await run()
  } finally {
    element.removeAttribute("data-hover")
    for (const [rule, selector] of changed) rule.selectorText = selector
  }
}

const REDUCE = /prefers-reduced-motion:\s*reduce/
const COARSE = /pointer:\s*coarse/

/* O navegador do teste não emula a mídia: as regras `@media` que casam com `query` valem para tudo enquanto `run` lê o estilo. */
async function withMedia<T>(
  query: RegExp,
  run: () => T | Promise<T>,
): Promise<T> {
  const changed: [CSSMediaRule, string][] = []
  for (const rule of pageRules()) {
    if (!(rule instanceof CSSMediaRule) || !query.test(rule.media.mediaText))
      continue
    changed.push([rule, rule.media.mediaText])
    rule.media.mediaText = "all"
  }
  try {
    return await run()
  } finally {
    for (const [rule, media] of changed) rule.media.mediaText = media
  }
}

const withReducedMotion = <T>(run: () => T | Promise<T>) =>
  withMedia(REDUCE, run)

const withCoarsePointer = <T>(run: () => T | Promise<T>) =>
  withMedia(COARSE, run)

export { withCoarsePointer, withHover, withReducedMotion }
