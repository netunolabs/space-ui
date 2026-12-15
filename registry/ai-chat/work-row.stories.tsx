import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconChartBar,
  IconLock,
  IconMessageCircle,
  IconPalette,
  IconPencil,
  IconPhoto,
  IconSearch,
  IconUserPlus,
} from "@tabler/icons-react"
import * as React from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { expect, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import { AgentAvatar } from "./agent-avatar"
import {
  STATUS_WORDS,
  verbFor,
  WorkRow,
  WorkRowDuration,
  WorkRowHeader,
  WorkRowIcon,
  WorkRowLines,
  WorkRowNested,
  WorkRowNote,
  WorkRowObject,
  WorkRowPanel,
  WorkRowPill,
  WorkRowRoot,
  WorkRowStatusText,
  WorkRowTally,
  WorkRowTitle,
  WorkRowVerb,
} from "./work-row"

const surface = "rounded-xl p-3 ring-1 ring-border"

const meta = {
  title: "AI Chat/Trabalho/Linha de trabalho",
  component: WorkRow,
  tags: ["autodocs"],
  args: {
    icon: IconChartBar,
    verb: { running: "Consultando", done: "Consultou" },
    object: "métricas de 3 campanhas no Meta Ads",
  },
  argTypes: {
    status: {
      control: "select",
      options: ["running", "done", "error", "stopped", "waiting"],
    },
  },
  decorators: [
    (Story) => (
      <div className={`w-[min(784px,calc(100vw-2rem))] ${surface}`}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof WorkRow>

export default meta
type Story = StoryObj<typeof meta>

const metrics = (
  <WorkRowLines>
    <p>
      <b>Kit Natal</b>: 48,2 mil de alcance, CPA de R$ 12,40, R$ 1.234,56 gastos
    </p>
    <p>
      <b>Sérum C</b>: 21,7 mil de alcance, CPA de R$ 18,90, R$ 864,10 gastos
    </p>
    <p>
      <b>Remarketing dezembro</b>: 9,8 mil de alcance, CPA de R$ 7,35, R$ 412,90
      gastos
    </p>
    <WorkRowNote>Meta Ads, 3 a 9 dez. Atualizado às 14:32.</WorkRowNote>
  </WorkRowLines>
)

const header = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-header]")

const titleOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-title]")

const chevronOpacity = (root: HTMLElement) =>
  getComputedStyle(
    header(root)?.querySelector("[data-slot=work-row-chevron]") as Element,
  ).opacity

/* O verbo brilha, o tempo corre a cada segundo e o detalhe já pode abrir. */
export const Running: Story = {
  name: "Em andamento",
  render: function Render(args) {
    const [startedAt] = React.useState(() => Date.now() - 6000)
    return (
      <WorkRow {...args} status="running" startedAt={startedAt}>
        <WorkRowLines>
          <p>
            <b>Kit Natal</b>: 48,2 mil de alcance, CPA de R$ 12,40
          </p>
          <p>
            <b>Sérum C</b>: 21,7 mil de alcance, CPA de R$ 18,90
          </p>
          <WorkRowNote>Buscando Remarketing dezembro…</WorkRowNote>
        </WorkRowLines>
      </WorkRow>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "live")
    await expect(
      canvasElement.querySelector("[data-slot=shine-text]"),
    ).toHaveAttribute("data-active")
    const time = canvasElement.querySelector("time")
    await expect(time).toHaveTextContent(/[67] s/)
    await waitFor(() => expect(time).toHaveTextContent(/[78] s/), {
      timeout: 2500,
    })
    await expect(
      canvas.getByRole("button", { name: /Consultando métricas/ }),
    ).toHaveAttribute("aria-expanded", "false")
  },
}

/* Terminada, a linha apaga e a seta só aparece no hover ou no foco. O `title` fica no texto:
   no botão, o leitor ouviria o nome de novo. */
export const Done: Story = {
  name: "Concluída e recolhida",
  args: { status: "done", duration: 7, children: metrics },
  play: async ({ canvas, canvasElement }) => {
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "finished")
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Consultou métricas de 3 campanhas no Meta Ads",
    )
    const touch = matchMedia("(hover: none)").matches
    await expect(chevronOpacity(canvasElement)).toBe(touch ? "1" : "0")
    const button = canvas.getByRole("button", {
      name: "Consultou métricas de 3 campanhas no Meta Ads 7 segundos",
    })
    await expect(button).toBeVisible()
    await expect(button).not.toHaveAttribute("title")
    await expect(button).not.toHaveAccessibleDescription()
  },
}

