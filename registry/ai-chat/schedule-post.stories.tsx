import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconBrandInstagram } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import {
  ScheduledPost,
  SchedulePicker,
  SchedulePost,
  type ScheduleValue,
} from "./schedule-post"

const suggestions = [
  {
    date: "2026-12-11",
    time: "18:00",
    reason: "seu público mais ativo",
    activity: 1,
  },
  {
    date: "2026-12-12",
    time: "10:00",
    reason: "bom alcance no fim de semana",
    activity: 0.78,
  },
  {
    date: "2026-12-13",
    time: "19:30",
    reason: "muitos salvamentos à noite",
    activity: 0.64,
  },
]

const meta = {
  title: "AI Chat/Pedidos/Agendar publicação",
  component: SchedulePicker,
  tags: ["autodocs"],
  args: {
    now: "2026-12-10T14:32:00-03:00",
    suggestions,
    onSchedule: fn(),
    onValueChange: fn(),
  },
  decorators: [
    (Story) => (
      <div className="p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SchedulePicker>

export default meta
type Story = StoryObj<typeof meta>

/* A captura sai depois do play: espera a camada terminar de entrar. */
const settle = (node: HTMLElement) =>
  waitFor(() => {
    expect(node).not.toHaveAttribute("data-starting-style")
    expect(node.getAnimations()).toHaveLength(0)
  })

const message = (canvasElement: HTMLElement) =>
  canvasElement.querySelector("[data-slot=schedule-message]") as HTMLElement

export const LoadingSuggestions: Story = {
  name: "Sugestões carregando",
  args: { loadingSuggestions: true },
  play: async ({ canvas, canvasElement }) => {
    const box = canvasElement.querySelector("[data-slot=schedule-suggestions]")
    await expect(box).toHaveAttribute("aria-busy", "true")
    const skeleton = canvas.getByRole("img", {
      name: "Buscando os horários do seu público…",
    })
    await expect(
      skeleton.querySelectorAll("[data-slot=skeleton]"),
    ).toHaveLength(9)
    await expect(canvas.queryAllByRole("radio")).toHaveLength(0)
    const submit = canvas.getByRole("button", { name: "Agendar" })
    await expect(submit).toHaveAttribute("aria-disabled", "true")
    await expect(
      canvas.getByRole("gridcell", { name: /, 9 de dezembro/ }),
    ).toHaveAttribute("aria-disabled", "true")
    await expect(
      canvas.getByRole("gridcell", { name: /10 de dezembro/ }),
    ).toHaveAttribute("aria-current", "date")
  },
}

export const SuggestionChosen: Story = {
  name: "Sugestão escolhida",
  args: { defaultValue: { date: "2026-12-11", time: "18:00" } },
  play: async ({ canvas, args }) => {
    const radios = canvas.getAllByRole("radio")
    await expect(radios[0]).toHaveAccessibleName(/^Sex, 11 dez · 18:00/)
    await expect(radios[0]).toHaveAttribute("aria-checked", "true")
    const time = canvas.getByRole("textbox", { name: "Hora" })
    await expect(time).toHaveAccessibleDescription(/Horário de Brasília/)

    radios[0].focus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(radios[1]).toHaveFocus()
    await expect(radios[1]).toHaveAttribute("aria-checked", "true")
    await expect(time).toHaveValue("10:00")
    await expect(
      canvas.getByRole("gridcell", { name: /12 de dezembro/ }),
    ).toHaveAttribute("aria-selected", "true")
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      date: "2026-12-12",
      time: "10:00",
    })

    const day = canvas.getByRole("gridcell", { name: /12 de dezembro/ })
    day.focus()
    await userEvent.keyboard("{ArrowRight}")
    const next = canvas.getByRole("gridcell", { name: /13 de dezembro/ })
    await expect(next).toHaveFocus()
    await expect(next).toHaveAttribute("aria-selected", "false")
    await userEvent.keyboard("{Enter}")
    await expect(next).toHaveAttribute("aria-selected", "true")
    await expect(radios[1]).toHaveAttribute("aria-checked", "false")

    radios[0].focus()
    await userEvent.keyboard("{Enter}")
    await expect(radios[0]).toHaveAttribute("aria-checked", "true")
    await expect(time).toHaveValue("18:00")
    await expect(args.onSchedule).not.toHaveBeenCalled()
    await expect(radios[1].className).toContain("hover:bg-accent")
    await userEvent.click(canvas.getByRole("button", { name: "Agendar" }))
    await expect(args.onSchedule).toHaveBeenCalledWith({
      date: "2026-12-11",
      time: "18:00",
    })
  },
}

/* A hora só é conferida ao sair do campo ou no Enter: enquanto a pessoa digita, a região polite fica quieta. */
export const CustomTime: Story = {
  name: "Horário próprio",
  args: { defaultValue: { date: "2026-12-15", time: "" } },
  play: async ({ canvas, canvasElement, args }) => {
    await expect(canvas.queryByRole("radio", { checked: true })).toBeNull()
    const time = canvas.getByRole("textbox", { name: "Hora" })
    await userEvent.type(time, "1")
    await expect(message(canvasElement)).toBeEmptyDOMElement()
    await userEvent.type(time, "8:4")
    await expect(message(canvasElement)).toBeEmptyDOMElement()
    await expect(time).not.toHaveAttribute("aria-invalid")

    await userEvent.clear(time)
    await userEvent.type(time, "25h{Enter}")
    await expect(message(canvasElement)).toHaveTextContent(
      "Use um horário como 18h ou 18:00",
    )
    await expect(time).toHaveAttribute("aria-invalid", "true")
    await expect(time).toHaveValue("25h")
    await expect(
      canvas.getByRole("button", { name: "Agendar" }),
    ).toHaveAttribute("aria-disabled", "true")

    await userEvent.clear(time)
    await userEvent.type(time, "20")
    await expect(message(canvasElement)).toHaveTextContent(
      "Use um horário como 18h ou 18:00",
    )
    await userEvent.type(time, "h")
    await userEvent.tab()
    await expect(time).toHaveValue("20:00")
    await expect(time).not.toHaveAttribute("aria-invalid")
    await expect(message(canvasElement)).toHaveTextContent(
      "Ter, 15 dez, às 20:00",
    )
    await expect(message(canvasElement)).toHaveAttribute("aria-live", "polite")
    await userEvent.click(canvas.getByRole("button", { name: "Agendar" }))
    await expect(args.onSchedule).toHaveBeenCalledWith({
      date: "2026-12-15",
      time: "20:00",
    })
  },
}

/* O aviso não bloqueia: o botão vira "Agendar mesmo assim" e agenda no horário que já tem post. */
export const Conflict: Story = {
  name: "Conflito com outro post",
  args: {
    defaultValue: { date: "2026-12-11", time: "18:30" },
    conflicts: [
      { date: "2026-12-11", time: "18:30", label: "Reels do Kit Natal" },
    ],
  },
  play: async ({ canvas, canvasElement, args }) => {
    const box = message(canvasElement)
    await expect(box).toHaveAttribute("aria-live", "polite")
    await expect(box).toHaveTextContent(
      "Já há um post às 18:30: Reels do Kit Natal",
    )
    const note = box.querySelector("[data-slot=request-note]")
    await expect(note).toHaveAttribute("data-tone", "warning")
    await expect(
      note?.querySelector("svg.tabler-icon-alert-triangle"),
    ).not.toBeNull()
    await expect(
      canvas.getByRole("textbox", { name: "Hora" }),
    ).not.toHaveAttribute("aria-invalid")
    const submit = canvas.getByRole("button", { name: "Agendar mesmo assim" })
    await expect(submit).not.toHaveAttribute("aria-disabled")
    await userEvent.click(submit)
    await expect(args.onSchedule).toHaveBeenCalledWith({
      date: "2026-12-11",
      time: "18:30",
    })
    submit.blur()
  },
}

/* O app troca o valor, como ao editar outro agendamento: o calendário vai ao mês do dia escolhido. */
export const ValueFromApp: Story = {
  name: "Valor trocado pelo app",
  render: function Render(args) {
    const [value, setValue] = React.useState<ScheduleValue | null>({
      date: "2026-12-11",
      time: "18:00",
    })
    return (
      <>
        <SchedulePicker {...args} value={value} onValueChange={setValue} />
        <button
          type="button"
          onClick={() => setValue({ date: "2027-01-15", time: "09:00" })}
        >
          Editar o post de janeiro
        </button>
      </>
    )
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("gridcell", { name: /11 de dezembro/ }),
    ).toHaveAttribute("aria-selected", "true")
    await userEvent.click(
      canvas.getByRole("button", { name: "Editar o post de janeiro" }),
    )
    await expect(canvas.getByRole("textbox", { name: "Hora" })).toHaveValue(
      "09:00",
    )
    await waitFor(() =>
      expect(
        canvas.getByRole("gridcell", { name: /15 de janeiro/ }),
      ).toHaveAttribute("aria-selected", "true"),
    )
  },
}

