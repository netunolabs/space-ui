import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconCoin, IconFileSpreadsheet } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"
import {
  expect,
  screen,
  spyOn,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { Popover, PopoverTrigger } from "@/components/ui/popover"

import {
  AgentDelegation,
  AgentHandoff,
  AgentReturnLink,
  type DelegatedAgent,
  handoffPlaceholder,
} from "./agent-delegation"
import { AgentHeader } from "./agent-header"
import { AgentAboutContent, type AgentProfile } from "./agent-header.about"
import { textLink } from "./chat-prose"
import { Composer, type ComposerApi } from "./composer"
import { WorkRow } from "./work-row"

const budget: DelegatedAgent = { name: "Controle de verba", hue: "nebulosa" }
const paidMedia: DelegatedAgent = { name: "Mídia paga", hue: "mare" }
const reports: DelegatedAgent = { name: "Relatórios", hue: "saturno" }

const profiles: Record<string, AgentProfile> = {
  [budget.name]: {
    ...budget,
    description:
      "Cuida do limite de gasto de cada conta e diz se um aumento de verba cabe no mês.",
    can: ["Conferir o limite do mês", "Somar o gasto previsto"],
    cannot: ["Mexer nas campanhas"],
    autonomy: "Só responde; não muda nada sozinho",
  },
  [paidMedia.name]: {
    ...paidMedia,
    description:
      "Monta e acompanha as campanhas de anúncios no Meta Ads e no Google Ads.",
    can: ["Criar conjuntos de anúncios", "Ajustar a verba diária"],
    autonomy: "Pede aprovação antes de gastar",
  },
}

const now = new Date("2026-12-10T14:00:00")
const secondsAgo = (seconds: number) => new Date(now.getTime() - seconds * 1000)

const answer =
  "Cabe. Com mais R$ 400/dia até 31 dez, dezembro fecha em R$ 27.300,00, 91% do limite de R$ 30.000,00."

const meta = {
  title: "AI Chat/Trabalho/Delegação entre agentes",
  component: AgentDelegation,
  tags: ["autodocs"],
  args: { agent: budget, task: "verificar o limite", now },
  argTypes: {
    status: {
      control: "inline-radio",
      options: ["calling", "working", "returned", "failed", "refused"],
    },
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className={`${parameters.narrow ? "w-[360px]" : "w-[min(784px,calc(100vw-2rem))]"} rounded-xl p-3 ring-1 ring-border`}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AgentDelegation>

export default meta
type Story = StoryObj<typeof meta>

const header = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-header]") as HTMLElement

function BudgetSteps({ live = false }: { live?: boolean }) {
  return (
    <>
      <WorkRow
        icon={IconCoin}
        verb="Consultou"
        object="o limite de dezembro"
        duration={2}
      />
      <WorkRow
        icon={IconCoin}
        verb={{ running: "Somando", done: "Somou" }}
        object="o gasto previsto até 31 dez"
        status={live ? "running" : "done"}
        startedAt={secondsAgo(20)}
        duration={11}
        now={now}
      />
    </>
  )
}

/* Chama e, quando o outro agente começa, a linha abre sozinha. */
function CallThenWork(props: React.ComponentProps<typeof AgentDelegation>) {
  const [working, setWorking] = React.useState(false)
  React.useEffect(() => {
    const timer = window.setTimeout(setWorking, 400, true)
    return () => window.clearTimeout(timer)
  }, [])
  return (
    <AgentDelegation
      {...props}
      status={working ? "working" : "calling"}
      startedAt={secondsAgo(working ? 28 : 15)}
    >
      {working && <BudgetSteps live />}
    </AgentDelegation>
  )
}

/* Sem corpo ainda: a linha é estática, o verbo brilha e o tempo corre. */
export const Calling: Story = {
  name: "Chamando outro agente (brilho)",
  args: { status: "calling", startedAt: secondsAgo(15) },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    const row = header(canvasElement)
    await expect(row).toHaveTextContent(
      /^Chamando Controle de verba \(verificar o limite\)15\ss15 segundos$/,
    )
    await expect(row.querySelector("[data-slot=shine-text]")).toHaveAttribute(
      "data-active",
    )
    await expect(
      canvasElement.querySelector("[data-slot=work-row-title]"),
    ).toHaveAttribute("title", "Chamando Controle de verba: verificar o limite")
  },
}

/* Abre sozinha quando o agente chamado começa; as linhas dele vêm rentes ao fio. */
export const Working: Story = {
  name: "Agente chamado trabalhando (corpo aberto, aninhado)",
  render: (args) => <CallThenWork {...args} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    const button = await canvas.findByRole(
      "button",
      { name: /^Esperando Controle de verba/ },
      { timeout: 2000 },
    )
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(header(canvasElement)).toHaveTextContent(/28\ss28 segundos$/)
    const box = canvasElement.querySelector(
      "[data-slot=detail-box]",
    ) as HTMLElement
    await expect(within(box).getByText("Controle de verba")).toBeVisible()
    await expect(
      getComputedStyle(
        box.querySelector("[data-slot=detail-box-scroll]") as HTMLElement,
      ).maxHeight,
    ).toBe("640px")
    await expect(
      box.querySelectorAll("[data-slot=work-row-header]"),
    ).toHaveLength(2)
    await expect(within(box).getByText("Somando")).toHaveAttribute(
      "data-active",
    )
    await userEvent.click(button)
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await waitFor(() =>
      expect(canvasElement.querySelector("[data-slot=detail-box]")).toBeNull(),
    )
    await userEvent.click(button)
    await waitFor(() =>
      expect(within(canvasElement).getByText("Somando")).toBeVisible(),
    )
    button.blur()
  },
}

