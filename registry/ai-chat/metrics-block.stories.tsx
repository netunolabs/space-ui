import type { Meta, StoryObj } from "@storybook/react-vite"
import { cn } from "cn"
import * as React from "react"
import { hydrateRoot, type Root } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import {
  type MetricStat,
  MetricsBlock,
  type MetricsTableProps,
} from "./metrics-block"

const now = "2026-12-11T15:00:00-03:00"

const stats: MetricStat[] = [
  {
    label: "Gasto",
    value: 8420.37,
    previous: 7135.9,
    kind: "currency",
    exact: "R$ 8.420,37 nos últimos 7 dias",
    definition: "Gasto: quanto a campanha usou da verba.",
    trend: [4, 5, 7, 6, 10, 11, 14, 16],
    question: "Por que o gasto subiu 18%?",
  },
  {
    label: "Alcance",
    value: 412318,
    previous: 378204,
    kind: "compact",
    better: "up",
    unit: "pessoas",
    exact: "412.318 pessoas",
    definition: "Alcance: pessoas diferentes que viram o anúncio.",
    trend: [6, 7, 6, 9, 8, 11, 10, 12],
    question: "De onde veio o alcance a mais?",
  },
  {
    label: "CPA",
    value: 23.4,
    previous: 20.89,
    kind: "currency-cents",
    better: "down",
    exact: "R$ 23,40 por compra",
    definition: "CPA: custo por aquisição.",
    trend: [5, 6, 5, 8, 9, 10, 11, 13],
    question: "Por que o CPA subiu?",
  },
  {
    label: "ROAS",
    value: 3.1,
    previous: 3.5,
    kind: "number",
    better: "up",
    change: "absolute",
    exact: "R$ 3,10 de receita para cada R$ 1",
    definition: "ROAS: retorno sobre o gasto com anúncios.",
    trend: [15, 14, 15, 12, 11, 9, 8, 6],
    question: "Como voltar o ROAS para 3,5?",
  },
]

const table: MetricsTableProps = {
  caption: "Conjuntos de anúncios da Campanha Natal 2026, últimos 7 dias",
  columns: [
    { id: "set", label: "Conjunto" },
    { id: "spend", label: "Gasto", kind: "currency-cents" },
    { id: "purchases", label: "Compras", kind: "integer" },
    { id: "cpa", label: "CPA", kind: "currency-cents" },
    { id: "roas", label: "ROAS", kind: "number" },
  ],
  rows: [
    {
      id: "interesses",
      cells: {
        set: "Interesses skincare",
        spend: 2630.37,
        purchases: 87,
        cpa: 30.23,
        roas: 2.4,
      },
    },
    {
      id: "lookalike",
      cells: {
        set: "Lookalike compradoras",
        spend: 3480,
        purchases: 131,
        cpa: 26.56,
        roas: 2.9,
      },
    },
    {
      id: "remarketing",
      cells: {
        set: "Remarketing 30 dias",
        spend: 2310,
        purchases: 142,
        cpa: 16.27,
        roas: 4.2,
      },
    },
  ],
  defaultSort: { column: "cpa", direction: "descending" },
}

function Surface({
  width = "w-[728px]",
  children,
}: {
  width?: string
  children: React.ReactNode
}) {
  return <div className={cn("max-w-full", width)}>{children}</div>
}

const meta = {
  title: "AI Chat/Mídia/Bloco de métricas",
  component: MetricsBlock,
  tags: ["autodocs"],
  args: {
    title: "Campanha Natal 2026",
    stats,
    now,
    updatedAt: "2026-12-11T13:00:00-03:00",
    link: {
      label: "Abrir no Meta Ads",
      href: "https://adsmanager.facebook.com/",
    },
    onAsk: fn(),
    onPeriodChange: fn(),
    onRefresh: fn(),
    onRetry: fn(),
  },
  render: (args) => (
    <Surface>
      <MetricsBlock {...args} />
    </Surface>
  ),
} satisfies Meta<typeof MetricsBlock>

export default meta
type Story = StoryObj<typeof meta>