export const PastTime: Story = {
  name: "Horário no passado",
  args: { defaultValue: { date: "2026-12-10", time: "09:00" } },
  play: async ({ canvas, canvasElement, args }) => {
    await expect(message(canvasElement)).toHaveTextContent(
      "Esse horário já passou. Agora são 14:32.",
    )
    await expect(canvas.getByRole("textbox", { name: "Hora" })).toHaveAttribute(
      "aria-invalid",
      "true",
    )
    const submit = canvas.getByRole("button", { name: "Agendar" })
    await expect(submit).toHaveAttribute("aria-disabled", "true")
    submit.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onSchedule).not.toHaveBeenCalled()
  },
}

export const Scheduled: Story = {
  name: "Agendado (etiqueta com editar e cancelar)",
  render: () => <ScheduledPostDemo />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(/Agendado · sex, 11 dez, 18:00/),
    ).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Editar horário" }),
    )
    await expect(onEdit).toHaveBeenCalled()
    await userEvent.click(
      canvas.getByRole("button", { name: "Cancelar agendamento" }),
    )
    await expect(onCancel).toHaveBeenCalled()
  },
}

const onEdit = fn()
const onCancel = fn()

function ScheduledPostDemo() {
  return (
    <ScheduledPost
      className="w-[min(340px,calc(100vw-2rem))]"
      value={{ date: "2026-12-11", time: "18:00" }}
      title="Carrossel do Kit Natal"
      icon={IconBrandInstagram}
      image={sampleImages[0]}
      onEdit={onEdit}
      onCancel={onCancel}
    />
  )
}

