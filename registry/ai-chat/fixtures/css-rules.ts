type FlatRule = { selector: string; style: CSSStyleDeclaration }

/* The rules with the nested CSS `&` already replaced by the outer selector. */
function rulesOf(
  group: CSSStyleSheet | CSSGroupingRule,
  parent = "",
): FlatRule[] {
  let rules: CSSRule[] = []
  try {
    rules = [...group.cssRules]
  } catch {
    return []
  }
  return rules.flatMap((rule) => {
    if (rule instanceof CSSStyleRule) {
      const selector = parent
        ? rule.selectorText.replaceAll("&", parent)
        : rule.selectorText
      return [{ selector, style: rule.style }, ...rulesOf(rule, selector)]
    }
    return "cssRules" in rule ? rulesOf(rule as CSSGroupingRule, parent) : []
  })
}

function matches(element: Element, selector: string) {
  try {
    return element.matches(selector)
  } catch {
    return false
  }
}

/* Test events don't trigger the CSS :hover: this reads the value that one of the element's hover rules gives the property. */
function hoverValue(element: Element, property: string) {
  return [...document.styleSheets]
    .flatMap((sheet) => rulesOf(sheet))
    .filter(
      ({ selector }) =>
        selector.includes(":hover") &&
        matches(element, selector.replaceAll(":hover", "")),
    )
    .map(({ style }) => style.getPropertyValue(property))
    .find(Boolean)
}

export { hoverValue }
