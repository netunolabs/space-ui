import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

import { Button } from "./button"
import { Field, FieldDescription, FieldError, FieldLabel } from "./field"
import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectGroup,
  SelectGroupLabel,
  SelectInput,
  SelectItem,
  SelectList,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./select"

const meta = {
  title: "Componentes/Select",
  component: Select,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

const objetivos = [
  { value: "alcance", label: "Alcance" },
  { value: "trafego", label: "Tráfego" },
  { value: "engajamento", label: "Engajamento" },
  { value: "leads", label: "Geração de leads" },
  { value: "conversoes", label: "Conversões" },
]

export const Default: Story = {
  render: () => (
    <Field className="w-72">
      <FieldLabel>Objetivo da campanha</FieldLabel>
      <Select placeholder="Escolha um objetivo">
        <SelectTrigger className="w-full" />
        <SelectContent>
          {objetivos.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  ),
}

export const Small: Story = {
  render: () => (
    <Select defaultValue="7d">
      <SelectTrigger size="sm" aria-label="Período" />
      <SelectContent>
        <SelectItem value="7d">Últimos 7 dias</SelectItem>
        <SelectItem value="30d">Últimos 30 dias</SelectItem>
        <SelectItem value="90d">Últimos 90 dias</SelectItem>
      </SelectContent>
    </Select>
  ),
}

export const Groups: Story = {
  render: () => (
    <Field className="w-72">
      <FieldLabel>Publicar em</FieldLabel>
      <Select placeholder="Escolha uma conta">
        <SelectTrigger className="w-full" />
        <SelectContent>
          <SelectGroup>
            <SelectGroupLabel>Instagram</SelectGroupLabel>
            <SelectItem value="ig-lumi">@lumicosmeticos</SelectItem>
            <SelectItem value="ig-loja">@lumi.loja</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectGroupLabel>Facebook</SelectGroupLabel>
            <SelectItem value="fb-lumi">Lumi Cosméticos</SelectItem>
            <SelectItem value="fb-loja" disabled>
              Lumi Loja (desconectada)
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  ),
}

export const Multiple: Story = {
  render: function Multiple() {
    const [value, setValue] = React.useState<string[]>(["instagram"])
    return (
      <Field className="w-72">
        <FieldLabel>Redes</FieldLabel>
        <Select
          multiple
          value={value}
          onValueChange={setValue}
          placeholder="Nenhuma"
        >
          <SelectTrigger className="w-full" />
          <SelectContent>
            <SelectItem value="instagram">Instagram</SelectItem>
            <SelectItem value="facebook">Facebook</SelectItem>
            <SelectItem value="tiktok">TikTok</SelectItem>
            <SelectItem value="linkedin">LinkedIn</SelectItem>
          </SelectContent>
        </Select>
        <FieldDescription>{value.length} selecionada(s)</FieldDescription>
      </Field>
    )
  },
}

const paises = [
  "Argentina",
  "Brasil",
  "Chile",
  "Colômbia",
  "Espanha",
  "Estados Unidos",
  "México",
  "Portugal",
  "Uruguai",
]

/* Busca dentro do popup: o foco fica no campo e as setas andam na lista. */
export const WithSearch: Story = {
  render: () => (
    <Field className="w-72">
      <FieldLabel>País do público</FieldLabel>
      <Select placeholder="Escolha um país">
        <SelectTrigger className="w-full" />
        <SelectContent>
          <SelectInput aria-label="Buscar país" placeholder="Buscar…" />
          <SelectList>
            {paises.map((pais) => (
              <SelectItem key={pais} value={pais}>
                {pais}
              </SelectItem>
            ))}
          </SelectList>
          <SelectEmpty className="px-2 py-1.5 text-sm text-muted-foreground">
            Nenhum país encontrado.
          </SelectEmpty>
        </SelectContent>
      </Select>
    </Field>
  ),
}

export const Disabled: Story = {
  render: () => (
    <Select disabled defaultValue="alcance">
      <SelectTrigger aria-label="Objetivo">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="alcance">Alcance</SelectItem>
      </SelectContent>
    </Select>
  ),
}

/* Envie sem escolher: o erro aparece. Escolha e envie para ver o FormData. */
export const InNativeForm: Story = {
  render: function InNativeForm() {
    const [sent, setSent] = React.useState("")
    return (
      <form
        className="flex w-72 flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(String(new FormData(event.currentTarget).get("objetivo")))
        }}
      >
        <Field name="objetivo">
          <FieldLabel>Objetivo</FieldLabel>
          <Select required placeholder="Escolha um objetivo">
            <SelectTrigger className="w-full" />
            <SelectContent>
              {objetivos.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError match="valueMissing">Escolha um objetivo.</FieldError>
        </Field>
        <Button type="submit" className="self-start">
          Continuar
        </Button>
        {sent && <p className="text-sm">objetivo = {sent}</p>}
      </form>
    )
  },
}
