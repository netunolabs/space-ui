import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconPhotoPlus } from "@tabler/icons-react"
import * as React from "react"
import { expect, fireEvent, within } from "storybook/test"

import { Button } from "./button"
import {
  FileInput,
  FileInputCard,
  FileInputDropzone,
  FileInputList,
  FileInputTrigger,
  type FileRejection,
  formatFileSize,
} from "./file-input"

const MB = 1024 * 1024

const motivos: Record<string, string> = {
  "file-type": "tipo não aceito",
  "file-too-large": "maior que 8 MB",
  "file-too-small": "arquivo vazio",
  "too-many-files": "passou de 10 mídias",
  duplicate: "já foi adicionado",
}

function Rejeitados({ itens }: { itens: FileRejection[] }) {
  if (itens.length === 0) return null
  return (
    <ul className="text-xs text-destructive" aria-live="polite">
      {itens.map(({ file, reasons }) => (
        <li key={`${file.name}-${file.size}`}>
          {file.name}: {reasons.map((r) => motivos[r] ?? r).join(", ")}
        </li>
      ))}
    </ul>
  )
}

const meta = {
  title: "Componentes/FileInput",
  component: FileInput,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="w-[30rem]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FileInput>

export default meta
type Story = StoryObj<typeof meta>

/*
  Arraste fotos e vídeos, cole um print (Ctrl/⌘+V com a área focada) ou use o
  botão. Só imagem e vídeo, até 8 MB cada, no máximo 10.
*/
export const MidiasDoPost: Story = {
  render: () => {
    const [rejeitados, setRejeitados] = React.useState<FileRejection[]>([])
    return (
      <FileInput
        multiple
        accept={["image/*", "video/*"]}
        maxFiles={10}
        maxSize={8 * MB}
        onReject={setRejeitados}
        onValueChange={() => setRejeitados([])}
      >
        <FileInputDropzone>
          <IconPhotoPlus aria-hidden="true" />
          <p className="font-medium text-foreground">
            Arraste fotos e vídeos para cá
          </p>
          <p className="text-xs">Ou cole do clipboard. Até 8 MB cada.</p>
          <FileInputTrigger>Escolher arquivos</FileInputTrigger>
        </FileInputDropzone>
        <Rejeitados itens={rejeitados} />
        <FileInputList aria-label="Mídias do post">
          <FileInputCard />
        </FileInputList>
      </FileInput>
    )
  },
}

/* Uma validação própria: recusa o mesmo arquivo duas vezes. */
export const SemDuplicados: Story = {
  render: () => {
    const [arquivos, setArquivos] = React.useState<File[]>([])
    const [rejeitados, setRejeitados] = React.useState<FileRejection[]>([])
    return (
      <FileInput
        multiple
        accept="image/*"
        value={arquivos}
        onValueChange={(next) => {
          setArquivos(next)
          setRejeitados([])
        }}
        validate={(file) =>
          arquivos.some((f) => f.name === file.name && f.size === file.size)
            ? "duplicate"
            : null
        }
        onReject={setRejeitados}
      >
        <FileInputDropzone>
          <p>Arraste imagens. Repita uma para ver a recusa.</p>
          <FileInputTrigger>Escolher imagens</FileInputTrigger>
        </FileInputDropzone>
        <Rejeitados itens={rejeitados} />
        <FileInputList aria-label="Imagens">
          <FileInputCard />
        </FileInputList>
        <p className="text-xs text-muted-foreground">
          {arquivos.length} arquivo(s),{" "}
          {formatFileSize(
            arquivos.reduce((t, f) => t + f.size, 0),
            "pt-BR",
          )}
        </p>
      </FileInput>
    )
  },
}

/* Num <form>: os arquivos vão no FormData; `required` segura o envio vazio. */
export const NoFormulario: Story = {
  render: () => {
    const [enviado, setEnviado] = React.useState<string | null>(null)
    return (
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          const files = new FormData(event.currentTarget).getAll("midias")
          setEnviado(
            files
              .map((f) => (f instanceof File ? f.name : String(f)))
              .join(", "),
          )
        }}
      >
        <FileInput name="midias" multiple required accept="image/*">
          <div className="flex items-center gap-3">
            <FileInputTrigger>Anexar capa</FileInputTrigger>
            <span className="text-sm text-muted-foreground">
              Obrigatório para publicar.
            </span>
          </div>
          <FileInputList aria-label="Capa">
            <FileInputCard />
          </FileInputList>
        </FileInput>
        <div className="flex gap-2">
          <Button type="submit">Publicar</Button>
          <Button type="reset" variant="ghost">
            Limpar
          </Button>
        </div>
        {enviado !== null && (
          <output className="font-mono text-xs text-muted-foreground">
            FormData.midias: {enviado || "(vazio)"}
          </output>
        )}
      </form>
    )
  },
}

function Banner({ locale }: { locale?: string }) {
  return (
    <FileInput accept="image/*">
      <FileInputTrigger>{locale ?? "Padrão"}</FileInputTrigger>
      <FileInputList aria-label={`Banner, ${locale ?? "padrão"}`}>
        <FileInputCard locale={locale} />
      </FileInputList>
    </FileInput>
  )
}

/* O tamanho sai em pt-BR por padrão; `locale` troca o idioma, como no DatePicker e no TimeInput. */
export const TamanhoNoIdioma: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-4">
      <Banner />
      <Banner locale="en-US" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const banner = new File([new Uint8Array(1_200_000)], "banner-natal.jpg", {
      type: "image/jpeg",
    })
    const inputs =
      canvasElement.querySelectorAll<HTMLInputElement>("input[type=file]")
    await expect(inputs).toHaveLength(2)
    const picked = new DataTransfer()
    picked.items.add(banner)
    for (const input of inputs)
      fireEvent.change(input, { target: { files: picked.files } })
    const canvas = within(canvasElement)
    await expect(
      within(canvas.getByRole("list", { name: "Banner, padrão" })).getByText(
        "1,2 MB",
      ),
    ).toBeVisible()
    await expect(
      within(canvas.getByRole("list", { name: "Banner, en-US" })).getByText(
        "1.2 MB",
      ),
    ).toBeVisible()
  },
}

export const Desabilitado: Story = {
  // Texto de um controle desabilitado é isento de contraste (WCAG 1.4.3).
  parameters: {
    a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } },
  },
  render: () => (
    <FileInput disabled>
      <FileInputDropzone>
        <p>Envio de mídia pausado durante a revisão.</p>
        <FileInputTrigger>Escolher arquivos</FileInputTrigger>
      </FileInputDropzone>
    </FileInput>
  ),
}
