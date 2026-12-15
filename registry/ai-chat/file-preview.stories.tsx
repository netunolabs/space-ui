import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, spyOn, userEvent, waitFor } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import { AgentAvatar } from "./agent-avatar"
import { formatCurrency, formatNumber } from "./chat-format"
import {
  FilePreview,
  FilePreviewDocument,
  FilePreviewImage,
  FilePreviewPage,
  type FilePreviewProps,
  type FilePreviewState,
  FilePreviewTable,
  FilePreviewVideo,
} from "./file-preview"

const meta = {
  title: "AI Chat/Mídia/Prévia de arquivo",
  component: FilePreview,
  tags: ["autodocs"],
  args: {
    name: "briefing-natal.pdf",
    onDownload: fn(),
    onOpenExternal: fn(),
    onModeChange: fn(),
    onRetry: fn(),
  },
  decorators: [
    (Story) => (
      <div className="h-[340px] w-[min(440px,calc(100vw-2rem))] overflow-hidden rounded-xl ring-1 ring-border">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FilePreview>

export default meta
type Story = StoryObj<typeof meta>

const briefing = [
  {
    title: "Objetivo",
    text: "Vender 1.200 Kits Natal entre 1 e 24 de dezembro, com ROAS acima de 3 nas campanhas do Meta Ads.",
  },
  {
    title: "Mensagem",
    text: "Presente que cuida de quem você ama. Entrega em 2 dias úteis nas capitais e frete grátis acima de R$ 150.",
  },
  {
    title: "Canais",
    text: "Instagram (feed, Reels e Stories), TikTok e anúncios no Meta Ads. LinkedIn só para vendas corporativas.",
  },
  {
    title: "Tom",
    text: "Caloroso e direto, sem promessa de resultado de tratamento.",
  },
]

const campaigns: [string, number, number][] = [
  ["Natal 2026 · Remarketing", 2310, 142],
  ["Natal 2026 · Lookalike", 3480, 131],
  ["Natal 2026 · Interesses", 2630.37, 87],
  ["Black Friday · Remarketing", 4120.5, 268],
  ["Black Friday · Lookalike", 5890, 301],
  ["Black Friday · Vídeo", 1980.4, 64],
  ["Sempre ativa · Marca", 1240, 22],
  ["Sempre ativa · Catálogo", 3365.8, 198],
  ["Lançamento sérum", 2750, 117],
  ["Dia do Cliente", 890.1, 41],
]

const sheetColumns = [
  { label: "Campanha" },
  { label: "Gasto", numeric: true },
  { label: "Conversões", numeric: true },
]

const sheetRows = campaigns.map(([name, spend, conversions]) => [
  name,
  formatCurrency(spend),
  formatNumber(conversions),
])

const sheetCsv = [
  "Campanha;Gasto;Conversões",
  ...campaigns.map((row) => row.join(";")),
].join("\n")

function Sheet() {
  return <FilePreviewTable columns={sheetColumns} rows={sheetRows} />
}

const sheetNote = (
  <>
    Mostrando 200 de 1.482 linhas · gerado pela
    <AgentAvatar hue="marte" size={14} />
    Exportação de dados
  </>
)

export const Loading: Story = {
  name: "Carregando",
  args: { state: "loading" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("status", { name: "Carregando a prévia" }),
    ).toBeInTheDocument()
    await expect(
      canvas.queryByRole("button", { name: "Copiar conteúdo" }),
    ).not.toBeInTheDocument()
    await expect(canvas.getByRole("region")).toHaveAccessibleName(
      "Prévia de briefing-natal.pdf",
    )
  },
}

/* Com movimento reduzido, as seis barras do esqueleto ficam paradas. */
export const LoadingReduced: Story = {
  name: "Carregando, com movimento reduzido",
  args: { state: "loading" },
  render: (args) => (
    <div data-motion="reduce" className="h-full">
      <FilePreview {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const bars = canvas
      .getByRole("status", { name: "Carregando a prévia" })
      .querySelectorAll("[data-slot=skeleton]")
    await expect(bars).toHaveLength(6)
    for (const bar of bars)
      await expect(getComputedStyle(bar).animationName).toBe("none")
  },
}

/* Um PNG com transparência fica sobre o xadrez. Baixar e Abrir fora chamam o app. */
export const Image: Story = {
  name: "Imagem",
  args: {
    name: "perfil-lumi-natal.png",
    note: "1080 × 1080 · 412 KB",
    children: (
      <FilePreviewImage
        src={sampleImages[3].src}
        alt="Foto de perfil da Lumi para o Natal, recortada em círculo"
        className="size-[220px] rounded-full object-cover"
      />
    ),
  },
  play: async ({ args, canvas }) => {
    await expect(
      canvas.getByRole("img", { name: /Foto de perfil da Lumi/ }),
    ).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Baixar" }))
    await expect(args.onDownload).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole("button", { name: "Abrir fora" }))
    await expect(args.onOpenExternal).toHaveBeenCalledOnce()
    await expect(canvas.getByText("1080 × 1080 · 412 KB")).toBeVisible()
  },
}

/* A foto maior que o painel encolhe até caber inteira, centrada no xadrez, sem rolagem. */
export const LargeImage: Story = {
  name: "Imagem maior que o painel",
  args: {
    name: "capa-campanha-verao.jpg",
    note: "1600 × 1244 · 1,2 MB",
    children: (
      <FilePreviewImage src={sampleImages[7].src} alt={sampleImages[7].alt} />
    ),
  },
  play: async ({ canvas }) => {
    const image = canvas.getByRole<HTMLImageElement>("img")
    await waitFor(() => expect(image.naturalWidth).toBeGreaterThan(0))
    const body = image.closest("section > div:nth-child(2)")
    if (!body) throw new Error("sem o corpo da prévia")
    await waitFor(() =>
      expect(body.scrollHeight).toBeLessThanOrEqual(body.clientHeight),
    )
    const box = image.getBoundingClientRect()
    const frame = body.getBoundingClientRect()
    await expect(box.bottom).toBeLessThanOrEqual(frame.bottom)
    await expect(box.right).toBeLessThanOrEqual(frame.right)
  },
}

/* Prévia e Texto num seletor; copiar põe o texto na área de transferência e anuncia. */
export const Pdf: Story = {
  name: "PDF",
  args: {
    copyText: briefing
      .map((part) => `${part.title}\n${part.text}`)
      .join("\n\n"),
    text: briefing.slice(0, 2).map((part) => (
      <p key={part.title}>
        <b className="font-semibold">{part.title}</b>
        <br />
        {part.text}
      </p>
    )),
    children: (
      <FilePreviewDocument page={1} pageCount={4}>
        <FilePreviewPage aria-label="Página 1 de briefing-natal.pdf">
          <p className="text-[15px] leading-5 font-semibold">
            Briefing Natal 2026
          </p>
          <p className="text-paper-muted">
            Lumi Cosméticos · versão de 2 de dezembro
          </p>
          {briefing.map((part) => (
            <React.Fragment key={part.title}>
              <p className="mt-1 text-[10px] leading-[14px] font-semibold">
                {part.title}
              </p>
              <p className="text-paper-muted">{part.text}</p>
            </React.Fragment>
          ))}
        </FilePreviewPage>
      </FilePreviewDocument>
    ),
  },
  play: async ({ args, canvas, canvasElement }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const preview = canvas.getByRole("radio", { name: "Prévia" })
    const body = { name: "Conteúdo de briefing-natal.pdf" }
    await expect(preview).toBeChecked()
    await expect(canvas.getByText("Página 1 de 4")).toBeVisible()
    await expect(await canvas.findByRole("region", body)).toBeInTheDocument()
    await userEvent.click(canvas.getByRole("radio", { name: "Texto" }))
    await expect(args.onModeChange).toHaveBeenLastCalledWith("text")
    await expect(canvas.queryByText("Página 1 de 4")).not.toBeInTheDocument()
    await waitFor(() =>
      expect(canvas.queryByRole("region", body)).not.toBeInTheDocument(),
    )
    await expect(canvas.getByText(/Vender 1.200 Kits Natal/)).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Copiar conteúdo" }),
    )
    await expect(write).toHaveBeenCalledWith(args.copyText)
    const live = canvasElement.querySelector("[data-slot=copy-announcer]")
    await waitFor(() => expect(live).toHaveTextContent("Conteúdo copiado"))
    await userEvent.click(preview)
    await expect(args.onModeChange).toHaveBeenLastCalledWith("preview")
    await expect(canvas.getByText("Página 1 de 4")).toBeVisible()
    await expect(await canvas.findByRole("region", body)).toBeInTheDocument()
    write.mockRestore()
  },
}

/* A tabela rola por baixo do cabeçalho fixo, e a área que rola entra no Tab. */
export const Spreadsheet: Story = {
  name: "Planilha (CSV ou XLSX)",
  args: {
    name: "relatorio-novembro.xlsx",
    copyText: sheetCsv,
    note: sheetNote,
    children: <Sheet />,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("columnheader")).toHaveLength(3)
    await expect(
      canvas.getByRole("cell", { name: /2\.310,00/ }),
    ).toBeInTheDocument()
    const body = await canvas.findByRole("region", {
      name: "Conteúdo de relatorio-novembro.xlsx",
    })
    await expect(body).toHaveAttribute("tabindex", "0")
    await expect(
      canvas.getByText(/Mostrando 200 de 1.482 linhas/),
    ).toBeVisible()
    const [first] = canvas.getAllByRole("columnheader")
    await expect(getComputedStyle(first).position).toBe("sticky")
    body.scrollTop = 120
    await waitFor(() => expect(body.scrollTop).toBeGreaterThan(0))
    await expect(first.getBoundingClientRect().top).toBe(
      body.getBoundingClientRect().top,
    )
    body.scrollTop = 0
  },
}

