"use client"

import { IconChevronRight } from "@tabler/icons-react"
import {
  Tree,
  TreeItem,
  TreeItemIndicator,
  TreeItemLabel,
} from "@ui-sdk/react/tree"
import { cn } from "cn"
import * as React from "react"

import { CopyAction } from "@/components/ui/ai-chat/icon-action"

type JsonViewProps = Omit<React.ComponentProps<"div">, "children"> & {
  value: unknown
  /** Objects and arrays from this depth on start folded; the root is depth 0. */
  collapsedDepth?: number
  /** The tree's accessible name. */
  label?: string
  /** What screen readers hear for the root, which has no key. */
  rootLabel?: string
  copyLabel?: string
  copiedLabel?: string
}

type Container = readonly unknown[] | Readonly<Record<string, unknown>>

type Overrides = ReadonlyMap<string, boolean>

const ROOT = "$"
const NO_ANCESTORS: readonly unknown[] = []

function isContainer(value: unknown): value is Container {
  return typeof value === "object" && value !== null
}

/* Shows what JSON.stringify writes, as the copy does; a toJSON that throws leaves the value as it is. */
function toPlain(value: unknown): unknown {
  if (!isContainer(value) || !("toJSON" in value)) return value
  if (typeof value.toJSON !== "function") return value
  try {
    return value.toJSON()
  } catch {
    return value
  }
}

function entriesOf(value: Container): [string, unknown][] {
  return Array.isArray(value)
    ? value.map((item, index) => [String(index), item])
    : Object.entries(value)
}

/* Escaped like a JSON Pointer, so a key with "/" never collides with a nested key. */
function pathOf(parent: string, key: string) {
  return `${parent}/${key.replaceAll("~", "~0").replaceAll("/", "~1")}`
}

function stringifyJson(value: unknown): string {
  const ancestors: unknown[] = []
  const text = JSON.stringify(
    value,
    // `this` holds `item`: the stack keeps only the path to it, so a repeated reference isn't a cycle.
    function (this: unknown, _key: string, item: unknown) {
      if (typeof item === "bigint") return item.toString()
      if (typeof item !== "object" || item === null) return item
      while (ancestors.length > 0 && ancestors.at(-1) !== this) ancestors.pop()
      if (ancestors.includes(item)) return "[Circular]"
      ancestors.push(item)
      return item
    },
    2,
  )
  return text ?? String(value)
}

type JsonItem = {
  /** The path to it, unique in the tree. */
  value: string
  /** Its key, or its index in an array. */
  label: string
  json: unknown
  indexed: boolean
  circular: boolean
  children?: JsonItem[]
}

/* The original counts as an ancestor too: a toJSON that returns a new object holding its owner is still a cycle. */
function itemOf(
  raw: unknown,
  path: string,
  label: string,
  ancestors: readonly unknown[],
): JsonItem {
  const json = toPlain(raw)
  const item = { value: path, label, json, indexed: false, circular: false }
  if (!isContainer(json)) return item
  if (ancestors.includes(json) || ancestors.includes(raw))
    return { ...item, circular: true }
  const entries = entriesOf(json)
  if (entries.length === 0) return item
  const indexed = Array.isArray(json)
  const inside = [...ancestors, raw, json]
  return {
    ...item,
    children: entries.map(([key, child]) => ({
      ...itemOf(child, pathOf(path, key), key, inside),
      indexed,
    })),
  }
}

/* The default by depth, unless the reader flipped it. A branch inside a folded one keeps its own state. */
function openBranches(
  item: JsonItem,
  collapsedDepth: number,
  overrides: Overrides,
  depth = 0,
): string[] {
  if (!item.children) return []
  const below = item.children.flatMap((child) =>
    openBranches(child, collapsedDepth, overrides, depth + 1),
  )
  const open = overrides.get(item.value) ?? depth < collapsedDepth
  return open ? [item.value, ...below] : below
}

function withChanges(
  overrides: Overrides,
  before: readonly string[],
  next: readonly string[],
): Overrides {
  const was = new Set(before)
  const now = new Set(next)
  const updated = new Map(overrides)
  for (const path of was) if (!now.has(path)) updated.set(path, false)
  for (const path of now) if (!was.has(path)) updated.set(path, true)
  return updated
}

function Primitive({ value }: { value: unknown }) {
  if (typeof value === "string")
    return (
      <span className="[overflow-wrap:anywhere] text-status-success-text">
        {JSON.stringify(value)}
      </span>
    )
  if (typeof value === "number" || typeof value === "bigint")
    return <span className="text-status-info-text">{String(value)}</span>
  if (typeof value === "boolean")
    return <span className="text-status-warning-text">{String(value)}</span>
  return (
    <span className="text-faint-foreground">
      {value === null ? "null" : String(value)}
    </span>
  )
}

/* Punctuation is aria-hidden: an item's name and its typeahead text skip it, so "ok" reads and matches as `ok: true`. */
function Mark({ children }: { children: React.ReactNode }) {
  return <span aria-hidden="true">{children}</span>
}

const indent =
  "-ml-4 block pl-[calc(1rem_+_(var(--tree-level)_-_1)*2ch)] text-muted-foreground"

