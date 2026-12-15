import { cn } from "cn"

import { CopyButton } from "./copy-button"

type CodeBlockProps = { code: string; file?: string; className?: string }

export function CodeBlock({ code, file, className }: CodeBlockProps) {
  const text = code.trim()
  return (
    <figure
      className={cn(
        "overflow-hidden rounded-xl border border-rule bg-soft",
        className,
      )}
    >
      {file && (
        <figcaption className="flex h-10 items-center justify-between border-b border-rule pr-1.5 pl-4 font-mono text-xs text-muted-foreground">
          {file}
          <CopyButton text={text} />
        </figcaption>
      )}
      <div className="relative">
        <pre
          className={cn(
            "overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-relaxed max-sm:wrap-anywhere max-sm:whitespace-pre-wrap",
            !file && "pr-12",
          )}
        >
          <code>{text}</code>
        </pre>
        {!file && (
          <div className="absolute top-1.5 right-1.5">
            <CopyButton text={text} />
          </div>
        )}
      </div>
    </figure>
  )
}
