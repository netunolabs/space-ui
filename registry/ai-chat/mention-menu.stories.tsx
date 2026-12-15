import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconCalendarTime,
  IconClipboardList,
  IconFileTypePdf,
  IconListCheck,
  IconSpeakerphone,
} from "@tabler/icons-react"
import {
  type TextEditorAdapter,
  textFieldAdapter,
} from "@ui-sdk/react/trigger-menu"
import * as React from "react"
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import { formatDay, formatNumber } from "./chat-format"
import { Composer, type ComposerProps } from "./composer"
import { ComposerMenu } from "./composer-menu"
import {
  type MentionGroup,
  type MentionItem,
  MentionMenu,
  MentionMenuInput,
  type MentionMenuProps,
} from "./mention-menu"

const results: MentionGroup[] = [
  {
    id: "agents",
    label: "Agentes",
    items: [
      {
        value: "pesquisa-de-pauta",
        label: "Pesquisa de pauta",
        context: "trabalhando",
        kind: "Agente",
        avatar: "agent",
        hue: "saturno",
      },
      {
        value: "community-manager",
        label: "Community manager",
        context: "aguardando você",
        kind: "Agente",
        avatar: "agent",
        hue: "netuno",
      },
    ],
  },
  {
    id: "campaigns",
    label: "Campanhas",
    items: [
      {
        value: "natal-2026",
        label: "Natal 2026",
        context: "ativa · R$ 1.200/dia",
        kind: "Campanha",
        icon: IconSpeakerphone,
        status: "success",
      },
      {
        value: "kit-natal-remarketing",
        label: "Kit Natal: remarketing",
        context: "pausada · R$ 300/dia",
        kind: "Campanha",
        icon: IconSpeakerphone,
        status: "warning",
      },
    ],
  },
  {
    id: "posts",
    label: "Posts",
    items: [
      {
        value: "carrossel-kit-natal",
        label: "Carrossel Kit Natal",
        context: formatDay("2026-12-03"),
        kind: "Post",
        image: sampleImages[1].src,
      },
      {
        value: "reels-kit-natal",
        label: "Reels: abrindo o Kit Natal",
        context: formatDay("2026-12-05"),
        kind: "Post",
        image: sampleImages[4].src,
      },
    ],
  },
  {
    id: "files",
    label: "Arquivos da marca",
    items: [
      {
        value: "natal-moodboard",
        label: "natal-moodboard.pdf",
        context: `${formatNumber(2.4)} MB`,
        kind: "Arquivo",
        icon: IconFileTypePdf,
      },
    ],
  },
  {
    id: "people",
    label: "Pessoas",
    items: [
      {
        value: "natalia-souza",
        label: "Natália Souza",
        context: "social media",
        kind: "Pessoa",
        avatar: "person",
      },
    ],
  },
]

const commands: MentionItem[] = [
  {
    value: "briefing",
    label: "briefing",
    context: "Começa um briefing de campanha",
    icon: IconClipboardList,
  },
  {
    value: "plano",
    label: "plano",
    context: "Pede um plano antes de executar",
    icon: IconListCheck,
  },
  {
    value: "resumo-da-semana",
    label: "resumo da semana",
    context: "Os números dos últimos 7 dias",
    icon: IconCalendarTime,
  },
]

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()

/* A busca é de quem usa o menu: aqui, um filtro local no lugar da API. */
function search(groups: MentionGroup[], query: string) {
  if (!query) return []
  return groups.map((group) => ({
    ...group,
    items: group.items.filter((item) =>
      plain(item.label).includes(plain(query)),
    ),
  }))
}

function Playground({ groups = [], onQueryChange, ...args }: MentionMenuProps) {
  const [box, setBox] = React.useState<HTMLDivElement | null>(null)
  const [query, setQuery] = React.useState("")
  return (
    <div className="w-[min(100%,46rem)] px-4 pt-80 pb-4">
      <MentionMenu
        {...args}
        groups={search(groups, query)}
        anchor={box}
        onQueryChange={(next, details) => {
          setQuery(next)
          onQueryChange?.(next, details)
        }}
      >
        <div
          ref={setBox}
          className="rounded-xl bg-background shadow-composer ring-1 ring-border"
        >
          <MentionMenuInput
            aria-label="Mensagem para Mídia paga"
            placeholder="Peça algo à Mídia paga. Use @ para citar campanhas e posts"
            className="block min-h-24 w-full resize-none bg-transparent px-4 pt-3 text-sm outline-none placeholder:text-faint-foreground"
          />
        </div>
      </MentionMenu>
    </div>
  )
}

