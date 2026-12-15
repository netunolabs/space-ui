"use client"

import { IconFile, IconX } from "@tabler/icons-react"
import * as FI from "@ui-sdk/react/file-input"
import { cn } from "cn"
import * as React from "react"
import { partClass } from "@/lib/part-class"
import { buttonVariants } from "./button"

function FileInput({
  className,
  ...props
}: React.ComponentProps<typeof FI.FileInput>) {
  return (
    <FI.FileInput
      className={partClass("flex w-full flex-col gap-3", className)}
      {...props}
    />
  )
}

function FileInputDropzone({
  className,
  ...props
}: React.ComponentProps<typeof FI.FileInputDropzone>) {
  return (
    <FI.FileInputDropzone
      className={partClass(
        cn(
          "flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-input px-6 py-8 text-center text-sm text-muted-foreground transition-colors outline-none",
          "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring",
          "data-drag-accept:border-primary data-drag-accept:bg-accent data-drag-accept:text-accent-foreground",
          "data-drag-reject:border-destructive data-drag-reject:text-destructive",
          "data-disabled:pointer-events-none data-disabled:opacity-50",
          "[&_svg:not([class*='size-'])]:size-6",
        ),
        className,
      )}
      {...props}
    />
  )
}

function FileInputTrigger({
  className,
  ...props
}: React.ComponentProps<typeof FI.FileInputTrigger>) {
  return (
    <FI.FileInputTrigger
      className={partClass(
        cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "data-disabled:pointer-events-none data-disabled:opacity-50 data-invalid:border-destructive",
        ),
        className,
      )}
      {...props}
    />
  )
}

function FileInputList({
  className,
  ...props
}: React.ComponentProps<typeof FI.FileInputList>) {
  return (
    <FI.FileInputList
      className={partClass(
        "grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-2 empty:hidden",
        className,
      )}
      {...props}
    />
  )
}

function FileInputItem({
  className,
  ...props
}: React.ComponentProps<typeof FI.FileInputItem>) {
  return (
    <FI.FileInputItem
      className={partClass(
        "group/file relative flex min-w-0 flex-col gap-1 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
        className,
      )}
      {...props}
    />
  )
}

function FileInputItemRemove({
  className,
  children,
  ...props
}: React.ComponentProps<typeof FI.FileInputItemRemove>) {
  return (
    <FI.FileInputItemRemove
      className={partClass(
        "absolute end-1 top-1 inline-flex size-6 items-center justify-center rounded-full bg-background/90 text-foreground shadow-xs hover:bg-background data-disabled:hidden [&_svg]:size-3.5",
        className,
      )}
      {...props}
    >
      {children ?? <IconX aria-hidden="true" />}
    </FI.FileInputItemRemove>
  )
}

/* Miniatura de imagem ou vídeo, com o object URL revogado ao sair. */
function FilePreview({ file, className }: { file: File; className?: string }) {
  const [url, setUrl] = React.useState<string>()
  const media = file.type.startsWith("image/")
    ? "image"
    : file.type.startsWith("video/")
      ? "video"
      : null

  React.useEffect(() => {
    if (!media) return
    const next = URL.createObjectURL(file)
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [file, media])

  const box = cn(
    "aspect-square w-full overflow-hidden rounded-lg border bg-muted object-cover",
    className,
  )
  if (media === "image" && url) return <img src={url} alt="" className={box} />
  if (media === "video" && url)
    return <video src={url} muted className={box} tabIndex={-1} />
  return (
    <div
      className={cn(
        box,
        "flex items-center justify-center text-muted-foreground",
      )}
    >
      <IconFile aria-hidden="true" className="size-6" />
    </div>
  )
}

/* O item padrão: miniatura, nome, tamanho e remover. */
function FileInputCard({ locale = "pt-BR" }: { locale?: string }) {
  return (
    <FileInputItem>
      {({ file }) => (
        <>
          <FilePreview file={file} />
          <span className="truncate text-xs font-medium">{file.name}</span>
          <span className="-mt-1 text-xs text-muted-foreground">
            {FI.formatFileSize(file.size, locale)}
          </span>
          <FileInputItemRemove />
        </>
      )}
    </FileInputItem>
  )
}

const { formatFileSize, createFileInputController } = FI

export type { FileRejection } from "@ui-sdk/react/file-input"
export {
  createFileInputController,
  FileInput,
  FileInputCard,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  FilePreview,
  formatFileSize,
}