/* O foco do teclado dá o mesmo destaque do hover: um degrau de tinta e a seta. */
export const Hover: Story = {
  name: "Hover com a seta",
  args: { status: "done", duration: 7, children: metrics },
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await expect(header(canvasElement)).toHaveFocus()
    await waitFor(() => expect(chevronOpacity(canvasElement)).toBe("1"))
  },
}

/* Enter e Espaço alternam; o detalhe abre na linha aninhada. Fechado, ele sai do DOM e o Tab passa. */
export const Expanded: Story = {
  name: "Expandida",
  args: { status: "done", duration: 7, defaultOpen: true, children: metrics },
  play: async ({ canvas, canvasElement }) => {
    const button = header(canvasElement) as HTMLElement
    const panel = () =>
      canvasElement.querySelector("[data-slot=work-row-panel]")
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(panel()).toBeInTheDocument()
    await expect(canvas.getByText("Kit Natal")).toBeVisible()
    await userEvent.click(button)
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await waitFor(() => expect(panel()).toBeNull())
    await userEvent.tab()
    await expect(canvasElement.contains(document.activeElement)).toBe(false)
    button.focus()
    await userEvent.keyboard("{Enter}")
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await userEvent.keyboard(" ")
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(canvas.getByText("Kit Natal")).toBeVisible())
    button.blur()
  },
}

export const Failed: Story = {
  name: "Com erro",
  args: {
    icon: IconMessageCircle,
    verb: { running: "Lendo", done: "Leu", failed: "Ler" },
    object: "comentários do carrossel Kit Natal",
    status: "error",
    duration: 12,
    children: (
      <WorkRowLines>
        <p>
          O Instagram não respondeu em 12 s. Vou tentar de novo antes de seguir.
        </p>
      </WorkRowLines>
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("falhou")).toBeVisible()
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Ler comentários do carrossel Kit Natal: falhou",
    )
  },
}

export const Stopped: Story = {
  name: "Interrompida",
  args: {
    icon: IconPalette,
    verb: { running: "Gerando", done: "Gerou", failed: "Gerar" },
    object: "imagem 3 de 4 do Kit Natal",
    status: "stopped",
    duration: 18,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("interrompido")).toBeVisible()
    await expect(canvas.queryByRole("button")).toBeNull()
  },
}

/* Força total e cadeado âmbar: nunca apaga enquanto espera. */
export const Waiting: Story = {
  name: "Aguardando aprovação",
  args: {
    icon: IconLock,
    verb: "Aguardando aprovação para publicar",
    object: "carrossel Kit Natal no @lumicosmeticos",
    status: "waiting",
  },
  play: async ({ canvasElement }) => {
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "strong")
    await expect(
      canvasElement.querySelector("[data-slot=icon-box]"),
    ).toHaveAttribute("data-tone", "warning")
  },
}

/* Sem detalhe não há botão, seta nem hover. */
export const Static: Story = {
  name: "Estática",
  args: {
    icon: IconPhoto,
    verb: "Abriu",
    object: "o banco de imagens da Lumi Cosméticos",
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(header(canvasElement)?.querySelectorAll("svg")).toHaveLength(1)
  },
}

/* Correndo sem `startedAt`, a duração parada não aparece; e um detalhe "" não vira botão nem painel. */
export const RunningWithoutStart: Story = {
  name: "Em andamento sem início",
  args: { status: "running", duration: 7, children: "" },
  play: async ({ canvas, canvasElement }) => {
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "live")
    await expect(canvasElement.querySelector("time")).toBeNull()
    await expect(canvas.queryByText(/7 s/)).toBeNull()
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=work-row-panel]"),
    ).toBeNull()
  },
}

