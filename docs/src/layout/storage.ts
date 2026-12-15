// Com os dados do site bloqueados, o navegador lança só de ler o localStorage: a doc segue com o valor padrão.
export function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeStored(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    return
  }
}
