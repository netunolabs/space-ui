import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import {
  formatCompact,
  formatCount,
  formatCurrency,
  formatDateRange,
  formatDay,
} from "./chat-format"
import { ChatTime } from "./chat-time"
import { PlatformQuery, PlatformQueryTable } from "./platform-query"

const surface = "rounded-xl p-3 ring-1 ring-border"

const NOW = "2026-12-10T14:40:00-03:00"

const metricsVerb = {
  running: "Consultando métricas no Meta Ads",
  done: "Consultou métricas no Meta Ads",
  failed: "Consultar métricas no Meta Ads",
}

const meta = {
  title: "AI Chat/Trabalho/Consulta a uma plataforma",
  component: PlatformQuery,
  tags: ["autodocs"],
  args: {
    platform: "meta",
    verb: metricsVerb,
    object: "Campanha Natal 2026, últimos 7 dias",
  },
  argTypes: {
    status: {
      control: "select",
      options: ["running", "done", "error", "stopped", "waiting"],
    },
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className={`${parameters.narrow ? "w-[360px]" : "w-[min(784px,calc(100vw-2rem))]"} ${surface}`}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PlatformQuery>

export default meta
type Story = StoryObj<typeof meta>

const header = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-header]")

const titleOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-title]")

const params = [
  { label: "Conta", value: "Lumi Cosméticos" },
  {
    label: "Período",
    value: formatDateRange("2026-12-03", "2026-12-09", { now: NOW }),
  },
  { label: "Campos", value: "alcance, CPA e gasto" },
]

const adSets = [
  ["Mulheres 25 a 44, SP", 48_200, 12.4, 1234.56],
  ["Interesse em skincare", 31_700, 14.85, 987.3],
  ["Lookalike de clientes", 22_100, 16.2, 845],
  ["Remarketing 30 dias", 9800, 7.35, 412.9],
] as const

const adSetTable = (
  <PlatformQueryTable
    label="Tabela: conjuntos da Campanha Natal 2026"
    columns={[
      { key: "set", label: "Conjunto" },
      { key: "reach", label: "Alcance", align: "end" },
      { key: "cpa", label: "CPA", align: "end" },
      { key: "spend", label: "Gasto", align: "end" },
    ]}
    rows={adSets.map(([set, reach, cpa, spend]) => ({
      id: set,
      set,
      reach: formatCompact(reach),
      cpa: formatCurrency(cpa),
      spend: formatCurrency(spend),
    }))}
  />
)

const raw = `{
  "conta": "act_2841093",
  "campanha": "Natal 2026",
  "periodo": { "inicio": "2026-12-03", "fim": "2026-12-09" },
  "campos": ["reach", "cost_per_action", "spend"],
  "linhas": 4
}`

const comments = [
  ["@ana.souza", "Amei o kit! Chega antes do dia 24?", "09:12"],
  ["@carol.mendes", "Comprei pra minha mãe, ela vai amar", "09:40"],
  ["@julia_f", "Tem versão sem perfume?", "10:03"],
  ["@bruna.lima", "O sérum é o mesmo do kit de novembro?", "10:21"],
  ["@patricia.r", "Achei caro pelo tamanho", "11:05"],
  ["@mari.costa", "Que embalagem linda!", "11:30"],
  ["@lu.andrade", "Frete grátis pra Recife?", "12:14"],
  ["@fernanda.s", "Já pedi o meu, chegou em 2 dias", "13:02"],
  ["@rafa.oliveira", "Dá pra trocar o hidratante pelo protetor?", "13:47"],
  ["@thais.m", "Melhor presente de amigo secreto", "14:10"],
] as const

const updated = (
  <>
    Atualizado às{" "}
    <ChatTime date="2026-12-10T14:32:00-03:00" className="text-inherit" />
  </>
)

export const Running: Story = {
  name: "Consultando (brilho)",
  render: function Render(args) {
    const [startedAt] = React.useState(() => Date.now() - 14_000)
    return <PlatformQuery {...args} status="running" startedAt={startedAt} />
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=shine-text]"),
    ).toHaveAttribute("data-active")
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Consultando métricas no Meta Ads · Campanha Natal 2026, últimos 7 dias",
    )
    await expect(canvasElement.querySelector("time")).toHaveTextContent(
      /1[45] s/,
    )
  },
}

/* Apagada; abre com os parâmetros numa lista de chave e valor e o resultado numa frase. */
export const Done: Story = {
  name: "Consultou",
  args: {
    status: "done",
    duration: 3,
    params,
    note: `${formatCount(4, "conjunto", "conjuntos")}, ${formatCurrency(3479.76)} gastos no período`,
  },
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", {
      name: /^Consultou métricas no Meta Ads · Campanha Natal 2026/,
    })
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "finished")
    await userEvent.click(button)
    const conta = await waitFor(() => canvas.getByText("Conta"))
    await expect(conta.tagName).toBe("DT")
    await expect(canvas.getByText("Lumi Cosméticos").tagName).toBe("DD")
    await waitFor(() => expect(canvas.getByText("3 a 9 dez")).toBeVisible())
    await userEvent.click(button)
    await waitFor(() => expect(canvas.queryByText("Conta")).toBeNull())
    button.blur()
  },
}

