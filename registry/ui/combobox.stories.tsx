import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { Button } from "./button"
import {
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxClear,
  ComboboxContent,
  ComboboxControl,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "./combobox"

const contas = [
  { value: "ig-lojaaurora", label: "@lojaaurora", rede: "Instagram" },
  { value: "ig-auroraoutlet", label: "@aurora.outlet", rede: "Instagram" },
  { value: "fb-lojaaurora", label: "Loja Aurora", rede: "Facebook" },
  { value: "fb-aurora-sp", label: "Loja Aurora São Paulo", rede: "Facebook" },
  { value: "tt-lojaaurora", label: "@lojaaurora", rede: "TikTok" },
  { value: "li-aurora", label: "Aurora Varejo S.A.", rede: "LinkedIn" },
]
const redes = ["Instagram", "Facebook", "TikTok", "LinkedIn"]
const rotulo = (value: string) => {
  const c = contas.find((conta) => conta.value === value)
  return c ? `${c.label} · ${c.rede}` : value
}

function Itens() {
  return (
    <>
      <ComboboxEmpty>Nenhuma conta encontrada.</ComboboxEmpty>
      <ComboboxList>
        {redes.map((rede) => (
          <ComboboxGroup key={rede}>
            <ComboboxGroupLabel>{rede}</ComboboxGroupLabel>
            {contas
              .filter((conta) => conta.rede === rede)
              .map((conta) => (
                <ComboboxItem
                  key={conta.value}
                  value={conta.value}
                  label={`${conta.label} · ${conta.rede}`}
                  keywords={[conta.rede]}
                >
                  {conta.label}
                </ComboboxItem>
              ))}
          </ComboboxGroup>
        ))}
      </ComboboxList>
    </>
  )
}

const expectListOnTheBox = (root: HTMLElement) =>
  waitFor(() => {
    const box = root.querySelector("[data-slot=combobox-control]")
    const list = document.querySelector("[data-slot=combobox-content]")
    if (!box || !list) throw new Error("a caixa ou a lista não está na página")
    for (const motion of list.getAnimations()) motion.finish()
    const boxRect = box.getBoundingClientRect()
    const listRect = list.getBoundingClientRect()
    expect(Math.abs(listRect.left - boxRect.left)).toBeLessThan(1)
    expect(Math.abs(listRect.width - boxRect.width)).toBeLessThan(1)
  })

/* A lista guarda 8px da borda da janela: com a caixa encostada nela, a lista desloca e o teste de alinhamento não vale. */
const offTheEdge = (Story: () => React.ReactNode) => (
  <div className="flex flex-col gap-1.5 p-4">
    <Story />
  </div>
)

const meta = {
  title: "Componentes/Combobox",
  component: Combobox,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="flex w-96 flex-col gap-1.5">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Combobox>

export default meta
type Story = StoryObj<typeof meta>

/* Digite "tik" ou "são": o filtro também olha a rede (keywords). */
export const UmaConta: Story = {
  render: () => (
    <Combobox>
      <ComboboxLabel>Publicar como</ComboboxLabel>
      <ComboboxControl>
        <ComboboxInput placeholder="Buscar conta ou página…" />
        <ComboboxClear aria-label="Limpar conta" />
        <ComboboxTrigger aria-label="Mostrar contas" />
      </ComboboxControl>
      <ComboboxContent>
        <Itens />
      </ComboboxContent>
    </Combobox>
  ),
}

/* A lista começa na borda da caixa e tem a largura dela, com ou sem o botão de limpar. */
export const ListaNaCaixa: Story = {
  decorators: [offTheEdge],
  render: () => (
    <Combobox itemToLabel={rotulo}>
      <ComboboxLabel>Publicar como</ComboboxLabel>
      <ComboboxControl>
        <ComboboxInput placeholder="Buscar conta ou página…" />
        <ComboboxClear aria-label="Limpar conta" />
        <ComboboxTrigger aria-label="Mostrar contas" />
      </ComboboxControl>
      <ComboboxContent>
        <Itens />
      </ComboboxContent>
    </Combobox>
  ),
  play: async ({ canvas, canvasElement }) => {
    const page = within(document.body)
    await userEvent.click(
      canvas.getByRole("combobox", { name: "Publicar como" }),
    )
    await expectListOnTheBox(canvasElement)
    await userEvent.click(
      await page.findByRole("option", { name: "Loja Aurora São Paulo" }),
    )
    await expect(
      await canvas.findByRole("button", { name: "Limpar conta" }),
    ).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Mostrar contas" }),
    )
    await page.findAllByRole("option")
    await expectListOnTheBox(canvasElement)
    await userEvent.keyboard("{Escape}")
  },
}

/* Aberta ao montar: a caixa ainda não existe no primeiro render, e a lista nasce alinhada a ela mesmo assim. */
export const AbertaAoMontar: Story = {
  decorators: [offTheEdge],
  render: () => (
    <Combobox defaultOpen defaultValue="fb-aurora-sp" itemToLabel={rotulo}>
      <ComboboxLabel>Publicar como</ComboboxLabel>
      <ComboboxControl>
        <ComboboxInput placeholder="Buscar conta ou página…" />
        <ComboboxClear aria-label="Limpar conta" />
        <ComboboxTrigger aria-label="Mostrar contas" />
      </ComboboxControl>
      <ComboboxContent>
        <Itens />
      </ComboboxContent>
    </Combobox>
  ),
  play: async ({ canvasElement }) => {
    await within(document.body).findAllByRole("option")
    await expectListOnTheBox(canvasElement)
    await userEvent.keyboard("{Escape}")
  },
}

const expectListOnTheField = (root: HTMLElement, field: Element) =>
  waitFor(() => {
    const box = root.querySelector("[data-slot=combobox-control]")
    const list = document.querySelector("[data-slot=combobox-content]")
    if (!box || !list) throw new Error("a caixa ou a lista não está na página")
    for (const motion of list.getAnimations()) motion.finish()
    const boxRect = box.getBoundingClientRect()
    const fieldRect = field.getBoundingClientRect()
    const listRect = list.getBoundingClientRect()
    expect(fieldRect.left - boxRect.left).toBeGreaterThan(8)
    expect(Math.abs(listRect.left - fieldRect.left)).toBeLessThan(1)
    expect(Math.abs(listRect.width - fieldRect.width)).toBeLessThan(1)
  })

/* Com `anchor={null}`, a lista volta ao padrão do ui-sdk: alinha ao campo de texto, recuado na caixa, e toma a largura dele. */
export const AncoraNoCampo: Story = {
  decorators: [offTheEdge],
  render: () => (
    <Combobox>
      <ComboboxLabel>Publicar como</ComboboxLabel>
      <ComboboxControl>
        <ComboboxInput placeholder="Buscar conta ou página…" />
        <ComboboxTrigger aria-label="Mostrar contas" />
      </ComboboxControl>
      <ComboboxContent anchor={null}>
        <Itens />
      </ComboboxContent>
    </Combobox>
  ),
  play: async ({ canvas, canvasElement }) => {
    const input = canvas.getByRole("combobox", { name: "Publicar como" })
    await userEvent.click(input)
    await within(document.body).findAllByRole("option")
    await expectListOnTheField(canvasElement, input)
    await userEvent.keyboard("{Escape}")
  },
}

/* Com chips e `anchor={null}`, a lista alinha à área dos chips, como no ui-sdk. */
export const AncoraNosChips: Story = {
  decorators: [offTheEdge],
  render: () => (
    <Combobox multiple defaultValue={["ig-lojaaurora"]} itemToLabel={rotulo}>
      <ComboboxLabel>Contas</ComboboxLabel>
      <ComboboxControl>
        <ComboboxChips>
          <ComboboxValue>
            {(state) =>
              (state.value as string[]).map((value, index) => (
                <ComboboxChip key={value} value={value}>
                  {state.labels[index]}
                  <ComboboxChipRemove
                    aria-label={`Remover ${state.labels[index]}`}
                  />
                </ComboboxChip>
              ))
            }
          </ComboboxValue>
          <ComboboxInput placeholder="Adicionar conta…" />
        </ComboboxChips>
        <ComboboxTrigger aria-label="Mostrar contas" />
      </ComboboxControl>
      <ComboboxContent anchor={null}>
        <Itens />
      </ComboboxContent>
    </Combobox>
  ),
  play: async ({ canvas, canvasElement }) => {
    const chips = canvasElement.querySelector("[data-slot=combobox-chips]")
    if (!chips) throw new Error("os chips não estão na página")
    await userEvent.click(canvas.getByRole("combobox", { name: "Contas" }))
    await within(document.body).findAllByRole("option")
    await expectListOnTheField(canvasElement, chips)
    await userEvent.keyboard("{Escape}")
  },
}

/* Várias contas, como chips. Backspace no input vazio remove o último; a lista segue a caixa, não a área dos chips. */
export const VariasContas: Story = {
  decorators: [offTheEdge],
  render: () => (
    <Combobox
      multiple
      defaultValue={["ig-lojaaurora", "fb-lojaaurora"]}
      itemToLabel={rotulo}
    >
      <ComboboxLabel>Contas</ComboboxLabel>
      <ComboboxControl>
        <ComboboxChips>
          <ComboboxValue>
            {(state) =>
              (state.value as string[]).map((value, index) => (
                <ComboboxChip key={value} value={value}>
                  {state.labels[index]}
                  <ComboboxChipRemove
                    aria-label={`Remover ${state.labels[index]}`}
                  />
                </ComboboxChip>
              ))
            }
          </ComboboxValue>
          <ComboboxInput placeholder="Adicionar conta…" />
        </ComboboxChips>
        <ComboboxTrigger aria-label="Mostrar contas" />
      </ComboboxControl>
      <ComboboxContent>
        <Itens />
      </ComboboxContent>
    </Combobox>
  ),
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("combobox", { name: "Contas" }))
    await within(document.body).findAllByRole("option")
    await expectListOnTheBox(canvasElement)
    await userEvent.keyboard("{Escape}")
  },
}