/* O Intl separa "R$" do número com espaço fixo: o nome confere com qualquer espaço. */
const named = (text: string) =>
  new RegExp(
    `^${text.replace(/[$.*+?()|[\]{}^]/g, "\\$&").replace(/ /g, "\\s")}$`,
  )

const cpaLabel = named(
  "CPA R$ 23,40, subiu 12% em relação aos 7 dias anteriores, pior",
)

export const Loading: Story = {
  name: "Carregando",
  args: { status: "loading" },
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Carregando métricas" })
    await expect(group).toHaveAttribute("aria-busy", "true")
    await expect(within(group).getByText("CPA")).toBeVisible()
    await expect(canvas.queryByRole("button", { name: /^CPA/ })).toBeNull()
    await expect(canvas.getAllByText("atualizando…")[0]).toBeVisible()
  },
}

export const Ready: Story = {
  name: "Pronto",
  play: async ({ canvas, args }) => {
    const cpa = canvas.getByRole("button", { name: cpaLabel })
    await expect(cpa).toHaveTextContent("+12% pior")
    await expect(
      canvas.getByRole("button", {
        name: named(
          "Alcance 412 mil pessoas, subiu 9% em relação aos 7 dias anteriores, melhor",
        ),
      }),
    ).toBeVisible()
    const roas = canvas.getByRole("button", {
      name: named("ROAS 3,1, caiu 0,4 em relação aos 7 dias anteriores, pior"),
    })
    await expect(roas).toBeVisible()
    await expect(roas).toHaveTextContent("−0,4 pior")
    await expect(
      canvas.getByRole("button", {
        name: named(
          "Gasto R$ 8.420, subiu 18% em relação aos 7 dias anteriores",
        ),
      }),
    ).toBeVisible()
    await userEvent.hover(cpa)
    await waitFor(() =>
      expect(
        screen.getByText(/Antes: R\$\s20,89\. CPA: custo por aquisição\./),
      ).toBeVisible(),
    )
    await userEvent.click(cpa)
    await expect(args.onAsk).toHaveBeenCalledWith("Por que o CPA subiu?")
    await userEvent.unhover(cpa)
    await userEvent.click(
      canvas.getByRole("button", { name: "Período: Últimos 7 dias" }),
    )
    await userEvent.click(
      await screen.findByRole("menuitemradio", { name: "Últimos 30 dias" }),
    )
    await expect(args.onPeriodChange).toHaveBeenCalledWith("30d")
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await expect(
      canvas.getByRole("button", {
        name: named(
          "CPA R$ 23,40, subiu 12% em relação aos 30 dias anteriores, pior",
        ),
      }),
    ).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Período: Últimos 30 dias" }),
    )
    await userEvent.click(
      await screen.findByRole("menuitemradio", { name: "Últimos 7 dias" }),
    )
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    const link = canvas.getByRole("link", {
      name: "Abrir no Meta Ads (abre numa aba nova)",
    })
    await expect(link).toHaveAttribute("target", "_blank")
    canvas.getByRole("button", { name: "Período: Últimos 7 dias" }).focus()
    const cell = canvas.getByRole("button", { name: cpaLabel })
    for (let step = 0; step < 8 && document.activeElement !== cell; step++)
      await userEvent.tab()
    await expect(cell).toHaveFocus()
    await waitFor(() =>
      expect(
        screen.getByText(/Antes: R\$\s20,89\. CPA: custo por aquisição\./),
      ).toBeVisible(),
    )
    await userEvent.keyboard("{Escape}")
    cell.blur()
  },
}

export const Partial: Story = {
  name: "Dados parciais (uma plataforma falhou)",
  args: {
    title: "Conta Lumi · Meta Ads e Google Ads",
    platforms: ["meta", "google"],
    partial: "Não veio o Google Ads · os números abaixo são só do Meta Ads",
  },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole("img", { name: "Google Ads" })).toBeVisible()
    await expect(canvas.getByText(/Não veio o Google Ads/)).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    )
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await expect(canvas.getByRole("button", { name: cpaLabel })).toBeVisible()
  },
}

