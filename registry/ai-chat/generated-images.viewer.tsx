"use client"

import {
  type Icon,
  IconAlt,
  IconArrowsMaximize,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconRefresh,
  IconWand,
} from "@tabler/icons-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"

import { useAnnouncer } from "./announcer"
import { useSyncedState } from "./chat-hooks"
import type { GeneratedImage, TileHandlers } from "./generated-images.tile"
import { ImageViewer, ImageViewerAction } from "./image-viewer"
import type { useViewerState } from "./image-viewer.state"

type EditHandlers = {
  onVersionChange?: (id: string, version: number) => void
  /** Numa imagem com versões, `version` diz a qual o texto pertence: as outras guardam o delas. */
  onAltChange?: (id: string, alt: string, version?: number) => void
}

const NONE: Record<string, number> = {}
const NO_ALT: Record<string, string> = {}

const lastVersion = (image: GeneratedImage) =>
  Math.max((image.versions?.length ?? 0) - 1, 0)

const altKey = (image: GeneratedImage, at: number) =>
  image.versions?.length ? `${image.id}\n${at}` : image.id

const altSignature = (image: GeneratedImage) =>
  [image.alt, ...(image.versions ?? []).map((version) => version.alt)].join(
    "\t",
  )

/* A versão escolhida cai quando chega uma versão nova; o texto editado, quando o app troca algum alt. */
function useImageEdits(images: GeneratedImage[], handlers: EditHandlers) {
  const [chosen, setChosen] = useSyncedState(NONE, {
    key: images.map((image) => image.versions?.length ?? 0).join(),
  })
  const [alts, setAlts] = useSyncedState(NO_ALT, {
    key: images.map(altSignature).join("\n"),
  })
  const atOf = (image: GeneratedImage) => chosen[image.id] ?? lastVersion(image)
  const shown = images.map((image) => {
    const at = atOf(image)
    const version = image.versions?.[at]
    const alt = alts[altKey(image, at)] ?? version?.alt ?? image.alt
    return version ? { ...image, src: version.src, alt } : { ...image, alt }
  })
  return {
    images: shown,
    versionOf: (image: GeneratedImage) => ({
      at: atOf(image),
      count: image.versions?.length ?? 0,
      onChange: (at: number) => {
        setChosen((now) => ({ ...now, [image.id]: at }))
        handlers.onVersionChange?.(image.id, at)
      },
    }),
    setAlt:
      handlers.onAltChange &&
      ((image: GeneratedImage, alt: string) => {
        const at = atOf(image)
        setAlts((now) => ({ ...now, [altKey(image, at)]: alt }))
        const version = image.versions?.length ? at : undefined
        handlers.onAltChange?.(image.id, alt, version)
      }),
  }
}

type ImageEdits = ReturnType<typeof useImageEdits>
type Version = ReturnType<ImageEdits["versionOf"]>

function VersionPager({ at, count, onChange }: Version) {
  const go = (step: number) => onChange((at + step + count) % count)
  return (
    // biome-ignore lint/a11y/useSemanticElements: o grupo só junta as setas da versão sob um nome, não há campos de formulário.
    <div
      role="group"
      aria-label={`Versão ${at + 1} de ${count}`}
      data-slot="generated-image-versions"
      className="flex h-11 items-center rounded-full bg-media-control text-sm text-white tabular-nums"
    >
      <ImageViewerAction
        label="Versão anterior"
        icon={IconChevronLeft}
        className="bg-transparent"
        onClick={() => go(-1)}
      />
      <span aria-hidden="true">
        {at + 1}/{count}
      </span>
      <ImageViewerAction
        label="Próxima versão"
        icon={IconChevronRight}
        className="bg-transparent"
        onClick={() => go(1)}
      />
    </div>
  )
}

