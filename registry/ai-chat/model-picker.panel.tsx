"use client"

import { IconCheck, IconChevronRight, IconSearch } from "@tabler/icons-react"
import {
  createListboxController,
  Listbox,
  type ListboxController,
  ListboxItem,
  ListboxItemIndicator,
} from "@ui-sdk/react/listbox"
import { cn } from "cn"
import * as React from "react"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

import { Skeleton } from "./activity-motion"
import { formatCount } from "./chat-format"
import { textLink } from "./chat-prose"
import {
  ReasonTip,
  type ReasonTipController,
  ReasonTipTrigger,
  useReasonTip,
} from "./composer-menu.reason-tip"

type ModelOption = {
  value: string
  name: string
  description?: string
  /** Fora do plano: a linha fica a 50% e a dica diz o motivo ("Disponível no plano Pro"). */
  disabledReason?: string
}

type ModelEffort = "fast" | "medium" | "deep"

type ModelPickerStatus = "ready" | "loading" | "error"

const efforts: { value: ModelEffort; label: string }[] = [
  { value: "fast", label: "Rápido" },
  { value: "medium", label: "Médio" },
  { value: "deep", label: "Profundo" },
]

const effortLabel = (effort: ModelEffort) =>
  efforts.find((option) => option.value === effort)?.label ?? ""

/* A busca filtra só a lista principal e aparece quando ela passa de 6 modelos; ignora acentos. */
const SEARCH_FROM = 7
const fold = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()

const row =
  "grid min-h-9 cursor-default grid-cols-[minmax(0,1fr)_1rem] items-center gap-x-2 rounded-lg px-2 py-1.5 text-left text-sm outline-none select-none data-disabled:opacity-50 data-highlighted:bg-accent data-disabled:data-highlighted:bg-transparent in-data-[presentation=sheet]:min-h-11"

const linkButton = cn(textLink, "font-medium")

type RowProps = { model: ModelOption; tip: ReasonTipController }

function ModelRow({ model, tip }: RowProps) {
  const item = (
    <ListboxItem
      value={model.value}
      label={model.name}
      disabled={Boolean(model.disabledReason)}
      className={row}
    >
      <span className="font-medium">{model.name}</span>
      <ListboxItemIndicator className="col-start-2 row-span-2 row-start-1">
        <IconCheck aria-hidden="true" className="size-4 text-foreground" />
      </ListboxItemIndicator>
      {model.description && (
        <span className="col-start-1 text-xs text-muted-foreground">
          {model.description}
        </span>
      )}
      {model.disabledReason && (
        <span className="sr-only">{model.disabledReason}</span>
      )}
    </ListboxItem>
  )
  if (!model.disabledReason) return item
  return (
    <ReasonTipTrigger tip={tip} reason={model.disabledReason} render={item} />
  )
}

type ModelListProps = {
  models: ModelOption[]
  value: string
  onPick: (value: string) => void
  label: string
  controller?: ListboxController
}

function ModelList({
  models,
  value,
  onPick,
  label,
  controller,
}: ModelListProps) {
  const tip = useReasonTip()
  return (
    <>
      <Listbox
        aria-label={label}
        activation="manual"
        value={value}
        controller={controller}
        onValueChange={(next) => {
          if (typeof next === "string") onPick(next)
        }}
        className="flex flex-col outline-none"
      >
        {models.map((model) => (
          <ModelRow key={model.value} model={model} tip={tip} />
        ))}
      </Listbox>
      {models.some((model) => model.disabledReason) && <ReasonTip tip={tip} />}
    </>
  )
}

const sectionLabel =
  "px-2 pt-1.5 pb-1 text-xs font-medium text-muted-foreground"

/* Na folha do celular, o rótulo "Modelo" vira o título dela. */
const title = cn(
  sectionLabel,
  "in-data-[presentation=sheet]:px-3 in-data-[presentation=sheet]:pt-1 in-data-[presentation=sheet]:pb-2 in-data-[presentation=sheet]:text-base in-data-[presentation=sheet]:font-semibold in-data-[presentation=sheet]:text-foreground",
)

type MoreModelsProps = Omit<ModelListProps, "label" | "controller"> & {
  /** Sem resultado na busca, o gatilho é o link da mensagem e a lista abre ao lado dela. */
  link?: boolean
  anchor?: Element | null
}

function MoreModels({ models, value, onPick, link, anchor }: MoreModelsProps) {
  return (
    <Popover>
      <PopoverTrigger
        className={
          link
            ? linkButton
            : "flex h-8 w-full items-center gap-2 rounded-lg px-2 text-left text-sm font-medium outline-none hover:bg-accent focus-visible:bg-accent data-open:bg-state-active"
        }
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") event.currentTarget.click()
        }}
      >
        Mais modelos
        {!link && (
          <IconChevronRight
            aria-hidden="true"
            className="ml-auto size-4 text-icon"
          />
        )}
      </PopoverTrigger>
      <PopoverContent
        side="right"
        align="end"
        sideOffset={link ? 12 : 8}
        anchor={link ? anchor : undefined}
        className="w-68 gap-0 border-0 p-1 text-left shadow-popover"
      >
        <ModelList
          models={models}
          value={value}
          onPick={onPick}
          label="Mais modelos"
        />
      </PopoverContent>
    </Popover>
  )
}

function resultsSpoken(query: string, count: number) {
  if (!query.trim()) return ""
  if (count === 0) return "Nada encontrado"
  return formatCount(count, "modelo", "modelos")
}

