import { formatBytes } from "@/components/ui/ai-chat/chat-format"
import { FilePreview } from "@/components/ui/ai-chat/file-preview"

const subtitles = new Blob(
  [
    [
      "1",
      "00:00:00,000 --> 00:00:03,000",
      "Três passos para a pele de verão",
      "",
      "2",
      "00:00:03,000 --> 00:00:06,500",
      "Primeiro, o sérum de vitamina C",
    ].join("\n"),
  ],
  { type: "application/x-subrip" },
)

function saveSubtitles() {
  const url = URL.createObjectURL(subtitles)
  const link = document.createElement("a")
  link.href = url
  link.download = "legendas-reels.srt"
  link.click()
  URL.revokeObjectURL(url)
}

export default function FilePreviewWithoutPreview() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <div className="h-[260px] overflow-hidden rounded-xl border">
        <FilePreview
          name="legendas-reels.srt"
          kind="text"
          state="unsupported"
          size={formatBytes(subtitles.size)}
          onDownload={saveSubtitles}
        />
      </div>
      <div className="h-[260px] overflow-hidden rounded-xl border">
        <FilePreview
          name="fotos-natal-2025.zip"
          state="not-found"
          message="Esse arquivo saiu da pasta Campanhas em 3 de dezembro."
        />
      </div>
    </div>
  )
}
