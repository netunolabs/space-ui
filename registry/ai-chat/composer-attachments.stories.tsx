import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, screen, userEvent, waitFor } from "storybook/test"

import { Toaster } from "@/components/ui/toast"

import { sampleImages } from "../.storybook/samples"
import { CompactComposer } from "./compact-composer"
import { Composer } from "./composer"
import {
  AttachmentCount,
  type ComposerAttachment,
  ComposerAttachments,
  type ComposerAttachmentsProps,
} from "./composer-attachments"
import { ComposerMenu } from "./composer-menu"
import { type ModelOption, ModelPicker } from "./model-picker"
import { SendButton } from "./send-button"
import { VoiceButton } from "./voice-recorder"

const [, beach, , , sunset, , moonlight, arch] = sampleImages

const photo: ComposerAttachment = {
  id: "foto-1",
  name: "kit-natal-vitrine.jpg",
  kind: "image",
  src: beach.src,
}

const sending: ComposerAttachment = {
  id: "foto-2",
  name: "kit-natal-mesa.jpg",
  kind: "image",
  src: sunset.src,
  uploading: true,
}

const video: ComposerAttachment = {
  id: "video-1",
  name: "unboxing-carla.mp4",
  kind: "video",
  src: moonlight.src,
  duration: 24,
}

const guide: ComposerAttachment = {
  id: "pdf-1",
  name: "guia-da-marca-2026.pdf",
  kind: "file",
}

const prices: ComposerAttachment = {
  id: "xlsx-1",
  name: "tabela-precos-natal.xlsx",
  kind: "file",
  uploading: true,
}

const models: ModelOption[] = [{ value: "opus-5.5", name: "Opus 5.5" }]

const meta = {
  title: "AI Chat/Composer/Anexos no composer",
  component: ComposerAttachments,
  tags: ["autodocs"],
  args: { items: [photo], onRemove: fn(), onOpen: fn() },
  decorators: [
    (Story) => (
      <div className="w-fit min-w-36 rounded-xl bg-background py-2 shadow-composer">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ComposerAttachments>

export default meta
type Story = StoryObj<typeof meta>

const opacityOf = (element: Element) => getComputedStyle(element).opacity

/* A miniatura abre o visualizador; o X só aparece no hover ou no foco. */
export const ImageAttached: Story = {
  name: "Imagem anexada",
  play: async ({ args, canvas }) => {
    const remove = canvas.getByRole("button", {
      name: "Remover kit-natal-vitrine.jpg",
    })
    await expect(opacityOf(remove)).toBe("0")
    const open = canvas.getByRole("button", {
      name: "Abrir kit-natal-vitrine.jpg",
    })
    await userEvent.click(open)
    await expect(args.onOpen).toHaveBeenCalledWith("foto-1")
    open.blur()
    await userEvent.unhover(open)
    await waitFor(() => expect(opacityOf(remove)).toBe("0"))
  },
}

export const VideoAttached: Story = {
  name: "Vídeo anexado",
  args: { items: [video] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("0:24")).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Abrir unboxing-carla.mp4" }),
    ).toBeInTheDocument()
  },
}

/* A miniatura fica a 50% com a faixa "Enviando"; o leitor ouve o nome do arquivo. */
export const ImageUploading: Story = {
  name: "Imagem enviando",
  args: { items: [sending] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Enviando kit-natal-mesa.jpg",
    )
  },
}

/* O nome inteiro fica no title; remover não tira o foco de onde estava. */
export const FileAttached: Story = {
  name: "Arquivo anexado",
  args: { items: [guide] },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByTitle("guia-da-marca-2026.pdf")).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Remover guia-da-marca-2026.pdf" }),
    )
    await expect(args.onRemove).toHaveBeenCalledWith("pdf-1")
  },
}

export const FileUploading: Story = {
  name: "Arquivo enviando",
  args: { items: [prices] },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Enviando tabela-precos-natal.xlsx",
    )
  },
}