const meta = {
  title: "AI Chat/Composer/Menu de menções",
  component: MentionMenu,
  tags: ["autodocs"],
  args: {
    groups: results,
    commands,
    onQueryChange: fn(),
    onSelect: fn(),
    onRetry: fn(),
    children: null,
  },
  render: (args) => <Playground {...args} />,
  parameters: { a11y: { test: "error" } },
} satisfies Meta<typeof MentionMenu>

export default meta
type Story = StoryObj<typeof meta>

async function typeInto(canvasElement: HTMLElement, text: string) {
  const field = within(canvasElement).getByRole("textbox", {
    name: "Mensagem para Mídia paga",
  })
  await userEvent.type(field, text)
  /* Para o campo, o userEvent não é digitação de verdade: Control+Espaço abre o menu no gatilho digitado. */
  await userEvent.keyboard("{Control>} {/Control}")
  await waitFor(() =>
    expect(
      canvasElement.ownerDocument.querySelector(
        "[data-slot=trigger-menu-content]",
      ),
    ).toBeVisible(),
  )
  return { field }
}

const menu = (canvasElement: HTMLElement) =>
  canvasElement.ownerDocument.querySelector(
    "[data-slot=trigger-menu-content]",
  ) as HTMLElement

export const Hint: Story = {
  name: "Dica (digite para buscar)",
  play: async ({ canvasElement, args }) => {
    await typeInto(canvasElement, "@")
    await expect(menu(canvasElement)).toHaveTextContent(
      "Digite para buscar campanhas, posts, arquivos, agentes e pessoas",
    )
    await expect(within(menu(canvasElement)).queryAllByRole("option")).toEqual(
      [],
    )
    await expect(args.onSelect).not.toHaveBeenCalled()
  },
}

export const Searching: Story = {
  name: "Buscando",
  args: { groups: [], status: "loading" },
  play: async ({ canvasElement, args }) => {
    await typeInto(canvasElement, "@nat")
    await expect(menu(canvasElement)).toHaveTextContent("Buscando…")
    await expect(
      menu(canvasElement).querySelector("[data-slot=spinner]"),
    ).not.toBeNull()
    await expect(args.onQueryChange).toHaveBeenLastCalledWith("nat", {
      trigger: "@",
    })
  },
}

export const GroupedResults: Story = {
  name: "Resultados agrupados",
  play: async ({ canvasElement }) => {
    const { field } = await typeInto(
      canvasElement,
      "Compara o desempenho do @nat",
    )
    const list = within(menu(canvasElement))
    await expect(list.getAllByRole("group").map((g) => g.textContent)).toEqual(
      expect.arrayContaining([expect.stringContaining("Campanhas")]),
    )
    await expect(list.getAllByRole("option")).toHaveLength(6)
    await expect(
      list.getByRole("option", { name: /Natal 2026/ }),
    ).toHaveAttribute("title", "Campanha: Natal 2026")
    await expect(
      list.getByRole("option", { name: "Natália Souza social media" }),
    ).toBeVisible()
    await expect(field).toHaveAttribute(
      "aria-controls",
      list.getByRole("listbox").id,
    )
    await expect(field).toHaveFocus()
  },
}