/*
  No <form>: o FormData recebe um campo "contas" por valor escolhido.
  Envie vazio para ver o `required` segurar o envio.
*/
export const NoFormulario: Story = {
  render: () => {
    const [enviado, setEnviado] = React.useState<string | null>(null)
    return (
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          setEnviado(
            JSON.stringify(new FormData(event.currentTarget).getAll("contas")),
          )
        }}
      >
        <Combobox multiple name="contas" required itemToLabel={rotulo}>
          <div className="flex flex-col gap-1.5">
            <ComboboxLabel>Contas</ComboboxLabel>
            <ComboboxControl>
              <ComboboxChips>
                <ComboboxValue>
                  {(state) =>
                    (state.value as string[]).map((value, index) => (
                      <ComboboxChip key={value} value={value}>
                        {state.labels[index]}
                        <ComboboxChipRemove
                          aria-label={`Remover ${state.labels[index]}`}
                        />
                      </ComboboxChip>
                    ))
                  }
                </ComboboxValue>
                <ComboboxInput placeholder="Adicionar conta…" />
              </ComboboxChips>
              <ComboboxTrigger aria-label="Mostrar contas" />
            </ComboboxControl>
          </div>
          <ComboboxContent>
            <Itens />
          </ComboboxContent>
        </Combobox>
        <div className="flex gap-2">
          <Button type="submit">Salvar</Button>
          <Button type="reset" variant="ghost">
            Limpar
          </Button>
        </div>
        {enviado && (
          <output className="font-mono text-xs text-muted-foreground">
            FormData.contas: {enviado}
          </output>
        )}
      </form>
    )
  },
}