/* A resposta final vem em prosa, embaixo das linhas do agente chamado. */
export const Returned: Story = {
  name: "Devolveu com resultado",
  args: {
    status: "returned",
    duration: 38,
    defaultOpen: true,
    answer,
    children: <BudgetSteps />,
  },
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", { name: /^Chamou Controle/ })
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(button).toHaveAttribute("data-tone", "finished")
    await expect(header(canvasElement)).toHaveTextContent(/38\ss38 segundos$/)
    await expect(
      header(canvasElement).querySelector(
        "[data-slot=shine-text][data-active]",
      ),
    ).toBeNull()
    await expect(canvas.getByText(answer)).toBeVisible()
    button.focus()
    await userEvent.keyboard("{Enter}")
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await waitFor(() => expect(canvas.queryByText(answer)).toBeNull())
    await userEvent.keyboard(" ")
    await waitFor(() => expect(canvas.getByText(answer)).toBeVisible())
    button.blur()
  },
}

/* Falhou: a linha apaga, a palavra fica em vermelho e o motivo abre embaixo. */
export const Failed: Story = {
  name: "Falhou",
  args: {
    status: "failed",
    duration: 120,
    reason:
      "Controle de verba não respondeu em 2 min. Vou seguir sem aumentar a verba.",
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: /^Chamar Controle/ })
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(button).toHaveAttribute("data-tone", "finished")
    await expect(button).toHaveTextContent(/2\smin/)
    await expect(canvas.getByText("falhou")).toHaveClass(
      "text-status-danger-text",
    )
    await expect(
      button.closest("[data-slot=work-row]")?.querySelector("[title]"),
    ).toHaveAttribute(
      "title",
      "Chamar Controle de verba: verificar o limite, falhou",
    )
    await userEvent.click(button)
    await waitFor(() =>
      expect(canvas.getByText(/não respondeu em 2 min/)).toBeVisible(),
    )
    await userEvent.click(button)
    await waitFor(() =>
      expect(canvas.queryByText(/não respondeu em 2 min/)).toBeNull(),
    )
    button.blur()
  },
}