type ConsoleSpy = { mock: { calls: unknown[][] }; mockRestore: () => void }

let consoleError: ConsoleSpy | undefined

/* Um CSV com dois cabeçalhos iguais mostra as duas colunas, sem chave repetida para o React. */
export const RepeatedHeaders: Story = {
  name: "Planilha com cabeçalhos repetidos",
  args: {
    name: "export-meta-ads.csv",
    children: (
      <FilePreviewTable
        columns={[
          { label: "Campanha" },
          { label: "Valor", numeric: true },
          { label: "Valor", numeric: true },
        ]}
        rows={[["Natal 2026 · Remarketing", "R$ 2.310,00", "R$ 1.980,40"]]}
      />
    ),
  },
  beforeEach: () => {
    consoleError = spyOn(console, "error")
    return () => consoleError?.mockRestore()
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getAllByRole("columnheader", { name: "Valor" }),
    ).toHaveLength(2)
    const repeated = (consoleError?.mock.calls ?? []).filter(([message]) =>
      String(message).includes("same key"),
    )
    await expect(repeated).toHaveLength(0)
  },
}

const longName =
  "relatorio-de-desempenho-das-campanhas-de-natal-novembro-2026-versao-final.xlsx"

/* O nome comprido corta com reticências no cabeçalho, e o title guarda o nome inteiro. */
export const LongName: Story = {
  name: "Nome comprido (cortado no cabeçalho)",
  args: { name: longName, children: <Sheet /> },
  play: async ({ canvas }) => {
    const title = canvas.getByTitle(longName)
    await expect(title).toHaveTextContent(longName)
    await expect(getComputedStyle(title).textOverflow).toBe("ellipsis")
    await expect(title.scrollWidth).toBeGreaterThan(title.clientWidth)
    await expect(canvas.getByRole("button", { name: "Baixar" })).toBeVisible()
  },
}

