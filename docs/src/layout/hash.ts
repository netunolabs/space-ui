// Um `#` malformado (`#100%`) faz o decodeURIComponent lançar; aí vale o texto cru.
export function hashId(hash: string): string {
  const raw = hash.replace(/^#/, "")
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
}