/* Um detalhe só com espaços, como o começo de um texto em streaming, também não abre painel. */
export const BlankDetail: Story = {
  name: "Detalhe só com espaços",
  args: { status: "done", duration: 7, children: " \n " },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=work-row-panel]"),
    ).toBeNull()
  },
}

/* Em 360px só o título trunca; a duração continua à vista. */
export const Mobile: Story = {
  name: "No celular",
  decorators: [
    (Story) => (
      <div className={`w-[360px] ${surface}`}>
        <Story />
      </div>
    ),
  ],
  args: {
    icon: IconMessageCircle,
    verb: "Leu",
    object: "48 comentários do carrossel Kit Natal no @lumicosmeticos",
    duration: 3,
    children: (
      <WorkRowLines>
        <p>41 elogios, 5 perguntas sobre entrega e 2 reclamações de preço.</p>
      </WorkRowLines>
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    const title = titleOf(canvasElement)
    await expect(title?.scrollWidth).toBeGreaterThan(title?.clientWidth ?? 0)
    await expect(canvas.getByText("3 s")).toBeVisible()
  },
}

/* Controlada de fora: o verbo troca de tempo quando a etapa termina. */
export const Controlled: Story = {
  name: "Controlada",
  render: function Render(args) {
    const [open, setOpen] = React.useState(false)
    const [finished, setFinished] = React.useState(false)
    return (
      <div className="grid gap-3">
        <WorkRow
          {...args}
          status={finished ? "done" : "running"}
          duration={finished ? 7 : undefined}
          open={open}
          onOpenChange={setOpen}
        >
          {metrics}
        </WorkRow>
        <div className="flex gap-2">
          <Button size="xs" variant="outline" onClick={() => setOpen(!open)}>
            {open ? "Fechar detalhe" : "Abrir detalhe"}
          </Button>
          <Button size="xs" variant="outline" onClick={() => setFinished(true)}>
            Terminar etapa
          </Button>
        </div>
      </div>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Consultando")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Abrir detalhe" }))
    await expect(header(canvasElement)).toHaveAttribute("aria-expanded", "true")
    await userEvent.click(
      canvas.getByRole("button", { name: "Terminar etapa" }),
    )
    await expect(canvas.getByText("Consultou")).toBeVisible()
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "finished")
  },
}

/* Montada com as partes: sem ícone, dois verbos e o que falhou. Um resumo com erro não apaga. */
export const Segments: Story = {
  name: "Sem ícone e com vários segmentos",
  render: () => (
    <WorkRowRoot status="error" tone="live" collapsible>
      <WorkRowHeader>
        <WorkRowTitle title="Leu 48 comentários, consultou métricas de 6 posts, 1 falhou">
          <WorkRowVerb>Leu</WorkRowVerb>{" "}
          <WorkRowObject>48 comentários</WorkRowObject>
          <WorkRowVerb>,</WorkRowVerb> <WorkRowVerb>consultou</WorkRowVerb>{" "}
          <WorkRowObject>métricas de 6 posts</WorkRowObject>
        </WorkRowTitle>
        <WorkRowStatusText tone="danger">(1 falhou)</WorkRowStatusText>
      </WorkRowHeader>
      <WorkRowPanel>
        <WorkRowNested variant="flush">
          <WorkRow
            icon={IconMessageCircle}
            verb="Leu"
            object="48 comentários do carrossel Kit Natal"
            duration={3}
          />
          <WorkRow
            icon={IconChartBar}
            verb="Consultou métricas de"
            object="5 posts de dezembro"
            duration={8}
          />
          <WorkRow
            icon={IconChartBar}
            verb="Consultar métricas do"
            object="Reels Presente em 3 passos"
            status="error"
          />
        </WorkRowNested>
      </WorkRowPanel>
    </WorkRowRoot>
  ),
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", {
      name: "Leu 48 comentários, consultou métricas de 6 posts (1 falhou)",
    })
    await expect(button).toHaveAttribute("data-tone", "live")
    await expect(button.querySelector("[data-slot=icon-box]")).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=shine-text][data-active]"),
    ).toBeNull()
    await userEvent.click(button)
    const nested = await waitFor(() => {
      const element = canvasElement.querySelector<HTMLElement>(
        "[data-slot=work-row-nested] > [data-slot=work-row] > [data-slot=work-row-header]",
      )
      if (!element) throw new Error("sem linha aninhada")
      return element
    })
    await expect(getComputedStyle(nested).paddingLeft).toBe("0px")
    await waitFor(() => expect(canvas.getByText("falhou")).toBeVisible())
    button.blur()
  },
}