export const Video: Story = {
  name: "Vídeo",
  args: {
    name: "unboxing-kit-natal.mp4",
    children: (
      <FilePreviewVideo
        poster={sampleImages[6].src}
        aria-label="Vídeo do unboxing do Kit Natal"
        className="object-cover"
      />
    ),
  },
  play: async ({ canvasElement }) => {
    const video = canvasElement.querySelector("video")
    await expect(video).toHaveAttribute("controls")
    await expect(video).toHaveAttribute("poster", sampleImages[6].src)
  },
}

export const Unsupported: Story = {
  name: "Tipo sem prévia",
  args: {
    name: "materiais-natal.zip",
    state: "unsupported",
    size: "12 MB",
    onOpenExternal: undefined,
  },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByText("12 MB · ZIP")).toBeVisible()
    await expect(
      canvas.getByText("Este tipo de arquivo não tem prévia"),
    ).toBeVisible()
    const [, inBody] = canvas.getAllByRole("button", { name: "Baixar" })
    await userEvent.click(inBody)
    await expect(args.onDownload).toHaveBeenCalledOnce()
  },
}

/* Um arquivo que começa com ponto não tem extensão: a linha mostra só o peso, sem repetir o nome. */
export const Dotfile: Story = {
  name: "Tipo sem prévia, nome com ponto inicial",
  args: {
    name: ".gitignore",
    state: "unsupported",
    size: "1 KB",
    onOpenExternal: undefined,
  },
  play: async ({ canvas }) => {
    const unsupported = canvas.getByText("Este tipo de arquivo não tem prévia")
    await expect(unsupported.previousElementSibling).toHaveTextContent(/^1 KB$/)
  },
}