export const Stale: Story = {
  name: "Desatualizado (mais de 24 h)",
  args: { updatedAt: "2026-12-10T13:00:00-03:00" },
  play: async ({ canvasElement, args }) => {
    const header = within(
      canvasElement.querySelector<HTMLElement>(
        '[data-slot="metrics-block"] > div',
      ) ?? canvasElement,
    )
    const stamp = header.getByText(/atualizado ontem, 13:00/)
    await expect(stamp).toHaveAttribute("data-stale", "true")
    await userEvent.click(header.getByRole("button", { name: "Atualizar" }))
    await expect(args.onRefresh).toHaveBeenCalledOnce()
  },
}

/* O HTML do servidor hidrata 1 min depois: o "atualizado há" só entra no cliente, sem divergir do servidor. */
export const Hydrated: Story = {
  name: "Hidratado depois do servidor",
  render: () => <div data-testid="ssr" />,
  play: async ({ canvas }) => {
    const realNow = Date.now
    const start = realNow()
    let shift = 0
    let root: Root | undefined
    Date.now = () => realNow() + shift
    try {
      const tree = (
        <MetricsBlock
          title="Campanha Natal 2026"
          stats={stats}
          updatedAt={start - 30_000}
        />
      )
      const host = canvas.getByTestId("ssr")
      host.innerHTML = renderToString(tree)
      await expect(host).toHaveTextContent("Campanha Natal 2026")
      shift = 60_000
      const errors: unknown[] = []
      root = hydrateRoot(host, tree, {
        onRecoverableError: (error) => errors.push(error),
      })
      await waitFor(() =>
        expect(host).toHaveTextContent(/atualizado há 1\smin/),
      )
      await expect(errors).toEqual([])
    } finally {
      Date.now = realNow
      root?.unmount()
    }
  },
}

/* Com movimento reduzido, os esqueletos e o "atualizando…" ficam parados. */
export const LoadingReduced: Story = {
  name: "Carregando, com movimento reduzido",
  args: { status: "loading" },
  render: (args) => (
    <div data-motion="reduce">
      <Surface>
        <MetricsBlock {...args} />
      </Surface>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const moving = canvasElement.querySelectorAll(
      "[data-slot=skeleton], [data-slot=shine-text]",
    )
    await expect(moving.length).toBeGreaterThan(8)
    for (const element of moving)
      await expect(getComputedStyle(element).animationName).toBe("none")
  },
}

/* Sem link, a hora fica no cabeçalho da coluna larga e o rodapé não vira uma faixa vazia; estreita, ela desce. */
export const WithoutLink: Story = {
  name: "Sem link (a hora fica no cabeçalho)",
  args: { link: undefined },
  play: async ({ canvas, canvasElement }) => {
    const footer = canvasElement.querySelector(
      "[data-slot=metrics-block-footer]",
    ) as HTMLElement
    await expect(footer.checkVisibility()).toBe(false)
    const stamp = () =>
      canvas
        .getAllByText(/atualizado há 2\sh/)
        .filter((element) => element.checkVisibility())
    await expect(stamp()).toHaveLength(1)
    await expect(footer).not.toContainElement(stamp()[0])
    const frame = footer.closest("[data-slot=metrics-block]")
      ?.parentElement as HTMLElement
    frame.style.width = "360px"
    await waitFor(() => expect(footer.checkVisibility()).toBe(true))
    await expect(footer).toContainElement(stamp()[0])
    frame.style.width = ""
    await waitFor(() => expect(footer.checkVisibility()).toBe(false))
  },
}

export const Empty: Story = {
  name: "Vazio (sem veiculação)",
  args: {
    status: "empty",
    emptyMessage:
      "A campanha não veiculou nos últimos 7 dias. Ela está pausada desde seg, 30 nov.",
    emptyAction: { label: "Reativar campanha", onClick: fn() },
  },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText(/A campanha não veiculou/)).toBeVisible()
    await expect(canvas.queryByRole("button", { name: /^CPA/ })).toBeNull()
    await userEvent.click(
      canvas.getByRole("button", { name: "Reativar campanha" }),
    )
    await expect(args.emptyAction?.onClick).toHaveBeenCalledOnce()
  },
}