/* O objeto em pílula (o post, o agente chamado) e uma contagem à direita. */
export const PillAndTally: Story = {
  name: "Com pílula e contagem",
  render: () => (
    <div className="grid">
      <WorkRowRoot>
        <WorkRowHeader>
          <WorkRowIcon icon={IconPencil} />
          <WorkRowTitle title="Alterou a legenda do carrossel Kit Natal, mais 2 hashtags">
            <WorkRowVerb>Alterou a legenda do</WorkRowVerb>{" "}
            <WorkRowPill>
              <IconPhoto aria-hidden="true" />
              Carrossel Kit Natal
            </WorkRowPill>
          </WorkRowTitle>
          <WorkRowTally>
            <span className="text-status-success-text">+2</span> hashtags
          </WorkRowTally>
        </WorkRowHeader>
      </WorkRowRoot>
      <WorkRowRoot status="waiting">
        <WorkRowHeader>
          <WorkRowIcon icon={IconLock} />
          <WorkRowTitle title="Aguardando aprovação para alterar o orçamento da Campanha Natal 2026, de R$ 1.200 para R$ 1.600 por dia">
            <WorkRowVerb>
              Aguardando aprovação para alterar o orçamento da
            </WorkRowVerb>{" "}
            <WorkRowObject>Campanha Natal 2026</WorkRowObject>
          </WorkRowTitle>
          <WorkRowTally>R$ 1.200 → R$ 1.600/dia</WorkRowTally>
        </WorkRowHeader>
      </WorkRowRoot>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const pill = canvasElement.querySelector<HTMLElement>(
      "[data-slot=work-row-pill]",
    )
    await expect(pill?.getBoundingClientRect().height).toBe(20)
    await expect(
      pill?.querySelector("svg")?.getBoundingClientRect().width,
    ).toBe(14)
    const tallies = canvasElement.querySelectorAll<HTMLElement>(
      "[data-slot=work-row-tally]",
    )
    await expect(tallies).toHaveLength(2)
    await expect(getComputedStyle(tallies[0] as HTMLElement).fontSize).toBe(
      "13px",
    )
  },
}

/* "recusou" em âmbar: o agente chamado disse não, com o motivo no detalhe. */
export const Refused: Story = {
  name: "Recusou em âmbar",
  render: () => (
    <WorkRowRoot status="done" collapsible defaultOpen>
      <WorkRowHeader>
        <WorkRowIcon icon={IconUserPlus} />
        <WorkRowTitle title="Chamou Controle de verba: subir a verba do Kit Natal, recusou">
          <WorkRowVerb>Chamou</WorkRowVerb>{" "}
          <WorkRowPill>
            <AgentAvatar hue="nebulosa" size={14} />
            Controle de verba
          </WorkRowPill>{" "}
          <WorkRowVerb>(subir a verba do Kit Natal)</WorkRowVerb>
        </WorkRowTitle>
        <WorkRowDuration seconds={9} />
        <WorkRowStatusText tone="warning">recusou</WorkRowStatusText>
      </WorkRowHeader>
      <WorkRowPanel>
        <WorkRowNested>
          <WorkRowLines>
            <p>
              Não subo a verba antes de o limite de dezembro ser definido. Hoje
              não há teto para a conta da Lumi.
            </p>
          </WorkRowLines>
        </WorkRowNested>
      </WorkRowPanel>
    </WorkRowRoot>
  ),
  play: async ({ canvas }) => {
    const word = canvas.getByText("recusou")
    await expect(word).toHaveAttribute("data-tone", "warning")
    await expect(word).toHaveClass("text-status-warning-text")
    await expect(canvas.getByText(/Não subo a verba/)).toBeVisible()
  },
}

