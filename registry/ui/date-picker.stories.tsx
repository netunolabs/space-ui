import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconX } from "@tabler/icons-react"
import { Calendar } from "@ui-sdk/react/calendar"
import { Field, FieldError, FieldLabel } from "@ui-sdk/react/field"
import * as React from "react"
import { expect, userEvent, within } from "storybook/test"

import { Button } from "./button"
import {
  DatePicker,
  DatePickerCalendar,
  DatePickerClear,
  DatePickerContent,
  DatePickerField,
  DatePickerHint,
  DatePickerInput,
  DatePickerPreset,
  DatePickerTrigger,
} from "./date-picker"
import { TimeInput } from "./time-input"

const meta = {
  title: "Componentes/DatePicker",
  component: DatePicker,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof DatePicker>

export default meta
type Story = StoryObj<typeof meta>

const label = "text-sm font-medium"

export const Default: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-1.5">
      <DatePicker defaultValue="2026-11-20">
        <DatePickerField>
          <DatePickerInput aria-label="Data de publicação" />
          <DatePickerTrigger />
        </DatePickerField>
        <DatePickerHint>{(state) => `Ex.: ${state.example}`}</DatePickerHint>
        <DatePickerContent />
      </DatePicker>
    </div>
  ),
}

export const AgendarPost: Story = {
  render: () => {
    const [enviado, setEnviado] = React.useState<string | null>(null)
    return (
      <form
        className="flex w-fit flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          setEnviado(JSON.stringify(Object.fromEntries(data.entries())))
        }}
      >
        <div className="flex items-start gap-3">
          <Field className="flex w-48 flex-col gap-1.5">
            <FieldLabel className={label}>Data</FieldLabel>
            <DatePicker
              name="data"
              required
              min="2026-11-13"
              unavailable={[{ weekday: [0, 6] }]}
              defaultMonth="2026-11"
            >
              <DatePickerField>
                <DatePickerInput placeholder="dd/mm/aaaa" />
                <DatePickerTrigger />
              </DatePickerField>
              <DatePickerContent />
            </DatePicker>
            <FieldError className="text-xs text-destructive" />
          </Field>
          <Field className="flex flex-col gap-1.5">
            <FieldLabel className={label}>Hora</FieldLabel>
            <TimeInput name="hora" required defaultValue="09:00" />
          </Field>
        </div>
        <div className="flex gap-2">
          <Button type="submit">Agendar post</Button>
          <Button type="reset" variant="ghost">
            Limpar
          </Button>
        </div>
        {enviado && (
          <output className="font-mono text-xs text-muted-foreground">
            {enviado}
          </output>
        )}
      </form>
    )
  },
}

/* Período da campanha: intervalo com dois meses lado a lado. */
export const PeriodoDaCampanha: Story = {
  render: () => {
    const [field, setField] = React.useState<HTMLElement | null>(null)
    return (
      <div className="flex w-80 flex-col gap-1.5">
        <span className={label} id="periodo">
          Período da campanha
        </span>
        <DatePicker
          mode="range"
          months={2}
          pageBy="page"
          maxDays={90}
          startName="inicio"
          endName="fim"
          defaultValue={["2026-11-20", "2026-11-30"]}
        >
          <DatePickerField ref={setField}>
            <DatePickerInput aria-label="Início" placeholder="Início" />
            <span className="text-muted-foreground">–</span>
            <DatePickerInput end aria-label="Fim" placeholder="Fim" />
            <DatePickerTrigger />
          </DatePickerField>
          <DatePickerContent anchor={field}>
            <DatePickerCalendar months={2} />
          </DatePickerContent>
        </DatePicker>
      </div>
    )
  },
}

/* Controlado, com atalhos (presets) e botão de limpar. */
export const ControladoComAtalhos: Story = {
  render: () => {
    const [valor, setValor] = React.useState<string | null>("2026-11-20")
    return (
      <div className="flex w-64 flex-col gap-2">
        <DatePicker
          value={valor}
          onValueChange={(next) => setValor(next as string | null)}
        >
          <DatePickerField>
            <DatePickerInput aria-label="Data de publicação" />
            <DatePickerClear aria-label="Limpar data">
              <IconX aria-hidden="true" />
            </DatePickerClear>
            <DatePickerTrigger />
          </DatePickerField>
          <DatePickerContent>
            <div className="flex w-32 flex-col gap-0.5 border-e pe-3">
              <DatePickerPreset value="2026-11-13">Hoje</DatePickerPreset>
              <DatePickerPreset value="2026-11-14">Amanhã</DatePickerPreset>
              <DatePickerPreset value="2026-11-27">
                Black Friday
              </DatePickerPreset>
              <DatePickerPreset value="2026-12-24">
                Véspera de Natal
              </DatePickerPreset>
            </div>
            <DatePickerCalendar />
          </DatePickerContent>
        </DatePicker>
        <p className="font-mono text-xs text-muted-foreground">
          value: {JSON.stringify(valor)}
        </p>
      </div>
    )
  },
}

