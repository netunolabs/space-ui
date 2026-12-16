"use client"

import { IconAlertTriangle, IconFileOff } from "@tabler/icons-react"
import { cn } from "cn"
import type * as React from "react"

import { Button } from "@/components/ui/button"

type FilePreviewProblemProps = {
  state: "not-found" | "error"
  /** Replaces the default sentence. */
  message?: React.ReactNode
  onRetry?: () => void
  retryRef?: React.Ref<HTMLButtonElement>
}

function FilePreviewProblem({
  state,
  message,
  onRetry,
  retryRef,
}: FilePreviewProblemProps) {
  const Glyph = state === "error" ? IconAlertTriangle : IconFileOff
  const fallback =
    state === "error"
      ? "The preview couldn't open."
      : "This file wasn't found. It may have been deleted or moved."
  return (
    <div
      role="alert"
      className="m-4 grid justify-items-center gap-2 rounded-xl border border-dashed border-input px-3 py-6 text-center text-sm text-muted-foreground"
    >
      <Glyph
        aria-hidden="true"
        stroke={1.75}
        className="size-5 text-faint-foreground"
      />
      <span>{message ?? fallback}</span>
      {state === "error" && onRetry && (
        <Button
          ref={retryRef}
          variant="quiet"
          size="xs"
          className="font-normal"
          onClick={onRetry}
        >
          Try again
        </Button>
      )}
    </div>
  )
}

/* Flex at the panel's height: in a grid, the photo's max-h-full doesn't shrink it and the body scrolls. */
function FilePreviewImage({
  className,
  alt,
  ...props
}: React.ComponentProps<"img">) {
  return (
    <div className="flex h-full items-center justify-center bg-[repeating-conic-gradient(var(--background)_0_25%,var(--state-active)_0_50%)] bg-size-[16px_16px] p-4">
      <img
        alt={alt}
        className={cn("max-h-full max-w-full object-contain", className)}
        {...props}
      />
    </div>
  )
}

type FilePreviewDocumentProps = React.ComponentProps<"div"> & {
  page?: number
  pageCount?: number
}

function FilePreviewDocument({
  page = 1,
  pageCount,
  className,
  children,
  ...props
}: FilePreviewDocumentProps) {
  return (
    <div
      className={cn(
        "grid min-h-full content-start justify-items-center gap-2 bg-surface-recessed p-4",
        className,
      )}
      {...props}
    >
      {children}
      {pageCount !== undefined && (
        <span className="text-xs text-muted-foreground tabular-nums">
          Page {page} of {pageCount}
        </span>
      )}
    </div>
  )
}

/* The page is white paper in both themes, like the file. */
function FilePreviewPage({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "grid aspect-[1/1.414] w-full content-start gap-2 overflow-hidden bg-paper px-[26px] py-7 text-[9px] leading-[13px] tracking-normal text-paper-ink shadow-control",
        className,
      )}
      {...props}
    />
  )
}

type FilePreviewTableProps = Omit<React.ComponentProps<"table">, "children"> & {
  columns: { label: string; numeric?: boolean }[]
  rows: React.ReactNode[][]
}

function FilePreviewTable({
  columns,
  rows,
  className,
  ...props
}: FilePreviewTableProps) {
  return (
    <table
      className={cn(
        "w-full border-separate border-spacing-0 text-[13px]",
        className,
      )}
      {...props}
    >
      <thead>
        <tr>
          {columns.map((column, index) => (
            <th
              key={`${index}-${column.label}`}
              scope="col"
              className={cn(
                "sticky top-0 z-1 h-7 border-b border-border bg-surface-recessed px-2.5 text-left text-xs font-medium whitespace-nowrap text-muted-foreground",
                column.numeric && "text-right",
              )}
            >
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index}>
            {row.map((cell, column) => (
              <td
                key={column}
                className={cn(
                  "h-7 border-b border-border-subtle px-2.5 whitespace-nowrap",
                  columns[column]?.numeric && "text-right tabular-nums",
                )}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function FilePreviewVideo({
  className,
  ...props
}: React.ComponentProps<"video">) {
  return (
    <div className="grid h-full place-items-center bg-video">
      <video
        controls
        preload="metadata"
        className={cn("aspect-video w-full", className)}
        {...props}
      />
    </div>
  )
}

export type {
  FilePreviewDocumentProps,
  FilePreviewProblemProps,
  FilePreviewTableProps,
}
export {
  FilePreviewDocument,
  FilePreviewImage,
  FilePreviewPage,
  FilePreviewProblem,
  FilePreviewTable,
  FilePreviewVideo,
}