/* Um link no título não cabe num <button>: a linha com link fica estática, sem detalhe. */
export const LinkInTitle: Story = {
  name: "Com link no título",
  render: () => (
    <WorkRowRoot>
      <WorkRowHeader>
        <WorkRowIcon icon={IconSearch} />
        <WorkRowTitle title="Leu a página Tendências de presente de Natal 2026">
          <WorkRowVerb>Leu a página</WorkRowVerb>{" "}
          <a
            href="https://trends.google.com/"
            className="rounded-xs font-medium text-(--wr-obj) underline decoration-input underline-offset-2 outline-ring hover:decoration-foreground focus-visible:outline-2"
          >
            Tendências de presente de Natal 2026
          </a>
        </WorkRowTitle>
        <WorkRowDuration seconds={4} />
      </WorkRowHeader>
    </WorkRowRoot>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    const link = canvas.getByRole("link", {
      name: "Tendências de presente de Natal 2026",
    })
    await userEvent.tab()
    await expect(link).toHaveFocus()
    link.blur()
  },
}

const consult = {
  running: "Consultando",
  done: "Consultou",
  failed: "Consultar",
}

const tenses = [
  { status: "running", verb: "Consultando", word: undefined },
  { status: "waiting", verb: "Consultando", word: undefined },
  { status: "done", verb: "Consultou", word: undefined },
  { status: "error", verb: "Consultar", word: "falhou" },
  { status: "stopped", verb: "Consultar", word: "interrompido" },
] as const

