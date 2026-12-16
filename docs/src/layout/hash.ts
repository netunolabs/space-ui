// A malformed `#` (`#100%`) makes decodeURIComponent throw; then the raw text is used.
export function hashId(hash: string): string {
  const raw = hash.replace(/^#/, "")
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
}
