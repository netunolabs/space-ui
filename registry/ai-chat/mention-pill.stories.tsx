import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconRepeat } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"
import { expect, fn, userEvent } from "storybook/test"

import { ChatProse } from "./chat-prose"
import { IconBox } from "./icon-box"
import { copyCleanText, MentionPill } from "./mention-pill"

const meta = {
  title: "AI Chat/Mensagens/Pílula de menção",
  component: MentionPill,
  tags: ["autodocs"],
  args: {
    kind: "campaign",
    label: "Natal 2026",
    status: "active",
    href: "#campanha-natal-2026",
    onClick: fn(),
    onOpen: fn(),
  },
  argTypes: {
    kind: {
      control: "select",
      options: ["agent", "campaign", "post", "file", "person", "conversation"],
    },
    status: {
      control: "select",
      options: ["active", "problem", "paused", "ended"],
    },
  },
} satisfies Meta<typeof MentionPill>

export default meta
type Story = StoryObj<typeof meta>

function Reply({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("w-[min(500px,calc(100vw-2rem))] p-4", className)}>
      <ChatProse className="px-2" onCopy={copyCleanText}>
        <p>{children}</p>
      </ChatProse>
    </div>
  )
}

/* O link da story não sai da página: o clique só chega ao `onClick` dos args. */
const stay =
  (spy?: React.MouseEventHandler<HTMLElement>) =>
  (event: React.MouseEvent<HTMLElement>) => {
    event.preventDefault()
    spy?.(event)
  }

function selectContents(node: Node) {
  const range = document.createRange()
  range.selectNodeContents(node)
  const selection = document.getSelection()
  selection?.removeAllRanges()
  selection?.addRange(range)
  return selection
}

/* O exemplo do catálogo num balão da pessoa. Copiar a frase leva as menções serializadas. */
export const InSentence: Story = {
  name: "Numa frase da pessoa (o exemplo)",
  render: (args) => (
    <div className="flex w-[min(792px,calc(100vw-2rem))] justify-end p-4">
      <div
        data-testid="bubble"
        onCopy={copyCleanText}
        className="max-w-[min(560px,85%)] rounded-2xl bg-surface-recessed px-3.5 py-2.5 text-sm leading-[22px]"
      >
        Compare{" "}
        <MentionPill
          kind="campaign"
          label="Natal 2026"
          status="active"
          href="#campanha-natal-2026"
          onClick={stay(args.onClick)}
        />{" "}
        com{" "}
        <MentionPill
          kind="campaign"
          label="Black Friday 2026"
          status="ended"
          href="#campanha-black-friday-2026"
          onClick={stay(args.onClick)}
        />{" "}
        e siga o{" "}
        <span className="whitespace-nowrap">
          <MentionPill
            kind="file"
            label="guia-da-marca-2026.pdf"
            onOpen={args.onOpen}
          />
          .
        </span>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const bubble = canvas.getByTestId("bubble")
    const selection = selectContents(bubble)
    const clipboard = new DataTransfer()
    bubble.dispatchEvent(
      new ClipboardEvent("copy", {
        clipboardData: clipboard,
        bubbles: true,
        cancelable: true,
      }),
    )
    await expect(clipboard.getData("text/plain")).toBe(
      "Compare @campanha:Natal 2026 com @campanha:Black Friday 2026 e siga o @arquivo:guia-da-marca-2026.pdf.",
    )
    selection?.removeAllRanges()
    await expect(
      canvas.getByRole("link", {
        description: "Campanha: Black Friday 2026 · encerrada",
      }),
    ).toBeVisible()
  },
}