const tokenColor = (root: HTMLElement, className: string) => {
  const probe = document.createElement("span")
  probe.className = className
  root.append(probe)
  const { color, backgroundColor } = getComputedStyle(probe)
  probe.remove()
  return { color, backgroundColor }
}

/* O botão e o popup falam pt-BR por padrão, e o nome do botão segue dizendo a data ou o intervalo escolhido. */
export const RotulosEmPortugues: Story = {
  name: "Rótulos em português",
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <DatePicker defaultValue="2026-11-20" closeOnSelect>
        <DatePickerField>
          <DatePickerInput aria-label="Data de publicação" />
          <DatePickerTrigger />
        </DatePickerField>
        <DatePickerContent />
      </DatePicker>
      <DatePicker mode="range" defaultValue={["2026-11-20", "2026-11-30"]}>
        <DatePickerField>
          <DatePickerInput aria-label="Início" />
          <DatePickerInput end aria-label="Fim" />
          <DatePickerTrigger />
        </DatePickerField>
        <DatePickerContent />
      </DatePicker>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", {
        name: "Escolher datas, sexta-feira, 20 de novembro de 2026 a segunda-feira, 30 de novembro de 2026",
      }),
    ).toBeVisible()
    const trigger = canvas.getByRole("button", {
      name: "Escolher data, sexta-feira, 20 de novembro de 2026",
    })
    await userEvent.click(trigger)
    const popup = await within(document.body).findByRole("dialog", {
      name: "Escolher data",
    })
    await userEvent.click(
      within(popup).getByRole("gridcell", { name: /\b24\b/ }),
    )
    await expect(trigger).toHaveAccessibleName(
      "Escolher data, terça-feira, 24 de novembro de 2026",
    )
    await expect(
      canvas.getByRole("textbox", { name: "Data de publicação" }),
    ).toHaveValue("24/11/2026")
  },
}

/* Quando o onValueChange cancela a troca, o nome do botão continua na data que segue escolhida. */
export const TrocaCancelada: Story = {
  name: "Troca cancelada",
  render: () => (
    <DatePicker
      defaultValue="2026-12-15"
      onValueChange={(next, details) => {
        if (next === "2026-12-19") details.cancel()
      }}
    >
      <DatePickerField className="w-64">
        <DatePickerInput aria-label="Data de publicação" />
        <DatePickerTrigger />
      </DatePickerField>
      <DatePickerContent />
    </DatePicker>
  ),
  play: async ({ canvas }) => {
    const name = "Escolher data, terça-feira, 15 de dezembro de 2026"
    const trigger = canvas.getByRole("button", { name })
    await userEvent.click(trigger)
    const popup = await within(document.body).findByRole("dialog")
    await userEvent.click(
      within(popup).getByRole("gridcell", { name: /\b19\b/ }),
    )
    await expect(trigger).toHaveAccessibleName(name)
    await expect(
      canvas.getByRole("textbox", { name: "Data de publicação" }),
    ).toHaveValue("15/12/2026")
    await userEvent.keyboard("{Escape}")
  },
}

