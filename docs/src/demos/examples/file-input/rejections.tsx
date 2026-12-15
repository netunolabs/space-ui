import { IconPhotoUp } from "@tabler/icons-react"
import { useState } from "react"

import {
  FileInput,
  FileInputCard,
  FileInputDropzone,
  FileInputList,
  FileInputTrigger,
  type FileRejection,
} from "@/components/ui/file-input"

const why: Record<string, string> = {
  "file-type": "only PNG or JPG",
  "file-too-large": "larger than 2 MB",
  "too-many-files": "the brand kit takes 3 logos",
}

export default function FileInputRejections() {
  const [refused, setRefused] = useState<FileRejection[]>([])

  return (
    <FileInput
      multiple
      accept={["image/png", "image/jpeg"]}
      maxSize={2 * 1024 * 1024}
      maxFiles={3}
      onValueChange={() => setRefused([])}
      onReject={setRefused}
      className="max-w-md"
    >
      <FileInputDropzone>
        <IconPhotoUp aria-hidden="true" />
        <p className="font-medium text-foreground">Brand logos</p>
        <p className="text-xs">PNG or JPG, 2 MB each, 3 at most.</p>
        <FileInputTrigger>Add logos</FileInputTrigger>
      </FileInputDropzone>
      {refused.length > 0 && (
        <ul className="flex flex-col gap-1 text-sm text-status-danger-text">
          {refused.map(({ file, reasons }) => (
            <li key={`${file.name}-${file.lastModified}`}>
              {file.name} was left out:{" "}
              {reasons.map((reason) => why[reason] ?? reason).join(", ")}.
            </li>
          ))}
        </ul>
      )}
      <FileInputList aria-label="Brand logos">
        <FileInputCard locale="en-US" />
      </FileInputList>
    </FileInput>
  )
}
