import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconLayoutGrid, IconList } from "@tabler/icons-react"
import * as React from "react"
import { expect, userEvent, waitFor } from "storybook/test"

import { Button } from "./button"
import { Field, FieldLabel } from "./field"
import { SegmentedControl, SegmentedControlItem } from "./segmented-control"

const meta = {
  title: "Componentes/SegmentedControl",
  component: SegmentedControl,
  tags: ["autodocs"],
} satisfies Meta<typeof SegmentedControl>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <SegmentedControl aria-label="Período" defaultValue="7d">
      <SegmentedControlItem value="24h">24h</SegmentedControlItem>
      <SegmentedControlItem value="7d">7 dias</SegmentedControlItem>
      <SegmentedControlItem value="30d">30 dias</SegmentedControlItem>
      <SegmentedControlItem value="90d">90 dias</SegmentedControlItem>
    </SegmentedControl>
  ),
}

export const WithIcons: Story = {
  render: () => (
    <SegmentedControl aria-label="Visualização" defaultValue="grade">
      <SegmentedControlItem value="grade" aria-label="Grade">
        <IconLayoutGrid />
      </SegmentedControlItem>
      <SegmentedControlItem value="lista" aria-label="Lista">
        <IconList />
      </SegmentedControlItem>
    </SegmentedControl>
  ),
}

const tokenBackground = (root: HTMLElement, className: string) => {
  const probe = document.createElement("span")
  probe.className = className
  root.append(probe)
  const { backgroundColor } = getComputedStyle(probe)
  probe.remove()
  return backgroundColor
}

/* Sem trilho, para cabeçalhos de cartão: 28px, 13px e o escolhido em `--state-active`. */
export const Compact: Story = {
  name: "Compacto (28px)",
  render: () => (
    <div className="flex w-96 flex-col gap-4">
      <div className="flex items-center gap-2 rounded-xl border px-3 py-2">
        <span className="text-sm font-medium">Calendário de conteúdo</span>
        <SegmentedControl
          size="compact"
          aria-label="Visualização"
          defaultValue="semana"
          className="ml-auto"
        >
          <SegmentedControlItem value="semana">Semana</SegmentedControlItem>
          <SegmentedControlItem value="mes">Mês</SegmentedControlItem>
          <SegmentedControlItem value="lista">Lista</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <SegmentedControl aria-label="Período" defaultValue="7d">
        <SegmentedControlItem value="7d">7 dias</SegmentedControlItem>
        <SegmentedControlItem value="30d">30 dias</SegmentedControlItem>
      </SegmentedControl>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const [compact, regular] = canvas.getAllByRole("radiogroup")
    const week = canvas.getByRole("radio", { name: "Semana" })
    const month = canvas.getByRole("radio", { name: "Mês" })
    const indicator = compact.querySelector(
      "[data-slot=segmented-control-indicator]",
    ) as HTMLElement
    const active = tokenBackground(canvasElement, "bg-state-active")
    await expect(compact).toHaveAttribute("data-size", "compact")
    await expect(compact.getBoundingClientRect().height).toBe(28)
    await expect(getComputedStyle(compact).backgroundColor).toBe(
      "rgba(0, 0, 0, 0)",
    )
    await expect(getComputedStyle(week).fontSize).toBe("13px")
    await expect(getComputedStyle(week).fontWeight).toBe("400")
    await expect(getComputedStyle(indicator).backgroundColor).toBe(active)
    await expect(getComputedStyle(indicator).boxShadow).toBe("none")
    await userEvent.click(month)
    await expect(month).toBeChecked()
    await waitFor(() =>
      expect(indicator.getBoundingClientRect().left).toBeCloseTo(
        month.getBoundingClientRect().left,
        0,
      ),
    )
    await expect(regular).toHaveAttribute("data-size", "default")
    await expect(regular.getBoundingClientRect().height).toBe(36)
    await expect(getComputedStyle(regular).backgroundColor).not.toBe(
      "rgba(0, 0, 0, 0)",
    )
    month.blur()
  },
}

export const Vertical: Story = {
  render: () => (
    <SegmentedControl
      aria-label="Formato"
      defaultValue="feed"
      orientation="vertical"
    >
      <SegmentedControlItem value="feed">Feed</SegmentedControlItem>
      <SegmentedControlItem value="stories">Stories</SegmentedControlItem>
      <SegmentedControlItem value="reels">Reels</SegmentedControlItem>
    </SegmentedControl>
  ),
}

export const Disabled: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <SegmentedControl aria-label="Formato" defaultValue="feed" disabled>
        <SegmentedControlItem value="feed">Feed</SegmentedControlItem>
        <SegmentedControlItem value="reels">Reels</SegmentedControlItem>
      </SegmentedControl>
      <SegmentedControl aria-label="Formato" defaultValue="feed">
        <SegmentedControlItem value="feed">Feed</SegmentedControlItem>
        <SegmentedControlItem value="reels" disabled>
          Reels (só vídeo)
        </SegmentedControlItem>
      </SegmentedControl>
    </div>
  ),
}

export const Controlled: Story = {
  render: function Controlled() {
    const [value, setValue] = React.useState<"feed" | "stories" | "reels">(
      "feed",
    )
    return (
      <div className="flex flex-col gap-2">
        <SegmentedControl
          aria-label="Formato"
          value={value}
          onValueChange={(next) => next && setValue(next)}
        >
          <SegmentedControlItem value="feed">Feed</SegmentedControlItem>
          <SegmentedControlItem value="stories">Stories</SegmentedControlItem>
          <SegmentedControlItem value="reels">Reels</SegmentedControlItem>
        </SegmentedControl>
        <p className="text-sm text-muted-foreground">Formato: {value}</p>
      </div>
    )
  },
}

export const InNativeForm: Story = {
  render: function InNativeForm() {
    const [sent, setSent] = React.useState("")
    return (
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(String(new FormData(event.currentTarget).get("formato")))
        }}
      >
        <Field name="formato">
          <FieldLabel>Formato do post</FieldLabel>
          <SegmentedControl defaultValue="feed">
            <SegmentedControlItem value="feed">Feed</SegmentedControlItem>
            <SegmentedControlItem value="stories">Stories</SegmentedControlItem>
            <SegmentedControlItem value="reels">Reels</SegmentedControlItem>
          </SegmentedControl>
        </Field>
        <Button type="submit" size="sm" className="self-start">
          Salvar
        </Button>
        {sent && <p className="text-sm">formato = {sent}</p>}
      </form>
    )
  },
}
