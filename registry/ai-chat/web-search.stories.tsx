import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor } from "storybook/test"

import { hoverValue } from "./fixtures/css-rules"
import { StepsSummary } from "./steps-summary"
import { WebSearch, type WebSearchProps } from "./web-search"

type SearchArgs = Extract<WebSearchProps, { query: string }>

const surface = "rounded-xl p-3 ring-1 ring-border"

const meta = {
  title: "AI Chat/Trabalho/Pesquisa na web",
  component: WebSearch,
  tags: ["autodocs"],
  args: { query: "kit presente skincare natal 2026" },
  argTypes: {
    status: {
      control: "select",
      options: ["running", "done", "error", "stopped"],
    },
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className={`flex ${parameters.narrow ? "w-[360px]" : "w-[min(784px,calc(100vw-2rem))]"} flex-col ${surface}`}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<SearchArgs>

export default meta
type Story = StoryObj<typeof meta>

const titleOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-title]")

const newsPage = "https://noticias.example.com/economia/varejo-natal"
const salesPage = "https://negocios.example.com/negocios/vendas-de-natal-2026"
const pages = [
  newsPage,
  salesPage,
  "https://marketing.example.com/marketing/presentes-de-natal-2026",
  "https://financas.example.com/consumo/ticket-medio-natal",
  "https://jornal.example.com/economia/compras-de-natal-2026",
]

/* O termo entre aspas na tinta do verbo; o tempo só aparece depois de 1 s. */
export const Searching: Story = {
  name: "Pesquisando (brilho)",
  render: function Render(args) {
    const [startedAt] = React.useState(() => Date.now() - 14_000)
    return <WebSearch {...args} status="running" startedAt={startedAt} />
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(canvas.getByText("Pesquisando")).toHaveAttribute("data-active")
    const query = canvas.getByText("“kit presente skincare natal 2026”")
    await expect(getComputedStyle(query).fontWeight).toBe("400")
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Pesquisando “kit presente skincare natal 2026”",
    )
    await expect(canvasElement.querySelector("time")).toHaveTextContent(
      /1[45] s/,
    )
  },
}

export const Searched: Story = {
  name: "Pesquisou",
  args: { status: "done", duration: 2 },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Pesquisou")).not.toHaveAttribute(
      "data-active",
    )
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Pesquisou “kit presente skincare natal 2026”",
    )
    await expect(canvas.getByText("2 s")).toBeVisible()
  },
}

/* O domínio é link para uma aba nova, sublinhado só no hover; o caminho fica ao lado. */
export const Opening: Story = {
  name: "Abrindo página",
  render: function Render() {
    const [startedAt] = React.useState(() => Date.now() - 15_000)
    return <WebSearch url={salesPage} status="running" startedAt={startedAt} />
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Abrindo")).toHaveAttribute("data-active")
    const link = canvas.getByRole("link", {
      name: "negocios.example.com (abre numa aba nova)",
    })
    await expect(link).toHaveAttribute("href", salesPage)
    await expect(link).toHaveAttribute("target", "_blank")
    await expect(
      canvas.getByText("/negocios/vendas-de-natal-2026"),
    ).toBeVisible()
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      `Abrindo ${salesPage}`,
    )
  },
}

export const Opened: Story = {
  name: "Abriu página",
  render: () => <WebSearch url={newsPage} />,
  play: async ({ canvas, canvasElement }) => {
    const link = canvas.getByRole("link", {
      name: "noticias.example.com (abre numa aba nova)",
    })
    await expect(getComputedStyle(link).textDecorationLine).toBe("none")
    await expect(hoverValue(link, "text-decoration-line")).toBe("underline")
    await expect(
      hoverValue(
        canvas.getByText("/economia/varejo-natal"),
        "text-decoration-line",
      ),
    ).toBeUndefined()
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      `Abriu ${newsPage}`,
    )
    await userEvent.tab()
    await expect(link).toHaveFocus()
    link.blur()
  },
}

/* Um endereço que não é http(s), vindo do agente ou da página aberta, aparece como texto e não vira link. */
export const NotAWebPage: Story = {
  name: "Endereço que não é da web",
  render: () => (
    <>
      <WebSearch url="javascript:alert(1)" />
      <WebSearch url="data:text/html,oi" />
      <WebSearch url="negocios.example.com/vendas" />
    </>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("link")).toBeNull()
    await expect(canvas.getByText("javascript:alert(1)")).toBeVisible()
    await expect(canvas.getByText("data:text/html,oi")).toBeVisible()
    await expect(canvas.getByText("negocios.example.com/vendas")).toBeVisible()
  },
}

export const Failed: Story = {
  name: "Falhou",
  render: () => <WebSearch url={salesPage} status="error" />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Abrir")).toBeVisible()
    await expect(canvas.getByText("falhou")).toHaveClass(
      "text-status-danger-text",
    )
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      `Abrir ${salesPage}: falhou`,
    )
  },
}

export const Stopped: Story = {
  name: "Interrompida",
  args: { query: "tendências de presente de Natal 2026", status: "stopped" },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Pesquisar")).toBeVisible()
    await expect(canvas.getByText("interrompido")).toBeVisible()
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Pesquisar “tendências de presente de Natal 2026”: interrompido",
    )
  },
}

/* Várias seguidas viram um resumo de etapas, que abre com cada linha sem recuo. */
export const Folded: Story = {
  name: "Várias seguidas, num resumo",
  render: () => (
    <StepsSummary
      segments={[
        { verb: "Pesquisou", object: "3 termos" },
        { verb: "Abriu", object: "5 páginas" },
      ]}
    >
      <WebSearch query="kit presente skincare natal 2026" duration={2} />
      <WebSearch query="ticket médio presente natal 2026" />
      <WebSearch query="skincare masculino presente" />
      {pages.map((url) => (
        <WebSearch key={url} url={url} />
      ))}
    </StepsSummary>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", {
      name: "Pesquisou 3 termos, abriu 5 páginas",
    })
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await userEvent.click(button)
    await waitFor(() =>
      expect(
        canvas.getByRole("link", {
          name: "negocios.example.com (abre numa aba nova)",
        }),
      ).toBeVisible(),
    )
    await expect(canvas.getAllByRole("link")).toHaveLength(5)
    await expect(canvas.getAllByText(/^“.+”$/)).toHaveLength(3)
    await userEvent.click(button)
    await expect(button).toHaveAttribute("aria-expanded", "false")
    button.blur()
  },
}

const longQuery =
  "kit presente skincare natal 2026 para mãe e sogra até R$ 150 com frete grátis"

/* No celular o termo longo corta com reticências; o `title` guarda a pesquisa inteira. */
export const LongQuery: Story = {
  name: "Termo longo, cortado",
  parameters: { narrow: true },
  args: { query: longQuery, status: "done", duration: 3 },
  play: async ({ canvas, canvasElement }) => {
    const title = titleOf(canvasElement) as HTMLElement
    await expect(title).toHaveAttribute("title", `Pesquisou “${longQuery}”`)
    await expect(getComputedStyle(title).textOverflow).toBe("ellipsis")
    await expect(title.scrollWidth).toBeGreaterThan(title.clientWidth)
    await expect(canvas.getByText("3 s")).toBeVisible()
    const frame = canvasElement.firstElementChild as HTMLElement
    await expect(frame.scrollWidth).toBeLessThanOrEqual(frame.clientWidth)
  },
}