export const Controlado: Story = {
  render: () => {
    const [valor, setValor] = React.useState<string | null>("tt-lojaaurora")
    return (
      <>
        <Combobox value={valor} onValueChange={setValor} itemToLabel={rotulo}>
          <ComboboxLabel>Publicar como</ComboboxLabel>
          <ComboboxControl>
            <ComboboxInput placeholder="Buscar conta…" />
            <ComboboxTrigger aria-label="Mostrar contas" />
          </ComboboxControl>
          <ComboboxContent>
            <Itens />
          </ComboboxContent>
        </Combobox>
        <p className="font-mono text-xs text-muted-foreground">
          value: {JSON.stringify(valor)}
        </p>
      </>
    )
  },
}

/* O ComboboxEmpty fica montado como região viva: só ocupa espaço quando nada combina. */
export const SemResultado: Story = {
  render: () => (
    <Combobox>
      <ComboboxLabel>Publicar como</ComboboxLabel>
      <ComboboxControl>
        <ComboboxInput placeholder="Buscar conta…" />
        <ComboboxTrigger aria-label="Mostrar contas" />
      </ComboboxControl>
      <ComboboxContent>
        <Itens />
      </ComboboxContent>
    </Combobox>
  ),
  play: async ({ canvas }) => {
    const page = within(document.body)
    const input = canvas.getByRole("combobox", { name: "Publicar como" })
    await userEvent.click(input)
    await page.findAllByRole("option")
    const empty = document.querySelector<HTMLElement>(
      "[data-slot=combobox-empty]",
    )
    if (!empty) throw new Error("o ComboboxEmpty não está na página")
    await expect(empty.getBoundingClientRect().height).toBe(0)
    await userEvent.type(input, "zzz")
    await waitFor(() => {
      expect(page.getByText("Nenhuma conta encontrada.")).toBeVisible()
      expect(empty.getBoundingClientRect().height).toBeGreaterThan(0)
    })
    await userEvent.keyboard("{Escape}")
  },
}

export const Desabilitado: Story = {
  render: () => (
    <Combobox disabled defaultValue="ig-lojaaurora" itemToLabel={rotulo}>
      <ComboboxLabel>Publicar como</ComboboxLabel>
      <ComboboxControl>
        <ComboboxInput />
        <ComboboxTrigger aria-label="Mostrar contas" />
      </ComboboxControl>
      <ComboboxContent>
        <Itens />
      </ComboboxContent>
    </Combobox>
  ),
}
