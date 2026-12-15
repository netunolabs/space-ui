import { IconCloudUpload } from "@tabler/icons-react"

import {
  FileInput,
  FileInputCard,
  FileInputDropzone,
  FileInputList,
  FileInputTrigger,
} from "@/components/ui/file-input"

export default function FileInputAdCreatives() {
  return (
    <FileInput
      multiple
      accept={["image/*", "video/*"]}
      maxFiles={6}
      className="max-w-md"
    >
      <FileInputDropzone>
        <IconCloudUpload aria-hidden="true" />
        <p className="font-medium text-foreground">
          Drop the ad creatives here
        </p>
        <p className="text-xs">
          Images or videos, up to 6. You can also paste a screenshot.
        </p>
        <FileInputTrigger>Browse files</FileInputTrigger>
      </FileInputDropzone>
      <FileInputList aria-label="Ad creatives">
        <FileInputCard locale="en-US" />
      </FileInputList>
    </FileInput>
  )
}