/* `verbFor` e `STATUS_WORDS` dão o tempo do verbo e a palavra do estado a quem monta a linha por partes. */
export const Tenses: Story = {
  name: "Tempos do verbo",
  render: () => (
    <div className="grid">
      {tenses.map((tense) => (
        <WorkRow
          key={tense.status}
          icon={IconChartBar}
          verb={consult}
          object="o Meta Ads"
          status={tense.status}
          shine={false}
        />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const tense of tenses) {
      await expect(verbFor(consult, tense.status)).toBe(tense.verb)
      await expect(STATUS_WORDS[tense.status]).toBe(tense.word)
    }
    await expect(verbFor("Abriu", "error")).toBe("Abriu")
    const titles = [
      ...canvasElement.querySelectorAll("[data-slot=work-row-title]"),
    ].map((title) => title.getAttribute("title"))
    await expect(titles).toEqual([
      "Consultando o Meta Ads",
      "Consultando o Meta Ads",
      "Consultou o Meta Ads",
      "Consultar o Meta Ads: falhou",
      "Consultar o Meta Ads: interrompido",
    ])
  },
}

/* Com `shine`, o verbo brilha também enquanto espera: a permissão que ainda vai chegar. */
export const WaitingShine: Story = {
  name: "Aguardando com brilho",
  args: {
    icon: IconLock,
    verb: { running: "Pedindo permissão para ler", done: "Leu" },
    object: "as métricas da conta @lumicosmeticos",
    status: "waiting",
    shine: true,
  },
  play: async ({ canvasElement }) => {
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "strong")
    const verb = canvasElement.querySelector("[data-slot=shine-text]")
    await expect(verb).toHaveAttribute("data-active")
    await expect(verb).toHaveTextContent("Pedindo permissão para ler")
  },
}

/* `shine="title"`: a faixa passa pelo título inteiro, como no registro de um pedido que espera. */
export const TitleShine: Story = {
  name: "Título inteiro brilhando",
  args: {
    icon: IconLock,
    verb: "Aguardando aprovação para publicar",
    object: "carrossel Kit Natal",
    status: "running",
    shine: "title",
  },
  play: async ({ canvasElement }) => {
    const title = titleOf(canvasElement) as HTMLElement
    await expect(title).toHaveAttribute("data-active")
    await expect(getComputedStyle(title).animationName).toBe("shine")
    await expect(
      canvasElement.querySelector("[data-slot=shine-text][data-active]"),
    ).toBeNull()
    const object = title.querySelector("[data-slot=work-row-object]")
    await expect(getComputedStyle(object as Element).color).toBe(
      getComputedStyle(title).color,
    )
  },
}

/* O detalhe sem a linha de 1px (`nested={false}`) ou recuado até o texto (`deep`). */
export const NestedVariants: Story = {
  name: "Detalhe sem linha ou recuado",
  render: (args) => (
    <div className="grid">
      <WorkRow {...args} status="done" duration={7} nested={false} defaultOpen>
        <WorkRowLines data-testid="plain">
          <p>
            <b>Kit Natal</b>: 48,2 mil de alcance, CPA de R$ 12,40
          </p>
        </WorkRowLines>
      </WorkRow>
      <WorkRow {...args} status="done" duration={4} nested="deep" defaultOpen>
        <WorkRowLines data-testid="deep">
          <p>
            <b>Sérum C</b>: 21,7 mil de alcance, CPA de R$ 18,90
          </p>
        </WorkRowLines>
      </WorkRow>
    </div>
  ),
  play: async ({ canvas }) => {
    const plain = canvas.getByTestId("plain")
    await expect(plain.parentElement).not.toHaveAttribute(
      "data-slot",
      "work-row-nested",
    )
    const deep = canvas.getByTestId("deep").parentElement
    await expect(deep).toHaveAttribute("data-slot", "work-row-nested")
    await expect(deep).toHaveAttribute("data-variant", "deep")
  },
}

/* `tally` fica à direita do título e corta primeiro: em 360px, o verbo e o objeto continuam à vista. */
export const Tally: Story = {
  name: "Com troca que corta antes do título",
  args: {
    icon: IconPencil,
    verb: "Aguardando aprovação para alterar o orçamento da",
    object: "Campanha Natal 2026",
    status: "waiting",
    tally: "R$ 1.200 → R$ 1.600/dia",
  },
  decorators: [
    (Story) => (
      <div data-testid="frame" className="w-[328px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    const frame = canvas.getByTestId("frame").getBoundingClientRect()
    const title = titleOf(canvasElement) as HTMLElement
    const tally = canvasElement.querySelector(
      "[data-slot=work-row-tally]",
    ) as HTMLElement
    await expect(tally).toHaveTextContent("R$ 1.200 → R$ 1.600/dia")
    await expect(title.getBoundingClientRect().width).toBeGreaterThanOrEqual(96)
    await expect(tally.scrollWidth).toBeGreaterThan(tally.clientWidth)
    await expect(tally.getBoundingClientRect().right).toBeLessThanOrEqual(
      frame.right,
    )
    await expect(title).toHaveAttribute(
      "title",
      "Aguardando aprovação para alterar o orçamento da Campanha Natal 2026",
    )
  },
}

/* O servidor desenha a linha com o relógio dele e o cliente hidrata 2 s depois: o tempo que corre não pode divergir do HTML. */
export const Hydrated: Story = {
  name: "Em andamento, hidratada depois do servidor",
  render: () => <div data-testid="ssr" />,
  play: async ({ canvas }) => {
    const row = (
      <WorkRow
        icon={IconChartBar}
        verb="Consultando"
        status="running"
        startedAt={Date.now() - 192_000}
      />
    )
    const host = canvas.getByTestId("ssr")
    host.innerHTML = renderToString(row)
    const realNow = Date.now
    Date.now = () => realNow() + 2000
    const errors: string[] = []
    const root = hydrateRoot(host, row, {
      onRecoverableError: (error) => errors.push(String(error)),
    })
    try {
      await waitFor(() =>
        expect(host.querySelector("time")).toHaveTextContent(/3 min 1[45] s/),
      )
      await new Promise((resolve) => setTimeout(resolve, 100))
      await expect(errors).toEqual([])
    } finally {
      Date.now = realNow
      root.unmount()
    }
  },
}