/* Recusou: a palavra em âmbar e o motivo do outro agente, em prosa, no corpo. */
export const Refused: Story = {
  name: "Recusou com motivo",
  args: {
    status: "refused",
    task: "subir a verba do Kit Natal",
    duration: 9,
    defaultOpen: true,
    answer:
      "Não subo a verba antes de o limite de dezembro ser definido. Hoje não há teto para a conta da Lumi.",
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: /^Chamou Controle/ })
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(canvas.getByText("recusou")).toHaveClass(
      "text-status-warning-text",
    )
    await expect(canvas.getByText(/Não subo a verba/)).toBeVisible()
    await expect(canvas.getByText("(subir a verba do Kit Natal)")).toBeVisible()
  },
}

/* Enquanto Controle de verba conduz, o composer diz com quem se fala e o cabeçalho tem o caminho de volta. */
function PersonHandoffScene() {
  const [leader, setLeader] = React.useState<DelegatedAgent>(budget)
  const composer = React.useRef<ComposerApi>(null)
  const away = leader === budget
  return (
    <div className="grid overflow-hidden rounded-lg ring-1 ring-border">
      <AgentHeader
        agent={profiles[leader.name] ?? leader}
        leading={
          away ? (
            <AgentReturnLink
              to={paidMedia}
              className="mr-2"
              onClick={() => {
                setLeader(paidMedia)
                composer.current?.focus()
              }}
            />
          ) : undefined
        }
      />
      <div className="grid gap-1 p-3">
        <AgentHandoff
          to={budget}
          announce
          reason="pela menção no pedido · Mídia paga continua na conversa"
        />
        {!away && (
          <AgentHandoff
            to={paidMedia}
            kind="return"
            announce
            reason="Controle de verba saiu da conversa"
          />
        )}
      </div>
      <div className="px-3 pb-3">
        <Composer
          apiRef={composer}
          label={`Mensagem para ${leader.name}`}
          placeholder={
            away ? handoffPlaceholder(budget) : "Peça algo à Mídia paga…"
          }
        />
      </div>
    </div>
  )
}

/* A pessoa chamou pelo nome: o divisor diz quem entrou, o composer diz com quem se fala e o cabeçalho tem a volta. */
export const PersonHandoff: Story = {
  name: "Troca iniciada pela pessoa",
  render: () => <PersonHandoffScene />,
  play: async ({ canvas }) => {
    const note = canvas.getByRole("note")
    await expect(note).toHaveTextContent(/^Você chamou Controle de verba/)
    await expect(within(note).getByText("Controle de verba")).toHaveClass(
      "font-medium",
    )
    await waitFor(() =>
      expect(note.querySelector("[aria-live=polite]")).toHaveTextContent(
        "Controle de verba entrou na conversa",
      ),
    )
    await expect(
      canvas.getByRole("textbox", { name: "Mensagem para Controle de verba" }),
    ).toHaveAttribute("placeholder", "Falando com Controle de verba")
    const back = canvas.getByRole("button", { name: "Voltar para Mídia paga" })
    await expect(back).toHaveAttribute("data-slot", "agent-return-link")
    await expect(back.closest("header")).toHaveAttribute(
      "data-slot",
      "agent-header",
    )
    await expect(back.closest("header")).toHaveTextContent(/Controle de verba/)
  },
}

/* "Voltar para Mídia paga" devolve a conversa: o divisor da volta, o placeholder de sempre e o foco no composer. */
export const PersonHandoffReturn: Story = {
  name: "Volta para quem chamou",
  render: () => <PersonHandoffScene />,
  play: async ({ canvas }) => {
    const back = canvas.getByRole("button", { name: "Voltar para Mídia paga" })
    await userEvent.click(back)
    await expect(
      canvas.queryByRole("button", { name: "Voltar para Mídia paga" }),
    ).toBeNull()
    const field = canvas.getByRole("textbox", {
      name: "Mensagem para Mídia paga",
    })
    await expect(field).toHaveAttribute(
      "placeholder",
      "Peça algo à Mídia paga…",
    )
    await expect(field).toHaveFocus()
    const returned = canvas.getAllByRole("note")[1] as HTMLElement
    await expect(returned).toHaveTextContent(/^Você voltou para Mídia paga/)
    await waitFor(() =>
      expect(returned.querySelector("[aria-live=polite]")).toHaveTextContent(
        "Mídia paga voltou para a conversa",
      ),
    )
    field.blur()
  },
}

