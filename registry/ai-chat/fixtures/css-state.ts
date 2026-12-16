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

/* Outside the `\:` of an escaped class name, as in `aria-disabled\:hover\:bg-transparent`. */
const HOVER = /(?<!\\):hover/
const HOVERS = new RegExp(HOVER, "g")

/* A synthetic event doesn't trigger the CSS `:hover`: rules swap `:hover` for `[data-hover]`, same specificity, while `run` reads the style. */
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

/* The test browser doesn't emulate the media: `@media` rules that match `query` apply to everything while `run` reads the style. */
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
