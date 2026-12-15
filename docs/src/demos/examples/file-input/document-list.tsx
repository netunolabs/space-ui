import { IconPaperclip, IconX } from "@tabler/icons-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  createFileInputController,
  FileInput,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FilePreview,
  formatFileSize,
} from "@/components/ui/file-input"

export default function FileInputDocumentList() {
  const [briefing] = useState(createFileInputController)

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <Button variant="outline" size="sm" onClick={() => briefing.open()}>
          <IconPaperclip />
          Attach to the briefing
        </Button>
        <Button variant="ghost" size="sm" onClick={() => briefing.clear()}>
          Remove all
        </Button>
      </div>
      <FileInput multiple controller={briefing}>
        <FileInputList
          aria-label="Briefing attachments"
          className="flex flex-col gap-1"
        >
          <FileInputItem className="flex-row items-center gap-3 rounded-lg border p-2">
            {({ file }) => (
              <>
                <FilePreview file={file} className="size-10 shrink-0" />
                <span className="min-w-0 flex-1 truncate text-sm">
                  {file.name}
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {formatFileSize(file.size, "en-US")}
                </span>
                <FileInputItemRemove className="static">
                  <IconX aria-hidden="true" />
                </FileInputItemRemove>
              </>
            )}
          </FileInputItem>
        </FileInputList>
      </FileInput>
    </div>
  )
}