/* O nome do agente no divisor abre o popover de identidade dele, pelo slot `renderName`. */
function IdentityName({ agent }: { agent: DelegatedAgent }) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <button type="button" className={cn(textLink, "text-inherit")} />
        }
      >
        {agent.name}
      </PopoverTrigger>
      <AgentAboutContent agent={profiles[agent.name] ?? agent} />
    </Popover>
  )
}

export const IdentityPopover: Story = {
  name: "O nome abre a identidade do agente",
  render: () => (
    <AgentHandoff
      from={paidMedia}
      to={budget}
      reason="ver se cabem mais R$ 400/dia no limite de dezembro"
      renderName={(agent) => <IdentityName agent={agent} />}
    />
  ),
  play: async ({ canvas }) => {
    const note = canvas.getByRole("note")
    await expect(note).toHaveTextContent(/^Mídia paga chamou Controle de verba/)
    const name = within(note).getByRole("button", { name: "Controle de verba" })
    await expect(name).toHaveAttribute("aria-haspopup", "dialog")
    await userEvent.click(name)
    const about = await screen.findByRole("dialog", {
      name: "Controle de verba",
    })
    await waitFor(() =>
      expect(within(about).getByText(/limite de gasto/)).toBeVisible(),
    )
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await expect(name).toHaveFocus()
    const caller = within(note).getByRole("button", { name: "Mídia paga" })
    caller.focus()
    await userEvent.keyboard("{Enter}")
    const callerAbout = await screen.findByRole("dialog", {
      name: "Mídia paga",
    })
    await waitFor(() => expect(callerAbout).toBeVisible())
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    caller.blur()
  },
}

const handed = [
  { label: "Campanha", value: "Natal 2026" },
  { label: "CPA alvo", value: "R$ 14,00" },
  { label: "Verba pedida", value: "+ R$ 400,00 por dia até 31 dez" },
  { label: "Teto do mês", value: "R$ 30.000,00" },
]

/* Quem fala muda e volta; o botão abre o que foi passado entre os dois. */
export const Handoff: Story = {
  name: "Passagem e volta na conversa",
  render: () => (
    <div className="grid">
      <AgentHandoff
        from={paidMedia}
        to={budget}
        reason="ver se cabem mais R$ 400/dia no limite de dezembro"
        details={handed}
      />
      <p className="mt-1 px-2 text-sm leading-[22px]">
        Cabe. Com mais R$ 400/dia até 31 dez, dezembro fecha em R$ 27.300,00,
        91% do limite.
      </p>
      <AgentHandoff
        from={budget}
        to={paidMedia}
        kind="return"
        announce
        reason="cabe, o limite fica em 91%"
        className="mt-2"
      />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const [call, back] = canvas.getAllByRole("note")
    await waitFor(() =>
      expect(
        within(back as HTMLElement)
          .getByText("Mídia paga voltou para a conversa")
          .closest("[aria-live]"),
      ).toHaveAttribute("aria-live", "polite"),
    )
    await expect(call).toHaveTextContent(/^Mídia paga chamou Controle de verba/)
    await expect(back).toHaveTextContent(
      /^Controle de verba devolveu para Mídia paga/,
    )
    const trigger = canvas.getByRole("button", { name: "O que foi passado" })
    await expect(trigger).toHaveAttribute("data-slot", "agent-handoff-trigger")
    await expect(trigger).toHaveAttribute("aria-expanded", "false")
    await expect(canvas.queryByText("R$ 14,00")).toBeNull()
    await userEvent.click(trigger)
    await expect(trigger).toHaveAttribute("aria-expanded", "true")
    await waitFor(() => expect(canvas.getByText("R$ 14,00")).toBeVisible())
    await expect(canvas.getByText("CPA alvo").tagName).toBe("DT")
    const list = canvasElement.querySelector(
      "[data-slot=detail-list]",
    ) as HTMLElement
    await expect(list.getBoundingClientRect().width).toBe(420)
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(canvas.queryByText("R$ 14,00")).toBeNull())
    await userEvent.keyboard(" ")
    await waitFor(() => expect(canvas.getByText("R$ 14,00")).toBeVisible())
    trigger.blur()
    await expect(canvasElement.querySelectorAll("[aria-live]")).toHaveLength(2)
  },
}