/* Focus sits on the item, so its row lights up from the item's `:focus-visible`. */
const row = cn(
  indent,
  "relative rounded-sm [:focus-visible>&]:inset-ring-2 [:focus-visible>&]:inset-ring-ring",
)

/* An open branch is named by its key alone; the rest, by key and value: "usage", "ok: true". */
function Name({ item, open }: { item: JsonItem; open: boolean }) {
  const { value, label, indexed, children, json } = item
  const alone = children !== undefined && (open || !Array.isArray(json))
  if (value === ROOT || indexed)
    return (
      <span className="sr-only">
        {label}
        {alone ? "" : ": "}
      </span>
    )
  return (
    <>
      <span className="text-foreground">
        <span aria-hidden="true">"</span>
        {JSON.stringify(label).slice(1, -1)}
        <span aria-hidden="true">"</span>
      </span>
      {alone ? <Mark>: </Mark> : ": "}
    </>
  )
}

function Leaf({ item }: { item: JsonItem }) {
  if (item.circular)
    return <span className="text-faint-foreground">[Circular]</span>
  if (!isContainer(item.json)) return <Primitive value={item.json} />
  return Array.isArray(item.json) ? "[]" : "{}"
}

function BranchStart({ item, open }: { item: JsonItem; open: boolean }) {
  const list = Array.isArray(item.json)
  if (open) return <Mark>{list ? "[" : "{"}</Mark>
  return (
    <>
      <Mark>{list ? "[" : "{"}</Mark>
      <span
        aria-hidden={list ? undefined : "true"}
        className="px-1 text-faint-foreground"
      >
        {list ? `${item.children?.length}…` : "…"}
      </span>
      <Mark>{list ? "]" : "}"}</Mark>
    </>
  )
}

type JsonRowsProps = {
  item: JsonItem
  depth: number
  last: boolean
  opened: ReadonlySet<string>
}

/* Flat rows, siblings in the DOM: the tree reads levels and places from its `items`, and a row holds only its own text. */
function JsonRows({ item, depth, last, opened }: JsonRowsProps) {
  const { value, json, children } = item
  const open = children !== undefined && opened.has(value)
  const comma = last ? null : <Mark>,</Mark>
  return (
    <>
      <TreeItem
        value={value}
        branch={children !== undefined}
        className="outline-none"
      >
        <TreeItemLabel className={row}>
          {children && (
            <TreeItemIndicator className="absolute top-0.5 -ml-4 inline-flex size-4 cursor-pointer items-center justify-center rounded-sm text-faint-foreground transition-transform hover:text-foreground data-expanded:rotate-90 reduced-motion:transition-none">
              <IconChevronRight aria-hidden="true" className="size-3" />
            </TreeItemIndicator>
          )}
          <Name item={item} open={open} />
          {children ? (
            <BranchStart item={item} open={open} />
          ) : (
            <Leaf item={item} />
          )}
          {!open && comma}
        </TreeItemLabel>
      </TreeItem>
      {open &&
        children.map((child, index) => (
          <JsonRows
            key={child.value}
            item={child}
            depth={depth + 1}
            last={index === children.length - 1}
            opened={opened}
          />
        ))}
      {open && (
        <div
          aria-hidden="true"
          className={indent}
          style={{ "--tree-level": depth + 1 } as React.CSSProperties}
        >
          <Mark>{Array.isArray(json) ? "]" : "}"}</Mark>
          {comma}
        </div>
      )}
    </>
  )
}

function JsonView({
  value,
  collapsedDepth = Number.POSITIVE_INFINITY,
  label = "JSON",
  rootLabel = "root",
  copyLabel = "Copy JSON",
  copiedLabel = "Copied",
  className,
  ...props
}: JsonViewProps) {
  const [overrides, setOverrides] = React.useState<Overrides>(() => new Map())
  const root = React.useMemo(
    () => itemOf(value, ROOT, rootLabel, NO_ANCESTORS),
    [value, rootLabel],
  )
  const items = React.useMemo(() => [root], [root])
  const expanded = React.useMemo(
    () => openBranches(root, collapsedDepth, overrides),
    [root, collapsedDepth, overrides],
  )
  const opened = React.useMemo(() => new Set(expanded), [expanded])
  return (
    <div
      data-slot="json-view"
      className={cn(
        "relative flex min-w-0 flex-col rounded-lg border bg-surface-recessed font-mono text-[11px] leading-[18px] text-foreground",
        className,
      )}
      {...props}
    >
      <Tree
        items={items}
        mode="none"
        expandOnPress={false}
        expanded={expanded}
        onExpandedChange={(next) =>
          setOverrides((current) =>
            withChanges(
              current,
              openBranches(root, collapsedDepth, current),
              next,
            ),
          )
        }
        aria-label={label}
        className="min-h-0 flex-1 overflow-auto py-2 pr-9 pl-6 whitespace-pre-wrap [scrollbar-width:thin]"
      >
        <JsonRows item={root} depth={0} last opened={opened} />
      </Tree>
      <CopyAction
        text={() => stringifyJson(value)}
        label={copyLabel}
        copiedLabel={copiedLabel}
        size="xs"
        side="left"
        className="absolute top-1.5 right-1.5"
      />
    </div>
  )
}

export type { JsonViewProps }
export { JsonView, stringifyJson }