export const SortedTable: Story = {
  name: "Tabela ordenada",
  args: { table },
  play: async ({ canvas }) => {
    const grid = canvas.getByRole("table")
    const firstRow = () => within(grid).getAllByRole("row")[1]
    await expect(
      within(grid).getByRole("columnheader", { name: "CPA" }),
    ).toHaveAttribute("aria-sort", "descending")
    await expect(grid.querySelector("caption")).toHaveTextContent(
      "ordenados por CPA, do maior para o menor",
    )
    await expect(firstRow()).toHaveTextContent("Interesses skincare")
    await userEvent.click(within(grid).getByRole("button", { name: "Gasto" }))
    await expect(
      within(grid).getByRole("columnheader", { name: "Gasto" }),
    ).toHaveAttribute("aria-sort", "descending")
    await expect(firstRow()).toHaveTextContent("Lookalike compradoras")
    await userEvent.click(within(grid).getByRole("button", { name: "Gasto" }))
    await expect(firstRow()).toHaveTextContent("Remarketing 30 dias")
    await expect(grid.querySelector("caption")).toHaveTextContent(
      "ordenados por Gasto, do menor para o maior",
    )
    await userEvent.click(within(grid).getByRole("button", { name: "CPA" }))
    await expect(firstRow()).toHaveTextContent("R$ 30,23")
  },
}

/* Coluna de texto começa de A a Z, e a legenda diz isso; a numérica, do maior para o menor. */
export const SortedByText: Story = {
  name: "Tabela ordenada por texto",
  args: { table: { ...table, defaultSort: null } },
  play: async ({ canvas }) => {
    const grid = canvas.getByRole("table")
    const caption = grid.querySelector("caption")
    const firstRow = () => within(grid).getAllByRole("row")[1]
    await userEvent.click(
      within(grid).getByRole("button", { name: "Conjunto" }),
    )
    await expect(
      within(grid).getByRole("columnheader", { name: "Conjunto" }),
    ).toHaveAttribute("aria-sort", "ascending")
    await expect(caption).toHaveTextContent("ordenados por Conjunto, de A a Z")
    await expect(firstRow()).toHaveTextContent("Interesses skincare")
    await userEvent.click(
      within(grid).getByRole("button", { name: "Conjunto" }),
    )
    await expect(caption).toHaveTextContent("ordenados por Conjunto, de Z a A")
    await expect(firstRow()).toHaveTextContent("Remarketing 30 dias")
    await userEvent.click(within(grid).getByRole("button", { name: "Compras" }))
    await expect(
      within(grid).getByRole("columnheader", { name: "Compras" }),
    ).toHaveAttribute("aria-sort", "descending")
    await expect(firstRow()).toHaveTextContent("Remarketing 30 dias")
  },
}

const partialTable: MetricsTableProps = {
  ...table,
  rows: [
    ...table.rows,
    {
      id: "advantage",
      cells: { set: "Advantage+ teste", spend: 120, purchases: 0 },
    },
  ],
}

/* A célula que o app não mandou vira um traço, sem NaN; na ordem, a linha dela fica no fim. */
export const MissingCell: Story = {
  name: "Tabela com célula faltando",
  args: { table: partialTable },
  play: async ({ canvas }) => {
    const grid = canvas.getByRole("table")
    const rows = () => within(grid).getAllByRole("row")
    await expect(grid).not.toHaveTextContent(/NaN|undefined/)
    await expect(rows().at(-1)).toHaveTextContent("Advantage+ teste")
    await expect(
      within(rows().at(-1) as HTMLElement).getAllByText("—"),
    ).toHaveLength(2)
    await userEvent.click(within(grid).getByRole("button", { name: "CPA" }))
    await expect(
      within(grid).getByRole("columnheader", { name: "CPA" }),
    ).toHaveAttribute("aria-sort", "ascending")
    await expect(rows()[1]).toHaveTextContent("Remarketing 30 dias")
    await expect(rows().at(-1)).toHaveTextContent("Advantage+ teste")
  },
}