/* Compacto e neutro: o calendário solto, num popover de 300px com outras peças, como o de agendar post do chat. */
export const CompactoNeutro: Story = {
  name: "Compacto e neutro",
  render: () => {
    const [dia, setDia] = React.useState<string | null>("2026-12-18")
    return (
      <div className="flex items-start gap-6">
        <div className="w-[300px] rounded-xl bg-popover p-1.5 text-sm text-popover-foreground shadow-popover">
          <Calendar
            value={dia}
            onValueChange={(next) => typeof next === "string" && setDia(next)}
            defaultMonth="2026-12"
            min="2026-12-14"
            today="2026-12-14"
            locale="pt-BR"
            weekdayFormat="narrow"
            showOutsideDays={false}
          >
            <DatePickerCalendar size="compact" variant="neutral" />
          </Calendar>
        </div>
        <DatePicker defaultValue="2026-12-18" today="2026-12-14">
          <DatePickerField className="w-48">
            <DatePickerInput aria-label="Data padrão" />
            <DatePickerTrigger aria-label="Abrir calendário" />
          </DatePickerField>
          <DatePickerContent />
        </DatePicker>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const [compact] = within(canvasElement).getAllByRole("grid")
    const grid = within(compact)
    const selected = grid.getByRole("gridcell", { selected: true })
    const today = compact.querySelector("[data-today]") as HTMLElement
    const weekday = compact.querySelector("th") as HTMLElement
    const ink = tokenColor(canvasElement, "bg-foreground text-background")
    await expect(getComputedStyle(selected).height).toBe("32px")
    await expect(getComputedStyle(selected).fontSize).toBe("13px")
    await expect(getComputedStyle(selected).backgroundColor).toBe(
      ink.backgroundColor,
    )
    await expect(getComputedStyle(selected).color).toBe(ink.color)
    await expect(getComputedStyle(today).boxShadow).toMatch(/1px inset/)
    await expect(getComputedStyle(weekday).fontSize).toBe("11px")
    await expect(
      canvasElement.querySelector("[data-size=compact] h2"),
    ).toHaveTextContent(/^dezembro de 2026$/)
    const next = grid.getByRole("gridcell", { name: /\b22\b/ })
    await userEvent.click(next)
    await expect(next).toHaveAttribute("aria-selected", "true")
    await expect(getComputedStyle(next).backgroundColor).toBe(
      ink.backgroundColor,
    )
    await userEvent.click(today)
    await expect(today).toHaveAttribute("aria-selected", "true")
    await expect(getComputedStyle(today).boxShadow).not.toMatch(/inset/)
    const primary = tokenColor(canvasElement, "bg-primary").backgroundColor
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Abrir calendário" }),
    )
    const popup = await within(document.body).findAllByRole("grid")
    const brand = within(popup[1]).getByRole("gridcell", { selected: true })
    await expect(getComputedStyle(brand).height).toBe("36px")
    await expect(getComputedStyle(brand).backgroundColor).toBe(primary)
    await userEvent.keyboard("{Escape}")
  },
}

/* No compacto, um intervalo é uma fileira de pílulas: as colunas têm folga e a faixa contínua ficaria partida. */
export const CompactoIntervalo: Story = {
  name: "Compacto, intervalo",
  render: () => (
    <div className="w-[300px] rounded-xl bg-popover p-1.5 text-sm text-popover-foreground shadow-popover">
      <Calendar
        mode="range"
        defaultValue={["2026-12-08", "2026-12-11"]}
        today="2026-12-14"
        locale="pt-BR"
        weekdayFormat="narrow"
        showOutsideDays={false}
      >
        <DatePickerCalendar size="compact" />
      </Calendar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const grid = within(within(canvasElement).getByRole("grid"))
    const start = grid.getByRole("gridcell", { name: /\b8\b/ })
    const middle = grid.getByRole("gridcell", { name: /\b9\b/ })
    const accent = tokenColor(canvasElement, "bg-accent").backgroundColor
    const primary = tokenColor(canvasElement, "bg-primary").backgroundColor
    await expect(start).toHaveAttribute("data-range-start")
    await expect(getComputedStyle(start).backgroundColor).toBe(primary)
    await expect(middle).toHaveAttribute("data-range-middle")
    await expect(getComputedStyle(middle).backgroundColor).toBe(accent)
    for (const day of [start, middle])
      await expect(getComputedStyle(day).borderRadius).toBe("10px")
  },
}

/* Uma data impossível com Enter deixa o campo inválido e mantém o valor anterior. */
export const Invalido: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-1.5">
      <DatePicker defaultValue="2026-11-20" max="2026-12-31">
        <DatePickerField>
          <DatePickerInput aria-label="Data de publicação" />
          <DatePickerTrigger />
        </DatePickerField>
        <DatePickerContent />
      </DatePicker>
    </div>
  ),
}

export const Desabilitado: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-3">
      <DatePicker defaultValue="2026-11-20" disabled>
        <DatePickerField>
          <DatePickerInput aria-label="Data de publicação" />
          <DatePickerTrigger />
        </DatePickerField>
        <DatePickerContent />
      </DatePicker>
      <TimeInput aria-label="Hora" defaultValue="18:30" disabled />
    </div>
  ),
}