export const KeyboardHighlight: Story = {
  name: "Item escolhido pelo teclado",
  play: async ({ canvasElement, step }) => {
    const { field } = await typeInto(canvasElement, "@nat")
    const list = within(menu(canvasElement))
    const options = list.getAllByRole("option")
    const [first, second] = options
    const last = options[options.length - 1]
    await step("as setas movem o destaque e dão a volta", async () => {
      await expect(first).toHaveAttribute("data-highlighted")
      await userEvent.keyboard("{ArrowUp}")
      await expect(last).toHaveAttribute("data-highlighted")
      await expect(field).toHaveAttribute("aria-activedescendant", last.id)
      await userEvent.keyboard("{ArrowDown}")
      await expect(field).toHaveAttribute("aria-activedescendant", first.id)
      await userEvent.keyboard("{ArrowDown}")
      await expect(second).toHaveAttribute("data-highlighted")
      await expect(field).toHaveAttribute("aria-activedescendant", second.id)
    })
    await step("Esc fecha e mantém o texto e o foco", async () => {
      await userEvent.keyboard("{Escape}")
      await waitFor(() => expect(menu(canvasElement)).toBeNull())
      await expect(field).toHaveValue("@nat")
      await expect(field).toHaveFocus()
    })
    await step("Control+Espaço abre de novo para a captura", async () => {
      await userEvent.keyboard("{Control>} {/Control}")
      await waitFor(() => expect(menu(canvasElement)).toBeVisible())
      await userEvent.keyboard("{ArrowDown}")
      await expect(
        within(menu(canvasElement)).getAllByRole("option")[1],
      ).toHaveAttribute("data-highlighted")
    })
  },
}

const announcer = (canvasElement: HTMLElement) =>
  canvasElement.querySelector("[data-slot=announcer]")

export const ChooseInserts: Story = {
  name: "Enter, Tab e clique inserem a menção",
  play: async ({ canvasElement, args, step }) => {
    const { field } = await typeInto(
      canvasElement,
      "Compara o desempenho do @nat",
    )
    await step("Enter insere e anuncia", async () => {
      await userEvent.keyboard("{Enter}")
      await expect(args.onSelect).toHaveBeenCalledWith(
        expect.objectContaining({ value: "natal-2026" }),
        expect.objectContaining({ trigger: "@" }),
      )
      await expect(field).toHaveValue("Compara o desempenho do @Natal 2026 ")
      await waitFor(() => expect(menu(canvasElement)).toBeNull())
      await expect(announcer(canvasElement)).toHaveTextContent(
        "Inserido: Natal 2026",
      )
    })
    await step("Tab completa", async () => {
      await userEvent.clear(field)
      await typeInto(canvasElement, "@carr")
      await userEvent.keyboard("{Tab}")
      await expect(field).toHaveValue("@Carrossel Kit Natal ")
      await expect(field).toHaveFocus()
    })
    await step("o clique insere sem tirar o foco do campo", async () => {
      await userEvent.clear(field)
      await typeInto(canvasElement, "@reels")
      await userEvent.click(
        within(menu(canvasElement)).getByRole("option", { name: /Reels/ }),
      )
      await expect(field).toHaveValue("@Reels: abrindo o Kit Natal ")
      await expect(field).toHaveFocus()
      await expect(args.onSelect).toHaveBeenCalledTimes(3)
    })
  },
}

export const NothingFound: Story = {
  name: "Nada encontrado",
  play: async ({ canvasElement }) => {
    await typeInto(canvasElement, "@black")
    await expect(menu(canvasElement)).toHaveTextContent(
      "Nada encontrado para “black”",
    )
    await expect(within(menu(canvasElement)).queryAllByRole("option")).toEqual(
      [],
    )
  },
}

const spokenStatus = (canvasElement: HTMLElement) =>
  canvasElement.ownerDocument.querySelector(
    "[data-slot=trigger-menu-status]",
  ) as HTMLElement