export const NotFound: Story = {
  name: "Não encontrado",
  args: { name: "fotos-campanha-antiga.zip", state: "not-found" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Não achei esse arquivo. Ele pode ter sido apagado ou movido.",
    )
    await expect(canvas.queryByRole("button")).not.toBeInTheDocument()
  },
}

/* O app troca o estado a cada tentativa; o "ok" diz se ela volta pronta ou com erro de novo. */
function Retrying({ args, ok }: { args: FilePreviewProps; ok: boolean }) {
  const [state, setState] = React.useState<FilePreviewState>("error")
  return (
    <FilePreview
      {...args}
      name="verba-dezembro.xlsx"
      state={state}
      onRetry={() => {
        args.onRetry?.()
        setState("loading")
        window.setTimeout(() => setState(ok ? "ready" : "error"), 300)
      }}
    >
      <Sheet />
    </FilePreview>
  )
}

/* Enquanto carrega, o foco espera na prévia; se der erro de novo, volta para Tentar de novo. */
export const Failed: Story = {
  name: "Erro",
  render: (args) => <Retrying args={args} ok={false} />,
  play: async ({ args, canvas }) => {
    const alert = canvas.getByRole("alert")
    await expect(alert).toHaveTextContent("Não deu para abrir a prévia.")
    await userEvent.click(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    )
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await expect(
      canvas.getByRole("region", { name: "Prévia de verba-dezembro.xlsx" }),
    ).toHaveFocus()
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Tentar de novo" }),
      ).toHaveFocus(),
    )
  },
}

export const RetryWorks: Story = {
  name: "Erro, e tentar de novo funciona",
  render: (args) => <Retrying args={args} ok />,
  play: async ({ args, canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    )
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await expect(
      canvas.getByRole("status", { name: "Carregando a prévia" }),
    ).toBeInTheDocument()
    const preview = canvas.getByRole("region", {
      name: "Prévia de verba-dezembro.xlsx",
    })
    await expect(preview).toHaveFocus()
    await waitFor(() =>
      expect(canvas.getAllByRole("columnheader")).toHaveLength(3),
    )
    await expect(preview).toHaveFocus()
    await expect(
      await canvas.findByRole("region", {
        name: "Conteúdo de verba-dezembro.xlsx",
      }),
    ).toHaveAttribute("tabindex", "0")
  },
}