/* O avatar do agente na frente; Enter e Espaço levam até ele. */
export const Agent: Story = {
  name: "Agente",
  render: (args) => (
    <Reply>
      Pedi para o{" "}
      <MentionPill
        kind="agent"
        label="Revisor de textos"
        hue="aurora"
        href="#agente-revisor"
        onClick={stay(args.onClick)}
      />{" "}
      olhar as legendas antes de agendar, e o{" "}
      <MentionPill
        kind="agent"
        label="Controle de verba"
        hue="nebulosa"
        href="#agente-verba"
        onClick={stay(args.onClick)}
      />{" "}
      confirma a verba.
    </Reply>
  ),
  play: async ({ args, canvas }) => {
    const reviewer = canvas.getByRole("link", {
      description: "Agente: Revisor de textos",
    })
    await expect(reviewer).toHaveAttribute("title", "Agente: Revisor de textos")
    await expect(
      reviewer.querySelector("[data-slot=agent-avatar]"),
    ).toHaveAttribute("data-hue", "aurora")
    await userEvent.tab()
    await expect(reviewer).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onClick).toHaveBeenCalledTimes(1)
    await userEvent.tab()
    await userEvent.keyboard(" ")
    await expect(args.onClick).toHaveBeenCalledTimes(2)
    await expect(reviewer.getBoundingClientRect().height).toBe(22)
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* O ponto só aparece quando diz algo: ativa em verde, com problema em vermelho. */
export const Campaign: Story = {
  name: "Campanha (com ponto de status)",
  render: (args) => (
    <Reply>
      <MentionPill
        kind="campaign"
        label="Natal 2026"
        status="active"
        href="#natal"
        onClick={stay(args.onClick)}
      />{" "}
      está ativa,{" "}
      <MentionPill
        kind="campaign"
        label="Black Friday 2026"
        status="problem"
        href="#black-friday"
        onClick={stay(args.onClick)}
      />{" "}
      teve um problema no pagamento e{" "}
      <MentionPill
        kind="campaign"
        label="Dia das Mães 2026"
        status="paused"
        href="#dia-das-maes"
        onClick={stay(args.onClick)}
      />{" "}
      está pausada.
    </Reply>
  ),
  play: async ({ canvas }) => {
    const active = canvas.getByRole("link", {
      description: "Campanha: Natal 2026 · ativa",
    })
    const problem = canvas.getByRole("link", {
      description: "Campanha: Black Friday 2026 · com problema",
    })
    const paused = canvas.getByRole("link", {
      description: "Campanha: Dia das Mães 2026 · pausada",
    })
    await expect(
      active.querySelector("[data-slot=status-dot]"),
    ).toHaveAttribute("data-tone", "success")
    await expect(
      problem.querySelector("[data-slot=status-dot]"),
    ).toHaveAttribute("data-tone", "danger")
    await expect(paused.querySelector("[data-slot=status-dot]")).toBeNull()
  },
}

export const Post: Story = {
  name: "Post",
  render: (args) => (
    <Reply>
      O{" "}
      <MentionPill
        kind="post"
        platform="instagram"
        label="Carrossel Kit Natal"
        href="#post-carrossel"
        onClick={stay(args.onClick)}
      />{" "}
      e o{" "}
      <MentionPill
        kind="post"
        platform="tiktok"
        label="Unboxing do kit"
        href="#post-unboxing"
        onClick={stay(args.onClick)}
      />{" "}
      trouxeram mais cliques que o{" "}
      <span className="whitespace-nowrap">
        <MentionPill
          kind="post"
          platform="linkedin"
          label="Balanço de 2026"
          href="#post-balanco"
          onClick={stay(args.onClick)}
        />
        .
      </span>
    </Reply>
  ),
  play: async ({ canvas }) => {
    for (const name of [
      "Post no Instagram: Carrossel Kit Natal",
      "Post no TikTok: Unboxing do kit",
      "Post no LinkedIn: Balanço de 2026",
    ])
      await expect(
        canvas.getByRole("link", { description: name }),
      ).toBeVisible()
  },
}

/* Um arquivo abre na prévia, não navega: é um botão. A imagem ganha o ícone de foto. */
export const BrandFile: Story = {
  name: "Arquivo da marca",
  render: (args) => (
    <Reply>
      Segui o{" "}
      <MentionPill
        kind="file"
        label="guia-da-marca-2026.pdf"
        onOpen={args.onOpen}
      />{" "}
      e usei a{" "}
      <MentionPill kind="file" label="kit-natal-1.jpg" onOpen={args.onOpen} />{" "}
      como capa.
    </Reply>
  ),
  play: async ({ args, canvas }) => {
    const guide = canvas.getByRole("button", {
      description: "Arquivo da marca: guia-da-marca-2026.pdf",
    })
    await userEvent.click(guide)
    await expect(args.onOpen).toHaveBeenCalledTimes(1)
    const cover = canvas.getByRole("button", {
      description: "Arquivo da marca: kit-natal-1.jpg",
    })
    cover.focus()
    await userEvent.keyboard(" ")
    await userEvent.keyboard("{Enter}")
    await expect(args.onOpen).toHaveBeenCalledTimes(3)
    cover.blur()
  },
}

export const PersonAndConversation: Story = {
  name: "Pessoa e conversa",
  render: (args) => (
    <Reply>
      A{" "}
      <MentionPill
        kind="person"
        label="Marina Alves"
        href="#pessoa-marina"
        onClick={stay(args.onClick)}
      />{" "}
      aprovou o texto na conversa{" "}
      <span className="whitespace-nowrap">
        <MentionPill
          kind="conversation"
          label="Legendas do Kit Natal"
          href="#conversa-legendas"
          onClick={stay(args.onClick)}
        />
        .
      </span>
    </Reply>
  ),
  play: async ({ canvas }) => {
    const person = canvas.getByRole("link", {
      description: "Pessoa: Marina Alves",
    })
    await expect(
      person.querySelector("[data-slot=person-avatar]"),
    ).toHaveTextContent(/^M$/)
    await expect(
      canvas.getByRole("link", {
        description: "Conversa: Legendas do Kit Natal",
      }),
    ).toBeVisible()
  },
}

/* O Tab passa de pílula em pílula, e o foco do teclado ganha o anel da marca. */
export const KeyboardFocus: Story = {
  name: "Foco do teclado",
  render: (args) => (
    <Reply>
      A verba está em{" "}
      <MentionPill
        kind="campaign"
        label="Natal 2026"
        status="active"
        href="#natal"
        onClick={stay(args.onClick)}
      />{" "}
      e o post em{" "}
      <span className="whitespace-nowrap">
        <MentionPill
          kind="post"
          platform="instagram"
          label="Carrossel Kit Natal"
          href="#carrossel"
          onClick={stay(args.onClick)}
        />
        .
      </span>
    </Reply>
  ),
  play: async ({ canvas }) => {
    const campaign = canvas.getByRole("link", {
      description: "Campanha: Natal 2026 · ativa",
    })
    const post = canvas.getByRole("link", {
      description: "Post no Instagram: Carrossel Kit Natal",
    })
    await userEvent.tab()
    await expect(campaign).toHaveFocus()
    await userEvent.tab()
    await expect(post).toHaveFocus()
    const ring = getComputedStyle(post)
    await expect(ring.outlineStyle).toBe("solid")
    await expect(ring.outlineWidth).toBe("2px")
    await expect(ring.outlineOffset).toBe("2px")
  },
}

/* O editor seleciona a pílula sob o cursor e lhe dá o foco; o Backspace apaga a menção inteira. */
function MentionEditor() {
  const [mentioned, setMentioned] = React.useState(true)
  const field = React.useRef<HTMLDivElement>(null)
  return (
    <div className="w-[min(500px,calc(100vw-2rem))] p-4">
      <div
        ref={field}
        data-testid="editor"
        tabIndex={-1}
        className="rounded-xl bg-background px-3.5 py-3 text-sm leading-[22px] shadow-composer outline-none"
      >
        Compare{" "}
        {mentioned && (
          <MentionPill
            kind="campaign"
            label="Natal 2026"
            status="active"
            selected
            onRemove={() => {
              setMentioned(false)
              field.current?.focus()
            }}
          />
        )}
        <span
          aria-hidden="true"
          className="mx-px inline-block h-[18px] w-[1.5px] bg-foreground align-[-4px]"
        />{" "}
        com a Black Friday
      </div>
    </div>
  )
}

/* A cor que o token dá a um elemento solto, para comparar com a da pílula. */
function tokenColor(
  className: string,
  property: "backgroundColor" | "borderTopColor",
) {
  const probe = document.createElement("span")
  probe.className = className
  document.body.append(probe)
  const color = getComputedStyle(probe)[property]
  probe.remove()
  return color
}

export const InEditor: Story = {
  name: "No editor (selecionada)",
  render: () => <MentionEditor />,
  play: async ({ canvas }) => {
    const pill = canvas.getByTitle("Campanha: Natal 2026 · ativa")
    await expect(pill).toHaveAttribute("data-selected")
    await expect(pill.tagName).toBe("SPAN")
    await expect(pill).toHaveAttribute("data-mention", "@campanha:Natal 2026")
    await expect(pill).toHaveTextContent("Natal 2026 · ativa")
    const look = getComputedStyle(pill)
    await expect(look.backgroundColor).toBe(
      tokenColor("bg-state-active", "backgroundColor"),
    )
    await expect(look.borderTopColor).toBe(
      tokenColor("border border-input", "borderTopColor"),
    )
    await expect(pill).toHaveAttribute("tabindex", "-1")
  },
}

/* Com a pílula selecionada e focada, o Backspace tira a menção inteira e o foco volta ao editor. */
export const BackspaceRemoves: Story = {
  name: "No editor, o Backspace apaga a menção inteira",
  render: () => <MentionEditor />,
  play: async ({ canvas }) => {
    const pill = canvas.getByTitle("Campanha: Natal 2026 · ativa")
    pill.focus()
    await userEvent.keyboard("{ArrowLeft}")
    await expect(pill).toBeInTheDocument()
    await userEvent.keyboard("{Backspace}")
    await expect(canvas.queryByTitle("Campanha: Natal 2026 · ativa")).toBeNull()
    const editor = canvas.getByTestId("editor")
    await expect(editor).toHaveTextContent("Compare com a Black Friday")
    await expect(editor).toHaveFocus()
    editor.blur()
  },
}

/* Numa prévia (cabeçalho de rotina, cartão), a pílula só mostra: sem foco e sem hover. */
export const Static: Story = {
  name: "Não interativa",
  render: () => (
    <div className="w-[min(500px,calc(100vw-2rem))] p-4">
      <div className="flex h-7 items-center gap-1.5 px-2 text-sm">
        <IconBox icon={IconRepeat} />
        <span className="text-muted-foreground">
          Rotina semanal · seg, 09:00
        </span>
        <MentionPill kind="agent" label="Pesquisa de pauta" hue="saturno" />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const pill = canvas.getByTitle("Agente: Pesquisa de pauta")
    await expect(pill.tagName).toBe("SPAN")
    await expect(pill).not.toHaveAttribute("tabindex")
    await expect(canvas.queryByRole("link")).toBeNull()
  },
}

/* Item excluído: riscado, sem link, com o aviso no `title`. */
export const Removed: Story = {
  name: "Item removido",
  render: (args) => (
    <Reply>
      O post{" "}
      <MentionPill
        kind="post"
        platform="instagram"
        label="Story da Black Friday"
        href="#story-black-friday"
        onClick={stay(args.onClick)}
        removed
      />{" "}
      saiu do ar no dia 30.
    </Reply>
  ),
  play: async ({ canvas }) => {
    const pill = canvas.getByTitle("Não existe mais")
    await expect(pill).toHaveTextContent(
      "Story da Black Friday (não existe mais)",
    )
    await expect(getComputedStyle(pill).textDecorationLine).toBe("line-through")
    await expect(canvas.queryByRole("link")).toBeNull()
  },
}
