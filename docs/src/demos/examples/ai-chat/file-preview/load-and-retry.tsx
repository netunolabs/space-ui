import { useEffect, useState } from "react"

import {
  FilePreview,
  FilePreviewImage,
  type FilePreviewState,
} from "@/components/ui/ai-chat/file-preview"

const cover = {
  name: "capa-verao-2027.jpg",
  src: "/scenery/natural-arch.jpg",
}

function download(url: string, name: string) {
  const link = document.createElement("a")
  link.href = url
  link.download = name
  link.click()
}

export default function FilePreviewLoadAndRetry() {
  const [state, setState] = useState<FilePreviewState>("loading")
  const [attempt, setAttempt] = useState(1)

  useEffect(() => {
    if (state !== "loading") return
    const answer = window.setTimeout(
      () => setState(attempt === 1 ? "error" : "ready"),
      1200,
    )
    return () => window.clearTimeout(answer)
  }, [state, attempt])

  const retry = () => {
    setAttempt((count) => count + 1)
    setState("loading")
  }

  return (
    <div className="h-[340px] w-full max-w-md overflow-hidden rounded-xl border">
      <FilePreview
        name={cover.name}
        state={state}
        note="800 × 622 · 92 KB"
        onRetry={retry}
        onDownload={() => download(cover.src, cover.name)}
        onOpenExternal={() => window.open(cover.src, "_blank", "noopener")}
      >
        <FilePreviewImage
          src={cover.src}
          alt="Arco de rocha sobre um mar azul, com o céu claro ao fundo"
        />
      </FilePreview>
    </div>
  )
}