export const Failed: Story = {
  name: "Erro ao anexar",
  args: {
    items: [guide],
    error: "Não deu para anexar foto.heic: formato não aceito",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Não deu para anexar foto.heic: formato não aceito",
    )
  },
}

/* No composer compacto, um contador no lugar das miniaturas diz quantos são e quantos sobem. */
export const Compact: Story = {
  name: "Compacto (contador)",
  decorators: [
    (Story) => (
      <div className="w-[min(728px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <CompactComposer
      label="Mensagem para Mídia paga"
      value="Usa essas fotos no carrossel e segue o guia da marca"
      start={<AttachmentCount items={[photo, sending, guide]} />}
      end={
        <>
          <VoiceButton />
          <SendButton hasDraft uploading />
        </>
      }
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("3 anexos, 1 enviando")).toBeInTheDocument()
    await expect(canvas.getByText("3")).toBeVisible()
  },
}

/* O X aparece com o foco dentro da miniatura, como no hover (o evento sintético não liga o :hover). */
export const RemoveOnHover: Story = {
  name: "Remover no hover",
  args: {
    items: [{ ...photo, id: "foto-3", name: "arco-praia.jpg", src: arch.src }],
  },
  play: async ({ args, canvas }) => {
    const remove = canvas.getByRole("button", {
      name: "Remover arco-praia.jpg",
    })
    const tile = canvas.getByRole("button", { name: "Abrir arco-praia.jpg" })
    await userEvent.tab()
    await userEvent.tab()
    await expect(remove).toHaveFocus()
    await waitFor(() => expect(opacityOf(remove)).toBe("1"))
    await userEvent.keyboard("{Enter}")
    await expect(args.onRemove).toHaveBeenCalledWith("foto-3")
    remove.blur()
    await waitFor(() => expect(opacityOf(remove)).toBe("0"))
    await userEvent.click(tile)
    await expect(args.onOpen).toHaveBeenCalledWith("foto-3")
    await waitFor(() => expect(opacityOf(remove)).toBe("1"))
  },
}

/* Com uma foto subindo, Enter e o enviar esperam (`canSubmit` e `uploading` andam juntos); remover deixa
   o cursor no editor. */
type InComposerArgs = ComposerAttachmentsProps & {
  onSend?: (text: string) => void
}

export const InComposer: StoryObj<InComposerArgs> = {
  name: "No composer, com um anexo subindo",
  decorators: [
    (Story) => (
      <div className="w-[min(728px,calc(100vw-2rem))] p-3">
        <Story />
      </div>
    ),
  ],
  render: ({ onSend, ...args }) => (
    <Composer
      label="Mensagem para Mídia paga"
      defaultValue="Usa essas fotos no carrossel e segue o guia da marca"
      shortcut={null}
      canSubmit={false}
      onSubmit={(text) => onSend?.(text)}
      onCollapse={() => {}}
      tray={<ComposerAttachments {...args} />}
      start={
        <>
          <ComposerMenu />
          <ModelPicker models={models} />
        </>
      }
      end={
        <>
          <VoiceButton />
          <SendButton hasDraft uploading />
        </>
      }
    />
  ),
  args: { items: [photo, sending, guide], onSend: fn() },
  play: async ({ args, canvasElement }) => {
    const field = screen.getByRole("textbox", {
      name: "Mensagem para Mídia paga",
    })
    await userEvent.click(field)
    await userEvent.keyboard("{Enter}")
    await expect(args.onSend).not.toHaveBeenCalled()
    await userEvent.click(
      screen.getByRole("button", { name: "Remover kit-natal-vitrine.jpg" }),
    )
    await expect(args.onRemove).toHaveBeenCalledWith("foto-1")
    await expect(field).toHaveFocus()
    await waitFor(() =>
      expect(
        canvasElement.querySelector("[data-slot=composer-live]"),
      ).toHaveTextContent("kit-natal-vitrine.jpg removido"),
    )
    await expect(
      screen.getByRole("button", { name: "Enviar. Esperando os anexos" }),
    ).toHaveAttribute("aria-disabled", "true")
  },
}