/* Período anterior zerado não vira "+∞%" nem "NaN%"; sem `question`, a célula só abre o tooltip. */
export const ZeroBase: Story = {
  name: "Sem base de comparação (período anterior zerado)",
  args: {
    title: "Campanha Reels Natal",
    stats: [
      {
        label: "Compras",
        value: 12,
        previous: 0,
        better: "up",
        kind: "number",
        question: "De onde vieram as primeiras compras?",
      },
      { label: "Gasto", value: 0, previous: 0, kind: "currency" },
      { label: "Alcance", value: 18400, previous: 0, kind: "compact" },
    ],
  },
  play: async ({ canvas, canvasElement, args }) => {
    const block = canvasElement.querySelector('[data-slot="metrics-block"]')
    await expect(block?.textContent).not.toMatch(/∞|NaN/)
    const buy = canvas.getByRole("button", {
      name: named(
        "Compras 12, subiu de 0 em relação aos 7 dias anteriores, melhor",
      ),
    })
    await expect(buy).toHaveTextContent("antes 0 · melhor")
    await userEvent.click(buy)
    await expect(args.onAsk).toHaveBeenCalledWith(
      "De onde vieram as primeiras compras?",
    )
    const spend = canvas.getByText(
      named("Gasto R$ 0, igual em relação aos 7 dias anteriores"),
    )
    const cell = spend.closest<HTMLElement>('[data-slot="metric-stat"]')
    await expect(cell?.tagName).toBe("DIV")
    await expect(cell).toHaveAttribute("tabindex", "0")
    await expect(canvas.queryByRole("button", { name: /^Gasto/ })).toBeNull()
    const group = canvas.getByRole("group", {
      name: named("Gasto R$ 0, igual em relação aos 7 dias anteriores"),
    })
    await expect(group).toBe(cell)
    group.focus()
    await waitFor(() => expect(group).toHaveAccessibleDescription(/^R\$\s0,00/))
    group.blur()
    await expect(
      canvas.getByText(
        named("Alcance 18,4 mil, subiu de 0 em relação aos 7 dias anteriores"),
      ),
    ).toBeInTheDocument()
  },
}

/* Lucro negativo que encolhe é melhora; a diferença absoluta que arredonda a zero sai sem "%". */
export const NegativeBase: Story = {
  name: "Base negativa e variação mínima",
  args: {
    title: "Loja Lumi",
    stats: [
      {
        label: "Lucro",
        value: -50,
        previous: -200,
        kind: "currency",
        better: "up",
      },
      {
        label: "ROAS",
        value: 3.12,
        previous: 3.1,
        kind: "number",
        better: "up",
        change: "absolute",
      },
    ],
  },
  play: async ({ canvas }) => {
    const profit = canvas.getByText(
      named("Lucro −R$ 50, subiu 75% em relação aos 7 dias anteriores, melhor"),
    )
    await expect(profit.closest('[data-slot="metric-stat"]')).toHaveTextContent(
      "+75% melhor",
    )
    const roas = canvas.getByText(
      named("ROAS 3,1, igual em relação aos 7 dias anteriores"),
    )
    const delta = roas.closest('[data-slot="metric-stat"]')?.lastElementChild
    await expect(delta).toHaveTextContent(/^0$/)
  },
}

/* A 360px a grade fica em duas colunas e a tabela rola: vira região com o nome da legenda e recebe Tab. */
export const Phone: Story = {
  name: "No celular (360px)",
  args: { table },
  render: (args) => (
    <Surface width="w-[360px]">
      <MetricsBlock {...args} />
    </Surface>
  ),
  play: async ({ canvas, canvasElement }) => {
    const stamps = canvas.getAllByText("atualizado há 2 h", {
      normalizer: (text) => text.replace(/\s+/g, " ").trim(),
    })
    const visible = stamps.filter((stamp) => stamp.checkVisibility())
    await expect(visible).toHaveLength(1)
    await expect(
      visible[0].closest('[data-slot="metrics-block"] > div:last-child'),
    ).not.toBeNull()
    const cells = canvasElement.querySelectorAll('[data-slot="metric-stat"]')
    await expect(cells[2].getBoundingClientRect().top).toBeGreaterThan(
      cells[0].getBoundingClientRect().bottom - 1,
    )
    const scroller = await canvas.findByRole("region", { name: table.caption })
    await expect(scroller).toHaveAttribute("tabindex", "0")
    await expect(within(scroller).getByRole("table")).toBeVisible()
  },
}