export const SearchFailed: Story = {
  name: "Erro ao buscar",
  args: { status: "error" },
  play: async ({ canvasElement, args, step }) => {
    await step("os comandos do / não herdam o erro da busca", async () => {
      const { field } = await typeInto(canvasElement, "/")
      await expect(
        within(menu(canvasElement)).getAllByRole("option"),
      ).toHaveLength(3)
      await waitFor(() =>
        expect(spokenStatus(canvasElement)).toHaveTextContent(
          "3 resultados. Use as setas e Enter para escolher.",
        ),
      )
      await userEvent.keyboard("{Escape}")
      await userEvent.clear(field)
    })
    const { field } = await typeInto(canvasElement, "@nat")
    await expect(menu(canvasElement)).toHaveTextContent(
      "Não deu para buscar.Tentar de novo",
    )
    await waitFor(() =>
      expect(spokenStatus(canvasElement)).toHaveTextContent(
        "Não deu para buscar. Enter tenta de novo.",
      ),
    )
    await expect(spokenStatus(canvasElement)).not.toHaveTextContent("resultado")
    const retry = within(menu(canvasElement)).getByRole("option", {
      name: "Tentar de novo",
    })
    await expect(retry).toHaveAttribute("data-highlighted")
    await userEvent.keyboard("{Enter}")
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await expect(field).toHaveValue("@nat")
    await waitFor(() =>
      expect(
        within(menu(canvasElement)).getByRole("option", {
          name: "Tentar de novo",
        }),
      ).toHaveAttribute("data-highlighted"),
    )
    await userEvent.click(
      within(menu(canvasElement)).getByRole("option", {
        name: "Tentar de novo",
      }),
    )
    await expect(args.onRetry).toHaveBeenCalledTimes(2)
    await expect(field).toHaveFocus()
    await expect(args.onSelect).not.toHaveBeenCalled()
  },
}

export const Commands: Story = {
  name: "Comandos com /",
  play: async ({ canvasElement, args, step }) => {
    const { field } = await typeInto(canvasElement, "/")
    const list = within(menu(canvasElement))
    await expect(list.getAllByRole("option")).toHaveLength(3)
    await expect(list.getAllByRole("option")[0]).toHaveTextContent(
      "/briefing Começa um briefing de campanha",
    )
    await step("filtra e insere o comando", async () => {
      await userEvent.type(field, "pl")
      await waitFor(() => expect(list.getAllByRole("option")).toHaveLength(1))
      await userEvent.keyboard("{Enter}")
      await expect(args.onSelect).toHaveBeenCalledWith(
        expect.objectContaining({ value: "plano" }),
        expect.objectContaining({ trigger: "/" }),
      )
      await expect(field).toHaveValue("/plano ")
    })
    await step("abre de novo para a captura", async () => {
      await userEvent.clear(field)
      await typeInto(canvasElement, "/")
    })
  },
}

/* O userEvent não conta como digitação para o menu; o fim de uma composição de IME conta, e é o caminho aqui. */
function compose(field: HTMLTextAreaElement, value: string) {
  fireEvent.compositionStart(field)
  field.value = value
  fireEvent.compositionEnd(field)
}

const textbox = (canvasElement: HTMLElement) =>
  within(canvasElement).getByRole<HTMLTextAreaElement>("textbox", {
    name: "Mensagem para Mídia paga",
  })

/* Digitado de verdade, o @ abre o menu sozinho; o @ de um e-mail não abre, e o clique fora fecha. */
export const OpensAfterAt: Story = {
  name: "Abre depois do @ (não num e-mail)",
  play: async ({ canvasElement, args, step }) => {
    const input = textbox(canvasElement)
    await userEvent.click(input)
    await step("o @ de um e-mail não abre", async () => {
      compose(input, "Manda para ana@lumi")
      await userEvent.keyboard("{Control>} {/Control}")
      await expect(menu(canvasElement)).toBeNull()
      await expect(args.onQueryChange).not.toHaveBeenCalled()
    })
    await step("o @ depois de um espaço abre", async () => {
      compose(input, "Manda para ana@lumi o relatório e cita @")
      await waitFor(() => expect(menu(canvasElement)).toBeVisible())
      await expect(menu(canvasElement)).toHaveTextContent(
        "Digite para buscar campanhas, posts, arquivos, agentes e pessoas",
      )
    })
    await step("o clique fora fecha", async () => {
      await userEvent.click(canvasElement.ownerDocument.body)
      await waitFor(() => expect(menu(canvasElement)).toBeNull())
      await expect(input).toHaveValue(
        "Manda para ana@lumi o relatório e cita @",
      )
    })
  },
}

/* Sem `commands`, a barra no começo é texto: o menu não abre só com a dica do @. */
export const NoCommands: Story = {
  name: "Sem comandos, a barra é texto",
  args: { commands: [] },
  play: async ({ canvasElement }) => {
    const input = textbox(canvasElement)
    await userEvent.click(input)
    compose(input, "/")
    await userEvent.keyboard("{Control>} {/Control}")
    await new Promise((resolve) => setTimeout(resolve, 100))
    await expect(menu(canvasElement)).toBeNull()
    compose(input, "/ ou @")
    await waitFor(() => expect(menu(canvasElement)).toBeVisible())
  },
}

