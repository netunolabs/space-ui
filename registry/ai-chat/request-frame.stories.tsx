import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconCalendarClock,
  IconCircleCheck,
  IconInfoCircle,
  IconLock,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import {
  QuietToggle,
  RequestActions,
  RequestButton,
  RequestCard,
  type RequestConfirmation,
  RequestDescription,
  RequestFrame,
  type RequestFrameProps,
  RequestNote,
  RequestTitle,
  useConfirmedAction,
} from "./request-frame"
import { WorkRow } from "./work-row"

const verb = { running: "Aprovando", done: "Aprovado", failed: "Aprovar" }

const record = (
  <>
    <WorkRow icon={IconLock} verb={verb} object="ativar o horário de pico" />
    <p className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
      <IconCircleCheck
        aria-hidden="true"
        stroke={1.75}
        className="size-3.5 text-status-success-text"
      />
      Horário de pico ativo a partir de amanhã
    </p>
  </>
)

const confirmation: RequestConfirmation = {
  title: "Ativar o horário de pico?",
  description: "Os anúncios passam a rodar só das 18h às 22h.",
  confirmLabel: "Confirmar",
}

type BodyProps = { onApprove?: () => void; confirm?: boolean }

function Body({ onApprove, confirm }: BodyProps) {
  const [approve, dialog] = useConfirmedAction(
    confirm ? confirmation : undefined,
    () => onApprove?.(),
  )
  return (
    <>
      <RequestTitle>Rodar os anúncios só no horário de pico</RequestTitle>
      <RequestDescription>
        Das 18h às 22h, quando o público mais compra
      </RequestDescription>
      <RequestCard className="px-3 py-2.5 text-[13px] leading-[18px]">
        Campanha Kit Natal, 3 conjuntos de anúncios
      </RequestCard>
      <RequestNote icon={IconInfoCircle} className="mt-2.5">
        Dá para voltar ao dia inteiro a qualquer hora.
      </RequestNote>
      <RequestActions
        start={<RequestButton look="ghost">Não ativar</RequestButton>}
      >
        <RequestButton icon={IconCalendarClock}>Agendar</RequestButton>
        <RequestButton look="primary" onClick={approve}>
          Ativar
        </RequestButton>
      </RequestActions>
      {dialog}
    </>
  )
}

type FrameArgs = Omit<RequestFrameProps, "children">

const meta = {
  title: "AI Chat/Base/Moldura do pedido",
  component: RequestFrame,
  tags: ["autodocs"],
  args: {
    slot: "schedule-ads",
    status: "pending",
    label: "Aprovação necessária",
    summary: "Rodar os anúncios só no horário de pico",
    resolution: record,
    onOpenChange: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[min(560px,calc(100vw-2rem))] p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RequestFrame>

export default meta
type Story = StoryObj<typeof meta>

/* O app troca o estado: aprovar resolve o pedido. */
function Flow(args: FrameArgs) {
  const [status, setStatus] = React.useState("pending")
  return (
    <RequestFrame
      {...args}
      status={status}
      resolved={status === "approved"}
      announcement={
        status === "approved" ? "Aprovado. O horário de pico entra amanhã." : ""
      }
    >
      <Body onApprove={() => setStatus("approved")} />
    </RequestFrame>
  )
}

const live = (root: HTMLElement) =>
  root.querySelector("[data-slot=request-live]") as HTMLElement

/* A faixa com título, cartão, nota e os três botões do kit: fantasma, elevado e primário. */
export const Default: Story = {
  name: "Padrão",
  render: (args) => (
    <RequestFrame {...args}>
      <Body />
    </RequestFrame>
  ),
  play: async ({ canvas, canvasElement }) => {
    const banner = canvas.getByRole("region", { name: "Aprovação necessária" })
    await expect(banner).toHaveAttribute("data-request", "schedule-ads")
    await expect(banner).toHaveAttribute("data-slot", "request-banner")
    const looks = {
      "Não ativar": "ghost",
      Agendar: "raised",
      Ativar: "default",
    }
    for (const [name, variant] of Object.entries(looks)) {
      const button = canvas.getByRole("button", { name })
      await expect(button).toHaveAttribute("data-variant", variant)
      await expect(button.getBoundingClientRect().height).toBe(32)
    }
    await expect(
      canvasElement.querySelector("[data-slot=request-note]"),
    ).toHaveTextContent("Dá para voltar ao dia inteiro a qualquer hora.")
    await expect(live(canvasElement)).toBeEmptyDOMElement()
  },
}

/* A volta fica no botão escolhido; desligado, ele continua no Tab e o Enter não faz nada. */
export const Busy: Story = {
  name: "Resolvendo",
  args: { busy: true },
  render: (args) => (
    <RequestFrame {...args}>
      <RequestTitle>Rodar os anúncios só no horário de pico</RequestTitle>
      <RequestActions
        start={
          <RequestButton look="ghost" disabled>
            Não ativar
          </RequestButton>
        }
      >
        <RequestButton look="primary" busy onClick={args.onOpenChange}>
          Ativar
        </RequestButton>
      </RequestActions>
    </RequestFrame>
  ),
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByRole("region", { name: "Aprovação necessária" }),
    ).toHaveAttribute("aria-busy", "true")
    const approve = canvas.getByRole("button", { name: "Ativar" })
    await expect(approve).toHaveAttribute("data-busy")
    await expect(approve).toHaveAttribute("aria-disabled", "true")
    await expect(approve.querySelector("[data-slot=spinner]")).not.toBeNull()
    approve.focus()
    await userEvent.keyboard("{Enter}")
    await expect(approve).toHaveFocus()
    await expect(args.onOpenChange).not.toHaveBeenCalled()
  },
}