/* Só da story: o app atualiza os números quando a pessoa pede, como faria o servidor. */
function Refreshing(args: React.ComponentProps<typeof MetricsBlock>) {
  const [refreshing, setRefreshing] = React.useState(false)
  return (
    <Surface>
      <MetricsBlock
        {...args}
        refreshing={refreshing}
        onRefresh={() => setRefreshing(true)}
      />
    </Surface>
  )
}

/* Aperta o botão pelo teclado e espera `done`: o botão some, e o foco tem de ficar no bloco. */
async function pressKeepsFocus(
  root: HTMLElement,
  name: string,
  done: () => unknown,
) {
  const block = root.querySelector<HTMLElement>('[data-slot="metrics-block"]')
  within(block ?? root)
    .getAllByRole("button", { name })[0]
    .focus()
  await userEvent.keyboard("{Enter}")
  await waitFor(done)
  await expect(block).toHaveFocus()
}

/* "Atualizar" some enquanto atualiza: o foco fica no bloco, e não cai no body. */
export const RefreshKeepsFocus: Story = {
  name: "Atualizar pelo teclado, com o foco no bloco",
  args: { updatedAt: "2026-12-10T13:00:00-03:00" },
  render: (args) => <Refreshing {...args} />,
  play: ({ canvasElement }) =>
    pressKeepsFocus(canvasElement, "Atualizar", () =>
      expect(
        within(canvasElement).getAllByText("atualizando…")[0],
      ).toBeVisible(),
    ),
}

/* Só da story: o app busca de novo sem `refreshing`, e a hora nova chega com o status ainda em "ready". */
function Refetching(args: React.ComponentProps<typeof MetricsBlock>) {
  const [updatedAt, setUpdatedAt] = React.useState(args.updatedAt)
  return (
    <Surface>
      <MetricsBlock
        {...args}
        updatedAt={updatedAt}
        onRefresh={() => setUpdatedAt(args.now)}
      />
    </Surface>
  )
}

/* Sem `refreshing`, "Atualizar" só some quando a hora nova chega: o foco ainda vai ao bloco. */
export const RefetchKeepsFocus: Story = {
  name: "Atualizar sem refreshing, com o foco no bloco",
  args: { updatedAt: "2026-12-10T13:00:00-03:00" },
  render: (args) => <Refetching {...args} />,
  play: ({ canvasElement }) =>
    pressKeepsFocus(canvasElement, "Atualizar", () =>
      expect(
        within(canvasElement).queryByRole("button", { name: "Atualizar" }),
      ).toBeNull(),
    ),
}

/* Só da story: o Google Ads chega na segunda tentativa, e o aviso de parciais sai depois de atualizar. */
function Retrying(args: React.ComponentProps<typeof MetricsBlock>) {
  const [step, setStep] = React.useState<"partial" | "retrying" | "complete">(
    "partial",
  )
  React.useEffect(() => {
    if (step !== "retrying") return
    const timer = setTimeout(() => setStep("complete"), 200)
    return () => clearTimeout(timer)
  }, [step])
  return (
    <Surface>
      <MetricsBlock
        {...args}
        partial={step === "complete" ? undefined : args.partial}
        refreshing={step === "retrying"}
        onRetry={() => setStep("retrying")}
      />
    </Surface>
  )
}

/* "Tentar de novo" fica na tela enquanto atualiza e some depois: o foco ainda vai ao bloco. */
export const RetryKeepsFocus: Story = {
  name: "Tentar de novo pelo teclado, com o foco no bloco",
  args: {
    platforms: ["meta", "google"],
    partial: "Não veio o Google Ads · os números abaixo são só do Meta Ads",
  },
  render: (args) => <Retrying {...args} />,
  play: ({ canvasElement }) =>
    pressKeepsFocus(canvasElement, "Tentar de novo", () =>
      expect(within(canvasElement).queryByText(/Não veio/)).toBeNull(),
    ),
}