/* Em 360px o motivo longo quebra em linhas e o divisor não passa da largura. */
export const HandoffMobile: Story = {
  name: "Passagem no celular",
  parameters: { narrow: true },
  render: () => (
    <AgentHandoff
      from={paidMedia}
      to={budget}
      reason="ver se cabem mais R$ 400/dia no limite de dezembro sem passar do teto do mês"
      details={handed}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const note = canvas.getByRole("note")
    await expect(note.scrollWidth).toBeLessThanOrEqual(note.clientWidth)
    await expect(
      canvas.getByRole("button", { name: "O que foi passado" }),
    ).toBeVisible()
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth + 1,
    )
  },
}

type ConsoleSpy = { mock: { calls: unknown[][] }; mockRestore: () => void }

let consoleError: ConsoleSpy | undefined

/* Relatórios chama outro Relatórios: os dois avatares têm o mesmo nome e nenhuma chave repetida. */
export const HandoffSameName: Story = {
  name: "Passagem entre agentes de mesmo nome",
  render: () => (
    <AgentHandoff
      from={reports}
      to={{ ...reports, hue: "aurora" }}
      reason="separar os números de dezembro numa planilha à parte"
    />
  ),
  beforeEach: () => {
    consoleError = spyOn(console, "error")
    return () => consoleError?.mockRestore()
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("note")).toBeVisible()
    const repeated = (consoleError?.mock.calls ?? []).filter(([message]) =>
      String(message).includes("same key"),
    )
    await expect(repeated).toHaveLength(0)
  },
}

/* As linhas do agente chamado são recursivas: Controle de verba chama Relatórios, e cada corpo tem o teto de 640px. */
export const Nested: Story = {
  name: "Delegação dentro de delegação",
  args: {
    status: "returned",
    duration: 52,
    defaultOpen: true,
    answer,
    children: (
      <>
        <BudgetSteps />
        <AgentDelegation
          agent={reports}
          task="puxar o gasto de novembro"
          status="returned"
          duration={14}
          defaultOpen
          answer="Novembro fechou em R$ 24.180,00, 81% do limite."
        >
          <WorkRow
            icon={IconFileSpreadsheet}
            verb="Exportou"
            object="o gasto de novembro"
            duration={6}
          />
        </AgentDelegation>
      </>
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    const outer = canvas.getByRole("button", { name: /^Chamou Controle/ })
    const inner = canvas.getByRole("button", { name: /^Chamou Relatórios/ })
    await expect(outer).toHaveAttribute("aria-expanded", "true")
    await expect(inner).toHaveAttribute("aria-expanded", "true")
    const boxes = canvasElement.querySelectorAll<HTMLElement>(
      "[data-slot=detail-box]",
    )
    await expect(boxes).toHaveLength(2)
    for (const box of boxes) {
      const scroll = box.querySelector(
        "[data-slot=detail-box-scroll]",
      ) as HTMLElement
      await expect(getComputedStyle(scroll).maxHeight).toBe("640px")
    }
    await expect(boxes[0]).toContainElement(boxes[1] as HTMLElement)
    await expect(canvas.getByText(/Novembro fechou/)).toBeVisible()
    await expect(canvas.getByText("o gasto de novembro")).toBeVisible()
    await userEvent.click(inner)
    await waitFor(() =>
      expect(canvas.queryByText(/Novembro fechou/)).toBeNull(),
    )
    await expect(canvas.getByText(answer)).toBeVisible()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(canvas.getByText(/Novembro fechou/)).toBeVisible(),
    )
    inner.blur()
  },
}