type SearchProps = {
  query: string
  onQueryChange: (query: string) => void
  results: ModelOption[]
  onPick: (value: string) => void
  onEnterList: () => void
}

/* Enter escolhe o primeiro resultado e ↓ entra na lista; o Enter nunca chega ao form do composer. */
function ModelSearch({
  query,
  onQueryChange,
  results,
  onPick,
  onEnterList,
}: SearchProps) {
  const first = results.find((model) => !model.disabledReason)
  return (
    <>
      <label className="mb-1 flex h-8 items-center gap-2 rounded-lg px-2 text-[13px] ring-1 ring-border ring-inset focus-within:ring-ring">
        <IconSearch
          aria-hidden="true"
          className="size-3.5 text-faint-foreground"
        />
        <span className="sr-only">Buscar modelo</span>
        <input
          type="search"
          value={query}
          placeholder="Buscar modelo"
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault()
              if (first) onPick(first.value)
            } else if (event.key === "ArrowDown" && results.length > 0) {
              event.preventDefault()
              onEnterList()
            }
          }}
          className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-faint-foreground [&::-webkit-search-cancel-button]:appearance-none"
        />
      </label>
      <span role="status" className="sr-only">
        {resultsSpoken(query, results.length)}
      </span>
    </>
  )
}

type ChooserProps = {
  models: ModelOption[]
  moreModels: ModelOption[]
  value: string
  onPick: (value: string) => void
}

function ModelChooser({ models, moreModels, value, onPick }: ChooserProps) {
  const [query, setQuery] = React.useState("")
  const [note, setNote] = React.useState<HTMLDivElement | null>(null)
  const [list] = React.useState(() => createListboxController())
  const needle = fold(query.trim())
  const shown = needle
    ? models.filter((model) => fold(model.name).includes(needle))
    : models
  const empty = needle !== "" && shown.length === 0
  const more = moreModels.length > 0
  return (
    <>
      <div className={cn(title, "sticky top-0 bg-popover")}>Modelo</div>
      {models.length >= SEARCH_FROM && (
        <ModelSearch
          query={query}
          onQueryChange={setQuery}
          results={shown}
          onPick={onPick}
          onEnterList={() => list.focus()}
        />
      )}
      {empty ? (
        <div
          ref={setNote}
          className="px-2 pt-3 pb-3.5 text-center text-[13px] text-muted-foreground"
        >
          Nada encontrado para “{query.trim()}”.
          {more && <br />}
          {more && "Veja em "}
          {more && (
            <MoreModels
              link
              anchor={note}
              models={moreModels}
              value={value}
              onPick={onPick}
            />
          )}
          {more && "."}
        </div>
      ) : (
        <ModelList
          models={shown}
          value={value}
          onPick={onPick}
          label="Modelo"
          controller={list}
        />
      )}
      {more && !empty && (
        <MoreModels models={moreModels} value={value} onPick={onPick} />
      )}
    </>
  )
}

const skeletonRows = [
  ["w-[46%]", "w-[70%]"],
  ["w-[38%]", "w-[82%]"],
  ["w-[42%]", "w-[58%]"],
  ["w-[30%]", "w-[64%]"],
]

function ModelSkeleton() {
  return (
    <>
      <div className={title}>Modelo</div>
      <div
        role="status"
        aria-label="Carregando modelos"
        className="grid gap-0.5 py-0.5"
      >
        {skeletonRows.map(([name, line]) => (
          <div key={name} className="grid gap-1.5 p-2">
            <Skeleton className={cn("h-3", name)} />
            <Skeleton className={cn("h-2.5", line)} />
          </div>
        ))}
      </div>
    </>
  )
}

type ModelErrorProps = {
  errorDetails?: React.ReactNode
  onRetry?: () => void
  retryRef?: React.Ref<HTMLButtonElement>
}

function ModelError({ errorDetails, onRetry, retryRef }: ModelErrorProps) {
  return (
    <div className="grid justify-items-start gap-1 p-2 text-[13px] text-muted-foreground">
      <p>Não deu para carregar os modelos.</p>
      {onRetry && (
        <button
          ref={retryRef}
          type="button"
          onClick={onRetry}
          className={linkButton}
        >
          Tentar de novo
        </button>
      )}
      {errorDetails && (
        <details className="mt-1 text-xs text-faint-foreground">
          <summary className="w-fit cursor-default">Detalhes</summary>
          <p className="mt-1">{errorDetails}</p>
        </details>
      )}
    </div>
  )
}

type EffortProps = { value: ModelEffort; onChange: (next: ModelEffort) => void }

function EffortControl({ value, onChange }: EffortProps) {
  return (
    <>
      <div className="-mx-1 my-1 h-px bg-border" />
      <div className={sectionLabel}>Raciocínio</div>
      <SegmentedControl<ModelEffort>
        aria-label="Raciocínio"
        value={value}
        onValueChange={(next) => next && onChange(next)}
        size="compact"
        className="flex w-full gap-1 p-1 data-[orientation=horizontal]:h-auto"
      >
        {() => (
          <>
            <SegmentedControlIndicator className="rounded-md" />
            {efforts.map((option) => (
              <SegmentedControlItem
                key={option.value}
                value={option.value}
                className="h-7 rounded-md px-3 hover:bg-accent data-checked:font-medium"
              >
                {option.label}
              </SegmentedControlItem>
            ))}
          </>
        )}
      </SegmentedControl>
    </>
  )
}

export type { ModelEffort, ModelOption, ModelPickerStatus }
export {
  EffortControl,
  effortLabel,
  efforts,
  ModelChooser,
  ModelError,
  ModelSkeleton,
}