/* Com o foco na faixa, o registro que fica no lugar recebe o foco e o leitor ouve o resultado. */
export const Resolved: Story = {
  name: "Resolvido com o foco na faixa",
  render: (args) => <Flow {...args} />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Ativar" }))
    const resolution = await waitFor(() => {
      const node = canvasElement.querySelector<HTMLElement>(
        "[data-slot=request-resolution]",
      )
      if (!node) throw new Error("ainda na faixa")
      return node
    })
    await waitFor(() => expect(resolution).toHaveFocus())
    await expect(resolution).toHaveAttribute("data-status", "approved")
    await expect(live(canvasElement)).toHaveTextContent(
      "Aprovado. O horário de pico entra amanhã.",
    )
  },
}

function UndoFlow(args: FrameArgs) {
  const [status, setStatus] = React.useState("pending")
  return (
    <RequestFrame
      {...args}
      status={status}
      resolved={status === "approved"}
      resolution={
        <div className="flex items-center gap-2">
          {record}
          <RequestButton look="ghost" onClick={() => setStatus("pending")}>
            Desfazer
          </RequestButton>
        </div>
      }
    >
      <Body onApprove={() => setStatus("approved")} />
    </RequestFrame>
  )
}

/* O Desfazer some com o registro: o foco volta ao cabeçalho da faixa, e não cai no body. */
export const Undo: Story = {
  name: "Desfazer devolve o foco à faixa",
  render: (args) => <UndoFlow {...args} />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Ativar" }))
    const undo = await canvas.findByRole("button", { name: "Desfazer" })
    await userEvent.click(undo)
    const toggle = await waitFor(() => {
      const node = canvasElement.querySelector<HTMLElement>(
        "[data-slot=request-banner-toggle]",
      )
      if (!node) throw new Error("ainda no registro")
      return node
    })
    await waitFor(() => expect(toggle).toHaveFocus())
    await userEvent.click(canvas.getByRole("button", { name: "Ativar" }))
    await waitFor(() =>
      expect(
        canvasElement.querySelector("[data-slot=request-resolution]"),
      ).toHaveFocus(),
    )
  },
}

/* Um pedido do histórico, já resolvido ao abrir a conversa: nem foco, nem anúncio. */
export const ResolvedOnOpen: Story = {
  name: "Resolvido, ao abrir a conversa",
  args: {
    status: "approved",
    resolved: true,
    announcement: "Aprovado. O horário de pico entra amanhã.",
  },
  render: (args) => <RequestFrame {...args} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("region")).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=request-resolution]"),
    ).not.toHaveFocus()
    await expect(live(canvasElement)).toBeEmptyDOMElement()
  },
}

/* Acima de um valor, o sim abre um segundo sim; só o Confirmar segue, o Voltar desiste. */
export const Confirm: Story = {
  name: "Segundo sim",
  render: function Render(args) {
    const [approved, setApproved] = React.useState(0)
    return (
      <RequestFrame {...args} meta={approved ? "aprovado" : undefined}>
        <Body confirm onApprove={() => setApproved((count) => count + 1)} />
      </RequestFrame>
    )
  },
  play: async ({ canvas }) => {
    const page = within(document.body)
    await userEvent.click(canvas.getByRole("button", { name: "Ativar" }))
    const first = await page.findByRole("alertdialog")
    await expect(first).toHaveAccessibleName("Ativar o horário de pico?")
    await userEvent.click(within(first).getByRole("button", { name: "Voltar" }))
    await waitFor(() => expect(page.queryByRole("alertdialog")).toBeNull())
    await expect(canvas.queryByText(/aprovado/)).toBeNull()
    await userEvent.click(canvas.getByRole("button", { name: "Ativar" }))
    const second = await page.findByRole("alertdialog")
    await userEvent.click(
      within(second).getByRole("button", { name: "Confirmar" }),
    )
    await expect(await canvas.findByText(/aprovado/)).toBeVisible()
  },
}

const modes = [
  { value: "changes", label: "Alterações" },
  { value: "final", label: "Texto final" },
] as const

function Toggle() {
  const [mode, setMode] = React.useState<"changes" | "final">("changes")
  return (
    <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
      Mostrar
      <QuietToggle
        label="Mostrar"
        value={mode}
        onValueChange={setMode}
        options={modes}
      />
    </div>
  )
}

/* O segmentado sem trilho dos cabeçalhos de pedido: 28px, e as setas trocam a escolha. */
export const HeaderToggle: Story = {
  name: "Segmentado do cabeçalho",
  render: () => <Toggle />,
  play: async ({ canvas }) => {
    const group = canvas.getByRole("radiogroup", { name: "Mostrar" })
    await expect(group.getBoundingClientRect().height).toBe(28)
    const changes = canvas.getByRole("radio", { name: "Alterações" })
    await expect(changes).toBeChecked()
    changes.focus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(
      canvas.getByRole("radio", { name: "Texto final" }),
    ).toBeChecked()
  },
}