function AltEditor({
  alt,
  onSave,
}: {
  alt: string
  onSave: (alt: string) => void
}) {
  const [open, setOpen] = React.useState(false)
  const [draft, setDraft] = React.useState(alt)
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(alt)
        setOpen(next)
      }}
    >
      <PopoverTrigger
        render={
          <ImageViewerAction label="Editar texto alternativo" icon={IconAlt} />
        }
      />
      <PopoverContent side="bottom" align="end" className="w-80">
        <PopoverTitle>Texto alternativo</PopoverTitle>
        <PopoverDescription>
          Descreve a imagem para quem usa leitor de tela.
        </PopoverDescription>
        <form
          className="grid gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            onSave(draft.trim())
            setOpen(false)
          }}
        >
          <Textarea
            aria-label="Texto alternativo"
            value={draft}
            onValueChange={setDraft}
            autoResize
            className="min-h-18 resize-none"
          />
          <div className="flex justify-end gap-2">
            <PopoverClose render={<Button variant="quiet" size="compact" />}>
              Cancelar
            </PopoverClose>
            <Button
              type="submit"
              variant="raised"
              size="compact"
              disabled={!draft.trim()}
            >
              Salvar
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  )
}

type ViewerActionsProps = TileHandlers & {
  image: GeneratedImage
  selected: boolean
  onToggle: () => void
  version: Version
  onAltChange?: (alt: string) => void
}

/* As ações do quadro, no visualizador: a imagem que ainda amplia só se seleciona. */
function GeneratedViewerActions({
  image,
  selected,
  onToggle,
  version,
  onAltChange,
  ...handlers
}: ViewerActionsProps) {
  const { announce, region } = useAnnouncer()
  const ready = (image.state ?? "ready") === "ready"
  const actions: [string, Icon, ((id: string) => void) | undefined][] = [
    ["Refazer", IconRefresh, handlers.onRedo],
    ["Variações", IconWand, handlers.onVariations],
    ["Ampliar 2x", IconArrowsMaximize, handlers.onUpscale],
  ]
  return (
    <>
      <ImageViewerAction
        label="Selecionar"
        icon={IconCheck}
        aria-pressed={selected}
        onClick={onToggle}
      />
      {actions.map(
        ([label, glyph, run]) =>
          ready &&
          run && (
            <ImageViewerAction
              key={label}
              label={label}
              icon={glyph}
              onClick={() => run(image.id)}
            />
          ),
      )}
      {onAltChange && (
        <AltEditor
          alt={image.alt}
          onSave={(alt) => {
            onAltChange(alt)
            announce("Texto alternativo salvo")
          }}
        />
      )}
      {version.count > 1 && (
        <VersionPager
          {...version}
          onChange={(at) => {
            version.onChange(at)
            announce(`Versão ${at + 1} de ${version.count}`)
          }}
        />
      )}
      {region}
    </>
  )
}

type GeneratedViewerProps = TileHandlers & {
  /** Só as que dá para ver, já com a versão escolhida. */
  images: GeneratedImage[]
  chosen: string[]
  toggle: (id: string) => void
  edits: ImageEdits
  viewer: ReturnType<typeof useViewerState>[0]
}

function GeneratedViewer({
  images,
  chosen,
  toggle,
  edits,
  viewer,
  ...handlers
}: GeneratedViewerProps) {
  if (!images.length) return null
  const { onDownload } = handlers
  const { setAlt } = edits
  return (
    <ImageViewer
      items={images}
      title="Imagens geradas"
      onDownload={onDownload && ((_, index) => onDownload(images[index].id))}
      actions={(_, index) => {
        const image = images[index]
        return (
          <GeneratedViewerActions
            {...handlers}
            image={image}
            selected={chosen.includes(image.id)}
            onToggle={() => toggle(image.id)}
            version={edits.versionOf(image)}
            onAltChange={setAlt && ((alt) => setAlt(image, alt))}
          />
        )
      }}
      {...viewer}
    />
  )
}

export type { EditHandlers }
export { GeneratedViewer, useImageEdits }