/* Dois anexos com o mesmo nome: o segundo aparece como "nome 2", na tela e no nome dos botões. */
export const DuplicateNames: Story = {
  name: "Nomes repetidos",
  args: {
    items: [
      photo,
      { ...photo, id: "foto-4", src: arch.src },
      guide,
      { ...guide, id: "pdf-2" },
    ],
  },
  play: async ({ args, canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Abrir kit-natal-vitrine 2.jpg" }),
    ).toBeVisible()
    await expect(canvas.getByText("guia-da-marca-2026 2.pdf")).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Remover guia-da-marca-2026 2.pdf" }),
    )
    await expect(args.onRemove).toHaveBeenCalledWith("pdf-2")
  },
}

function UndoDemo(props: ComposerAttachmentsProps) {
  const [items, setItems] = React.useState(props.items)
  return (
    <ComposerAttachments
      {...props}
      items={items}
      onRemove={(id) => {
        props.onRemove?.(id)
        setItems((current) => current.filter((item) => item.id !== id))
      }}
      onRestore={(restored) => {
        props.onRestore?.(restored)
        setItems((current) =>
          props.items.filter(
            (item) => item.id === restored.id || current.includes(item),
          ),
        )
      }}
    />
  )
}

/* Com `onRestore`, remover mostra um toast com Desfazer, que devolve o anexo no mesmo lugar. */
export const UndoRemove: Story = {
  name: "Remover com desfazer",
  args: { items: [photo, video, guide], onRestore: fn() },
  decorators: [
    (Story) => (
      <>
        <Story />
        <Toaster />
      </>
    ),
  ],
  render: (args) => <UndoDemo {...args} />,
  play: async ({ args, canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Remover unboxing-carla.mp4" }),
    )
    await expect(args.onRemove).toHaveBeenCalledWith("video-1")
    await expect(canvas.queryByText("0:24")).toBeNull()
    await screen.findByText("unboxing-carla.mp4 removido")
    await userEvent.click(screen.getByRole("button", { name: "Desfazer" }))
    await expect(args.onRestore).toHaveBeenCalledWith(video)
    const tiles = canvas.getAllByRole("button", { name: /^Abrir/ })
    await expect(tiles.map((tile) => tile.getAttribute("aria-label"))).toEqual([
      "Abrir kit-natal-vitrine.jpg",
      "Abrir unboxing-carla.mp4",
    ])
  },
}

function KeyboardDemo(props: ComposerAttachmentsProps) {
  const [items, setItems] = React.useState(props.items)
  return (
    <Composer
      label="Mensagem para Mídia paga"
      shortcut={null}
      tray={
        <ComposerAttachments
          {...props}
          items={items}
          onRemove={(id) => {
            props.onRemove?.(id)
            setItems((current) => current.filter((item) => item.id !== id))
          }}
        />
      }
    />
  )
}

/* Pelo teclado, o X removido passa o foco ao X que ficou no lugar, ao anterior e, no último, ao editor. */
export const RemoveWithKeyboard: Story = {
  name: "Remover pelo teclado",
  args: { items: [photo, video, guide] },
  decorators: [
    (Story) => (
      <div className="w-[min(728px,calc(100vw-2rem))] p-3">
        <Story />
      </div>
    ),
  ],
  render: (args) => <KeyboardDemo {...args} />,
  play: async ({ args, canvas }) => {
    const remove = (name: string) =>
      canvas.getByRole("button", { name: `Remover ${name}` })
    remove("unboxing-carla.mp4").focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onRemove).toHaveBeenCalledWith("video-1")
    await waitFor(() => expect(remove("guia-da-marca-2026.pdf")).toHaveFocus())
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(remove("kit-natal-vitrine.jpg")).toHaveFocus())
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(
        canvas.getByRole("textbox", { name: "Mensagem para Mídia paga" }),
      ).toHaveFocus(),
    )
  },
}
