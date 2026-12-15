type FlatRule = { selector: string; style: CSSStyleDeclaration }

/* As regras com o `&` do CSS aninhado já trocado pelo seletor de fora. */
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

/* Os eventos do teste não ativam o :hover do CSS: lê o valor que uma regra de hover do elemento dá à propriedade. */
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
