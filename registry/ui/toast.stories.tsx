import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, waitFor, within } from "storybook/test"

import { Button } from "./button"
import { createToaster, Toaster, toast } from "./toast"

const meta = {
  title: "Componentes/Toast",
  component: Toaster,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <>
        <Story />
        <Toaster />
      </>
    ),
  ],
} satisfies Meta<typeof Toaster>

export default meta
type Story = StoryObj<typeof meta>

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const Types: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        onClick={() =>
          toast("Rascunho salvo", { description: "Sexta, 10h · Instagram" })
        }
      >
        Padrão
      </Button>
      <Button variant="outline" onClick={() => toast.success("Post publicado")}>
        Sucesso
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.warning("Orçamento quase no fim", {
            description: "Restam R$ 12 do orçamento diário.",
          })
        }
      >
        Aviso
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.error("Não foi possível publicar", {
            description: "O Instagram recusou a imagem (proporção 3:1).",
          })
        }
      >
        Erro
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.info("A Meta revisa anúncios em até 24h")}
      >
        Info
      </Button>
    </div>
  ),
}

/* Ação (Desfazer) e cancelamento, com o motivo do fechamento. */
export const WithAction: Story = {
  render: () => (
    <Button
      variant="outline"
      onClick={() =>
        toast("Post arquivado", {
          description: "“Coleção de verão”",
          action: {
            label: "Desfazer",
            onAction: () => toast.success("Post restaurado"),
          },
          cancel: { label: "Manter", onCancel: () => undefined },
        })
      }
    >
      Arquivar post
    </Button>
  ),
}

/* Um toast de carregamento que vira sucesso ou erro (alterna a cada clique). */
export const PromiseToast: Story = {
  render: function Render() {
    let tentativas = 0
    function publicar() {
      tentativas += 1
      const ok = tentativas % 2 === 1
      toast.promise(
        wait(1500).then(() => {
          if (!ok) throw new Error("Falha de rede")
        }),
        {
          loading: "Publicando post…",
          success: "Post publicado",
          error: {
            title: "Não foi possível publicar",
            description: "Verifique a conexão e tente de novo.",
            action: { label: "Tentar de novo", onAction: publicar },
          },
        },
      )
    }
    return <Button onClick={publicar}>Publicar post</Button>
  },
}

/* Vários de uma vez: a pilha recolhe e expande ao passar o mouse ou focar. */
export const Stack: Story = {
  render: () => (
    <Button
      variant="outline"
      onClick={() => {
        toast.success("Post 1 publicado")
        toast.success("Post 2 publicado")
        toast.success("Post 3 publicado", {
          description: "Os três posts da campanha estão no ar.",
        })
      }}
    >
      Publicar 3 posts
    </Button>
  ),
}

const drafts = createToaster({ duration: Number.POSITIVE_INFINITY })
const posts = createToaster({ duration: Number.POSITIVE_INFINITY })

/* Duas pilhas: o F6 fica com a que tem o foco, mesmo entre os botões dela, e volta à mais nova quando o foco sai. */
export const SharedShortcut: Story = {
  name: "F6 entre duas pilhas",
  render: () => (
    <>
      <Toaster
        toaster={drafts}
        align="start"
        aria-label="Notificações dos rascunhos"
      />
      <Toaster
        toaster={posts}
        align="end"
        aria-label="Notificações dos posts"
      />
    </>
  ),
  play: async () => {
    const page = within(document.body)
    drafts.dismiss()
    posts.dismiss()
    try {
      drafts("Post arquivado", {
        action: { label: "Desfazer", onAction: () => undefined },
      })
      await page.findByRole("button", { name: "Desfazer" })
      posts.success("Post publicado")
      await page.findByText("Post publicado")
      const older = page.getByRole("region", {
        name: "Notificações dos rascunhos",
      })
      const newer = page.getByRole("region", { name: "Notificações dos posts" })
      await waitFor(() => expect(newer).toHaveAttribute("aria-keyshortcuts"))
      await expect(older).not.toHaveAttribute("aria-keyshortcuts")

      within(older).getByRole("button", { name: "Desfazer" }).focus()
      await waitFor(() => expect(older).toHaveAttribute("aria-keyshortcuts"))
      await expect(newer).not.toHaveAttribute("aria-keyshortcuts")
      within(older).getByRole("button", { name: "Fechar" }).focus()
      await expect(older).toHaveAttribute("aria-keyshortcuts")

      ;(document.activeElement as HTMLElement | null)?.blur()
      await waitFor(() => expect(newer).toHaveAttribute("aria-keyshortcuts"))
      await expect(older).not.toHaveAttribute("aria-keyshortcuts")
    } finally {
      drafts.dismiss()
      posts.dismiss()
    }
  },
}