/* No app, o seletor abre do botão Agendar; escolher fecha e devolve o foco ao botão. */
export const InPopover: Story = {
  name: "No popover, a partir do Agendar",
  render: (args) => <SchedulePost {...args} />,
  play: async ({ canvas, canvasElement, args }) => {
    const trigger = canvas.getByRole("button", { name: "Agendar" })
    await userEvent.click(trigger)
    const body = within(canvasElement.ownerDocument.body)
    const dialog = await body.findByRole("dialog", {
      name: "Agendar publicação",
    })
    const radios = within(dialog).getAllByRole("radio")
    await userEvent.click(radios[2])
    await expect(radios[2]).toHaveAttribute("aria-checked", "true")
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Agendar" }),
    )
    await expect(args.onSchedule).toHaveBeenCalledWith({
      date: "2026-12-13",
      time: "19:30",
    })
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    await expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    const again = await body.findByRole("dialog", {
      name: "Agendar publicação",
    })
    await settle(again)
    await expect(again).toHaveAttribute("data-side", "bottom")
  },
}

/* Para esperar o app confirmar, ele controla o `open`: segura o fechar que vem com o agendar e passa o `scheduling`. */
export const WaitsForApp: Story = {
  name: "No popover, esperando o app confirmar",
  render: function Render(args) {
    const [open, setOpen] = React.useState(false)
    const [scheduling, setScheduling] = React.useState(false)
    const pending = React.useRef(false)
    return (
      <>
        <SchedulePost
          {...args}
          open={open}
          onOpenChange={(next) => {
            if (next || !pending.current) setOpen(next)
          }}
          scheduling={scheduling}
          onSchedule={(value) => {
            args.onSchedule?.(value)
            pending.current = true
            setScheduling(true)
          }}
        />
        <button
          type="button"
          onClick={() => {
            pending.current = false
            setScheduling(false)
            setOpen(false)
          }}
        >
          Confirmar o agendamento
        </button>
      </>
    )
  },
  play: async ({ canvas, canvasElement, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Agendar" }))
    const body = within(canvasElement.ownerDocument.body)
    const dialog = await body.findByRole("dialog", {
      name: "Agendar publicação",
    })
    await userEvent.click(within(dialog).getAllByRole("radio")[0])
    const submit = within(dialog).getByRole("button", { name: "Agendar" })
    await userEvent.click(submit)
    await expect(args.onSchedule).toHaveBeenCalledWith({
      date: "2026-12-11",
      time: "18:00",
    })
    await expect(submit).toHaveAttribute("data-busy", "true")
    await expect(dialog).toBeInTheDocument()
    await userEvent.click(
      canvas.getByRole("button", { name: "Confirmar o agendamento" }),
    )
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
  },
}

/* Sem espaço embaixo do botão, o popover abre para cima. */
export const InPopoverNearBottom: Story = {
  name: "No popover, perto da borda de baixo",
  decorators: [
    (Story) => (
      <div className="flex h-[calc(100vh-2rem)] items-end">
        <Story />
      </div>
    ),
  ],
  render: (args) => <SchedulePost {...args} />,
  play: async ({ canvas, canvasElement }) => {
    const trigger = canvas.getByRole("button", { name: "Agendar" })
    await userEvent.click(trigger)
    const body = within(canvasElement.ownerDocument.body)
    const dialog = await body.findByRole("dialog", {
      name: "Agendar publicação",
    })
    await settle(dialog)
    await expect(dialog).toHaveAttribute("data-side", "top")
    const box = dialog.getBoundingClientRect()
    await expect(box.bottom).toBeLessThanOrEqual(
      trigger.getBoundingClientRect().top,
    )
  },
}