export const Failed: Story = {
  name: "Falhou",
  args: {
    status: "error",
    object: "Campanha Natal 2026",
    duration: 30,
    reason:
      "O Meta Ads não respondeu em 30 s. Os números da conversa podem estar desatualizados.",
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("falhou")).toHaveClass(
      "text-status-danger-text",
    )
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Consultar métricas no Meta Ads · Campanha Natal 2026: falhou",
    )
    const button = canvas.getByRole("button")
    await userEvent.click(button)
    await waitFor(() =>
      expect(canvas.getByText(/não respondeu em 30 s/)).toBeVisible(),
    )
    await userEvent.click(button)
    button.blur()
  },
}

/* A mesma linha falha com os parâmetros ainda nas props: o porquê toma o lugar do cartão. */
export const FailedWithParams: Story = {
  name: "Falhou, com os parâmetros da leitura",
  args: { ...Failed.args, params },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button")
    await userEvent.click(button)
    await waitFor(() =>
      expect(canvas.getByText(/não respondeu em 30 s/)).toBeVisible(),
    )
    await expect(canvas.queryByText("Conta")).toBeNull()
    await userEvent.click(button)
    button.blur()
  },
}

export const Stopped: Story = {
  name: "Interrompida",
  args: {
    platform: "google",
    verb: {
      running: "Consultando métricas no Google Ads",
      done: "Consultou métricas no Google Ads",
      failed: "Consultar métricas no Google Ads",
    },
    object: "Pesquisa Kit Natal",
    status: "stopped",
    duration: 5,
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(canvas.getByText("interrompido")).toBeVisible()
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Consultar métricas no Google Ads · Pesquisa Kit Natal: interrompido",
    )
  },
}

/* Esperando a pessoa: força total e o verbo brilha; o ícone da plataforma fica na cor dele. */
export const Waiting: Story = {
  name: "Aguardando permissão",
  args: {
    platform: "tiktok",
    verb: "Aguardando permissão para consultar o TikTok",
    object: undefined,
    status: "waiting",
  },
  play: async ({ canvasElement }) => {
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "strong")
    await expect(
      canvasElement.querySelector("[data-slot=shine-text]"),
    ).toHaveAttribute("data-active")
    await expect(
      canvasElement.querySelector("[data-slot=icon-box]"),
    ).toHaveAttribute("data-tone", "inherit")
  },
}

/* Parâmetros, tabela compacta e "Ver dados brutos", que abre o JSON em mono e volta. */
export const Expanded: Story = {
  name: "Expandida com parâmetros e resultado",
  args: {
    status: "done",
    duration: 3,
    defaultOpen: true,
    params,
    result: adSetTable,
    raw,
    note: updated,
    resultLabel: "Resultado da consulta ao Meta Ads",
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("columnheader", { name: "Alcance" }),
    ).toHaveClass("text-right")
    await expect(canvas.getByText("R$ 1.234,56")).toBeVisible()
    const toggle = canvas.getByRole("button", { name: "Ver dados brutos" })
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    await expect(toggle).toHaveTextContent("Esconder dados brutos")
    const json = await waitFor(() => canvas.getByText(/act_2841093/))
    await expect(getComputedStyle(json).fontSize).toBe("12px")
    await userEvent.click(toggle)
    await expect(canvas.queryByText(/act_2841093/)).toBeNull()
    await expect(toggle).toHaveTextContent("Ver dados brutos")
    toggle.blur()
  },
}