const sendMessage = fn()

/* No app, o menu liga no editor do Composer pelo `editor`; Enter com o menu aberto insere e não envia. */
function InComposer({
  groups = [],
  start,
  defaultValue,
  ...args
}: MentionMenuProps & Pick<ComposerProps, "start" | "defaultValue">) {
  const [box, setBox] = React.useState<HTMLFormElement | null>(null)
  const [editor, setEditor] = React.useState<TextEditorAdapter>()
  const [query, setQuery] = React.useState("")
  const connect = React.useCallback((node: HTMLTextAreaElement | null) => {
    setEditor(node ? textFieldAdapter(node) : undefined)
  }, [])
  return (
    <div className="w-[min(100%,46rem)] px-4 pt-80 pb-4">
      <MentionMenu
        {...args}
        groups={search(groups, query)}
        editor={editor}
        anchor={box}
        onQueryChange={setQuery}
      >
        <Composer
          ref={setBox}
          editorRef={connect}
          label="Mensagem para Mídia paga"
          placeholder="Peça algo à Mídia paga. Use @ para citar campanhas e posts"
          shortcut={null}
          start={start}
          defaultValue={defaultValue}
          onSubmit={(text) => sendMessage(text)}
        />
      </MentionMenu>
    </div>
  )
}

export const WithComposer: Story = {
  name: "No editor do Composer",
  render: (args) => <InComposer {...args} />,
  play: async ({ canvasElement, args }) => {
    sendMessage.mockClear()
    const { field: input } = await typeInto(canvasElement, "Compara o @nat")
    await expect(input).toHaveAttribute("aria-controls")
    await userEvent.keyboard("{Enter}")
    await expect(input).toHaveValue("Compara o @Natal 2026 ")
    await expect(sendMessage).not.toHaveBeenCalled()
    await expect(args.onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ value: "natal-2026" }),
      expect.objectContaining({ trigger: "@" }),
    )
    await waitFor(() => expect(menu(canvasElement)).toBeNull())
    await userEvent.keyboard("{Enter}")
    await expect(sendMessage).toHaveBeenCalledWith("Compara o @Natal 2026")
    await typeInto(canvasElement, "@reels")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(menu(canvasElement)).toBeNull())
    await expect(input).toHaveFocus()
    await userEvent.keyboard("{Control>} {/Control}")
    await waitFor(() => expect(menu(canvasElement)).toBeVisible())
  },
}

/* O "Citar" do menu + põe o @ como digitado: o menu abre na dica, e a escolha não repete o espaço que já vem depois. */
export const CiteFromPlus: Story = {
  name: "Citar pelo menu +",
  render: (args) => (
    <InComposer
      {...args}
      defaultValue="Compara com a semana passada"
      start={<ComposerMenu actions={["mention"]} />}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole<HTMLTextAreaElement>("textbox", {
      name: "Mensagem para Mídia paga",
    })
    await userEvent.click(input)
    input.setSelectionRange(8, 8)
    await userEvent.click(
      canvas.getByRole("button", { name: "Adicionar ao pedido" }),
    )
    await userEvent.click(
      await within(canvasElement.ownerDocument.body).findByRole("menuitem", {
        name: "Citar uma campanha ou post",
      }),
    )
    await waitFor(() => expect(menu(canvasElement)).toBeVisible())
    await expect(menu(canvasElement)).toHaveTextContent(
      "Digite para buscar campanhas, posts, arquivos, agentes e pessoas",
    )
    await expect(input).toHaveFocus()
    await expect(input).toHaveValue("Compara @ com a semana passada")
    await expect(input.selectionStart).toBe(9)
    await userEvent.keyboard("nat{Control>} {/Control}")
    await within(menu(canvasElement)).findByRole("option", {
      name: /Natal 2026/,
    })
    await userEvent.keyboard("{Enter}")
    await expect(input).toHaveValue("Compara @Natal 2026 com a semana passada")
  },
}
