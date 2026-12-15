"use client"

import {
  type Icon,
  IconCheck,
  IconDeviceLaptop,
  IconHeadphones,
  IconMicrophone,
  IconMicrophoneOff,
  IconX,
} from "@tabler/icons-react"
import {
  Listbox,
  ListboxItem,
  ListboxItemIndicator,
} from "@ui-sdk/react/listbox"
import { cn } from "cn"
import * as React from "react"

import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
} from "@/components/ui/popover"

import { Spinner } from "./activity-motion"
import { useControllableState } from "./chat-hooks"
import { IconAction } from "./icon-action"
import { IconBox } from "./icon-box"
import { Waveform } from "./voice-recorder.wave"

type MicDevice = {
  id: string
  label: string
  kind?: "system" | "headset" | "microphone"
  /** O preferido que não está conectado fica na lista, sem poder ser escolhido. */
  available?: boolean
}

type MicTestStatus =
  | "connecting"
  | "listening"
  | "silent"
  | "denied"
  | "device-error"

type MicPreferencesProps = {
  devices: MicDevice[]
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  status: MicTestStatus
  /** O volume recente de 0 a 1, o mais novo no fim. */
  levels?: number[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** `sheet` sobe do pé da tela; `auto` faz isso em tela pequena de toque. */
  presentation?: "popover" | "sheet" | "auto"
  /** O botão do microfone: o clique direito ou Shift+F10 nele abre as preferências. */
  children: React.ReactNode
  className?: string
}

const kinds: Record<NonNullable<MicDevice["kind"]>, Icon> = {
  system: IconDeviceLaptop,
  headset: IconHeadphones,
  microphone: IconMicrophone,
}

const statusLook: Record<MicTestStatus, { text: string; tone: string }> = {
  connecting: { text: "Abrindo o microfone…", tone: "text-muted-foreground" },
  listening: {
    text: "Fale para testar o microfone",
    tone: "text-muted-foreground",
  },
  silent: {
    text: "Não ouvimos nada. Tente outro microfone",
    tone: "text-status-warning-text",
  },
  denied: {
    text: "Permita o microfone nas configurações do navegador",
    tone: "text-status-danger-text",
  },
  "device-error": {
    text: "Não deu para abrir este microfone",
    tone: "text-status-danger-text",
  },
}

const NO_LEVELS: number[] = []

function Wave({ status, levels }: { status: MicTestStatus; levels: number[] }) {
  if (status === "connecting")
    return (
      <div className="grid h-9 place-items-center text-faint-foreground">
        <Spinner />
      </div>
    )
  if (status === "denied" || status === "device-error")
    return (
      <div className="grid h-9 place-items-center">
        <IconBox icon={IconMicrophoneOff} tone="faint" />
      </div>
    )
  return (
    <Waveform levels={status === "silent" ? NO_LEVELS : levels} height={36} />
  )
}

function DeviceRow({ device }: { device: MicDevice }) {
  const available = device.available !== false
  const Glyph = available
    ? kinds[device.kind ?? "microphone"]
    : IconMicrophoneOff
  return (
    <ListboxItem
      value={device.id}
      disabled={!available}
      className="flex min-h-10 cursor-default items-center gap-3 rounded-md px-2.5 text-sm font-medium outline-none select-none not-data-disabled:not-data-selected:data-highlighted:bg-accent data-disabled:opacity-50 data-selected:bg-state-active"
    >
      <IconBox icon={Glyph} />
      <span className="min-w-0 flex-1 truncate">
        {device.label}
        {!available && " (indisponível)"}
      </span>
      <ListboxItemIndicator className="ml-auto">
        <IconCheck aria-hidden="true" stroke={1.75} className="size-4" />
      </ListboxItemIndicator>
    </ListboxItem>
  )
}

function LiveTest({
  status,
  device,
  levels,
}: {
  status: MicTestStatus
  device?: MicDevice
  levels: number[]
}) {
  const look = statusLook[status]
  return (
    <div className="grid gap-2 rounded-lg border border-border bg-surface-recessed p-3">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-muted-foreground">Teste ao vivo</span>
        <span className="truncate font-medium text-foreground">
          {status === "denied" ? "Sem acesso" : device?.label}
        </span>
      </div>
      <Wave status={status} levels={levels} />
      <p
        role="status"
        className={cn(
          "text-[0.8125rem] leading-[1.125rem] font-normal",
          look.tone,
        )}
      >
        {look.text}
      </p>
    </div>
  )
}

/* O botão é de quem chama: as teclas e o clique direito chegam por borbulha no invólucro. */
function useContextMenuOpen(
  anchor: HTMLElement | null,
  setOpen: (open: boolean) => void,
) {
  React.useEffect(() => {
    if (!anchor) return
    const show = (event: Event) => {
      event.preventDefault()
      setOpen(true)
    }
    const onKey = (event: KeyboardEvent) => {
      if (
        (event.shiftKey && event.key === "F10") ||
        event.key === "ContextMenu"
      )
        show(event)
    }
    anchor.addEventListener("contextmenu", show)
    anchor.addEventListener("keydown", onKey)
    return () => {
      anchor.removeEventListener("contextmenu", show)
      anchor.removeEventListener("keydown", onKey)
    }
  }, [anchor, setOpen])
}

/* Ao abrir, o foco vai ao aparelho escolhido, como num seletor; sem escolha, ao primeiro disponível. */
function focusTarget(listId: string) {
  const list = document.getElementById(listId)
  return (
    list?.querySelector<HTMLElement>('[aria-selected="true"]') ??
    list?.querySelector<HTMLElement>(
      '[role="option"]:not([aria-disabled="true"])',
    )
  )
}

/* Abre por clique direito ou Shift+F10 no botão do microfone; ao fechar, o foco volta a ele. */
function MicPreferences({
  devices,
  value,
  defaultValue,
  onValueChange,
  status,
  levels = NO_LEVELS,
  open,
  defaultOpen = false,
  onOpenChange,
  presentation = "auto",
  children,
  className,
}: MicPreferencesProps) {
  const [anchor, setAnchor] = React.useState<HTMLSpanElement | null>(null)
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const [selected, setSelected] = useControllableState({
    value,
    defaultValue,
    onChange: (next) => next && onValueChange?.(next),
  })
  const labelId = React.useId()
  const listId = React.useId()
  useContextMenuOpen(anchor, setOpen)
  const current =
    selected ?? devices.find((item) => item.available !== false)?.id
  const device = devices.find((item) => item.id === current)
  return (
    <>
      {/* O VoiceButton lê o `data-open` do invólucro para não abrir a dica por cima do painel. */}
      <span
        ref={setAnchor}
        data-slot="mic-preferences-anchor"
        data-open={isOpen || undefined}
        className="inline-flex [&[data-open]>button]:bg-state-active [&[data-open]>button]:text-foreground"
      >
        {children}
      </span>
      <Popover
        open={isOpen}
        onOpenChange={(next) => setOpen(next)}
        presentation={presentation}
      >
        <PopoverContent
          anchor={anchor}
          side="top"
          align="end"
          sideOffset={8}
          initialFocus={() => focusTarget(listId)}
          finalFocus={() => anchor?.querySelector<HTMLElement>("button")}
          className={cn(
            "w-80 gap-3 border-0 p-4 shadow-popover data-[presentation=sheet]:w-auto data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:pb-6",
            className,
          )}
        >
          <span
            aria-hidden="true"
            className="mx-auto -mt-1 hidden h-1 w-9 rounded-full bg-border in-data-[presentation=sheet]:block"
          />
          <div className="flex items-center justify-between gap-2">
            <PopoverTitle className="text-sm leading-5 font-semibold in-data-[presentation=sheet]:text-base">
              Microfone
            </PopoverTitle>
            <PopoverClose
              render={<IconAction size="xs" label="Fechar" icon={IconX} />}
            />
          </div>
          <LiveTest status={status} device={device} levels={levels} />
          <span
            id={labelId}
            className="text-xs font-medium text-muted-foreground"
          >
            Entrada
          </span>
          <Listbox
            id={listId}
            aria-labelledby={labelId}
            activation="manual"
            value={current ?? null}
            onValueChange={(next) =>
              typeof next === "string" && setSelected(next)
            }
            className="grid max-h-64 gap-0.5 overflow-y-auto rounded-lg border border-border p-1 outline-none"
          >
            {devices.map((item) => (
              <DeviceRow key={item.id} device={item} />
            ))}
          </Listbox>
        </PopoverContent>
      </Popover>
    </>
  )
}

export type { MicDevice, MicPreferencesProps, MicTestStatus }
export { MicPreferences }