/* A caixa para em 288px com esmaecido embaixo, rola pelo teclado e avisa o corte. */
export const Partial: Story = {
  name: "Resultado parcial",
  args: {
    platform: "instagram",
    verb: {
      running: "Consultando comentários no Instagram",
      done: "Consultou comentários no Instagram",
    },
    object: "carrossel Kit Natal",
    status: "done",
    duration: 4,
    defaultOpen: true,
    params: [
      { label: "Conta", value: "@lumicosmeticos" },
      {
        label: "Post",
        value: `Carrossel Kit Natal, ${formatDay("2026-12-03")}`,
      },
      { label: "Campos", value: "perfil, comentário e hora" },
    ],
    result: (
      <PlatformQueryTable
        label="Tabela: comentários do carrossel Kit Natal"
        columns={[
          { key: "who", label: "Perfil" },
          { key: "text", label: "Comentário", wrap: true },
          { key: "at", label: "Hora", align: "end" },
        ]}
        rows={comments.map(([who, text, at]) => ({ id: who, who, text, at }))}
      />
    ),
    partial: { shown: 10, total: 148 },
    note: (
      <>
        atualizado às{" "}
        <ChatTime date="2026-12-10T14:32:00-03:00" className="text-inherit" />
      </>
    ),
    onShowAll: fn(),
    resultLabel: "Comentários consultados no Instagram",
  },
  play: async ({ args, canvas, canvasElement }) => {
    const region = await waitFor(() =>
      canvas.getByRole("region", {
        name: "Comentários consultados no Instagram",
      }),
    )
    await expect(region.getBoundingClientRect().height).toBe(288)
    await waitFor(() =>
      expect(
        canvasElement.querySelector(
          "[data-slot=detail-box-fade][data-side=bottom]",
        ),
      ).toHaveAttribute("data-shown"),
    )
    await expect(canvas.getByText(/Mostrando 10 de 148 linhas/)).toBeVisible()
    await userEvent.tab()
    await userEvent.tab()
    await expect(region).toHaveFocus()
    await userEvent.click(canvas.getByRole("button", { name: "Ver todos" }))
    await expect(args.onShowAll).toHaveBeenCalledOnce()
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* Mostrou tudo, o "Ver todos" sai: o foco fica no cartão, e não volta para a página. */
export const ShowAllLeaves: Story = {
  name: "Ver todos some e o foco fica no cartão",
  render: function Render(args) {
    const [whole, setWhole] = React.useState(false)
    return (
      <PlatformQuery
        {...args}
        defaultOpen
        params={params}
        result={adSetTable}
        partial={whole ? undefined : { shown: 2, total: adSets.length }}
        onShowAll={whole ? undefined : () => setWhole(true)}
      />
    )
  },
  play: async ({ canvas, canvasElement }) => {
    canvas.getByRole("button", { name: "Ver todos" }).focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(canvas.queryByRole("button", { name: "Ver todos" })).toBeNull(),
    )
    await waitFor(() =>
      expect(
        canvasElement.querySelector("[data-slot=chat-card]"),
      ).toHaveFocus(),
    )
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* Colunas que chegam depois, com a caixa do mesmo tamanho, acendem o esmaecido da direita. */
export const GrowingTable: Story = {
  name: "Tabela que ganha colunas no celular",
  parameters: { narrow: true },
  render: function Render() {
    const [wide, setWide] = React.useState(false)
    const columns = [
      { key: "set", label: "Conjunto" },
      { key: "reach", label: "Alcance", align: "end" as const },
    ]
    const extra = [
      { key: "cpa", label: "Custo por compra", align: "end" as const },
      { key: "spend", label: "Gasto no período", align: "end" as const },
    ]
    return (
      <>
        <PlatformQueryTable
          label="Tabela: conjuntos da Campanha Natal 2026"
          columns={wide ? [...columns, ...extra] : columns}
          rows={adSets.map(([set, reach, cpa, spend]) => ({
            id: set,
            set,
            reach: formatCompact(reach),
            cpa: formatCurrency(cpa),
            spend: formatCurrency(spend),
          }))}
        />
        <button type="button" onClick={() => setWide(true)}>
          Mais colunas
        </button>
      </>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const edge = canvasElement.querySelector(
      "[data-slot=detail-box-fade][data-side=end]",
    )
    await expect(edge).not.toHaveAttribute("data-shown")
    await userEvent.click(canvas.getByRole("button", { name: "Mais colunas" }))
    await waitFor(() => expect(edge).toHaveAttribute("data-shown"))
  },
}

/* Em 360px a tabela rola de lado com o esmaecido da direita, e o JSON quebra a linha em vez de rolar. */
export const Mobile: Story = {
  name: "No celular",
  parameters: { narrow: true },
  args: {
    status: "done",
    duration: 3,
    defaultOpen: true,
    params,
    result: adSetTable,
    raw,
    note: updated,
    resultLabel: "Resultado da consulta ao Meta Ads",
  },
  play: async ({ canvas }) => {
    const table = await waitFor(() =>
      canvas.getByRole("region", {
        name: "Tabela: conjuntos da Campanha Natal 2026",
      }),
    )
    const edge = table.parentElement?.querySelector(
      ":scope > [data-slot=detail-box-fade][data-side=end]",
    )
    await waitFor(() => expect(edge).toHaveAttribute("data-shown"))
    await expect(
      getComputedStyle(canvas.getByText("Conjunto")).paddingLeft,
    ).toBe("8px")
    table.scrollLeft = table.scrollWidth
    await waitFor(() => expect(edge).not.toHaveAttribute("data-shown"))
    table.scrollLeft = 0
    const toggle = canvas.getByRole("button", { name: "Ver dados brutos" })
    await userEvent.click(toggle)
    const json = await waitFor(() => canvas.getByText(/act_2841093/))
    await expect(json.tagName).toBe("PRE")
    await expect(json.scrollWidth).toBeLessThanOrEqual(json.clientWidth + 1)
    toggle.blur()
  },
}
