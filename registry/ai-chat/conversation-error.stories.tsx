import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconArrowUp,
  IconChevronDown,
  IconExternalLink,
  IconMessageCircle,
  IconMicrophone,
  IconPencil,
  IconPlugConnected,
  IconPlus,
  IconRefresh,
} from "@tabler/icons-react"
import * as React from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { expect, fn, spyOn, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import {
  ConversationError,
  ConversationErrorAction,
  ConversationErrorLink,
} from "./conversation-error"
import { TurnStoppedCard } from "./conversation-error.turn-stopped"
import { IconAction } from "./icon-action"

const retry = fn()
const retryDue = fn()

const meta = {
  title: "AI Chat/Estados/Erro na conversa",
  component: ConversationError,
  tags: ["autodocs"],
  args: {
    title: "O Meta Ads continua sem responder",
    onDetailsOpenChange: fn(),
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className="rounded-xl bg-background p-4 ring-1 ring-border"
        style={{ width: `min(${parameters.width ?? 792}px, 100vw - 2rem)` }}
      >
        <Story />
      </div>
    ),
  ],
  beforeEach: () => {
    retry.mockClear()
    retryDue.mockClear()
  },
} satisfies Meta<typeof ConversationError>

export default meta
type Story = StoryObj<typeof meta>

const line = (canvasElement: HTMLElement) =>
  canvasElement.querySelector<HTMLElement>("[data-slot=conversation-error]")

const glyphWidth = (control: HTMLElement) =>
  control.querySelector("svg")?.getBoundingClientRect().width

const tryNow = (label = "Tentar agora") => (
  <ConversationErrorAction icon={IconRefresh} onClick={retry}>
    {label}
  </ConversationErrorAction>
)

/* Começa com 3 s para a contagem chegar a zero no teste; depois volta aos 30 s. */
function AutoRetryDemo() {
  const [attempt, setAttempt] = React.useState(2)
  const [retryAt, setRetryAt] = React.useState(() => Date.now() + 3000)
  const [retrying, setRetrying] = React.useState(false)
  const timer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])
  const run = React.useCallback(() => {
    setRetrying(true)
    timer.current = window.setTimeout(() => {
      setAttempt((current) => (current >= 5 ? 2 : current + 1))
      setRetryAt(Date.now() + 30_000)
      setRetrying(false)
    }, 1200)
  }, [])
  const due = React.useCallback(() => {
    retryDue()
    run()
  }, [run])
  return (
    <ConversationError
      title="Reconectando ao Meta Ads…"
      attempt={{ current: attempt, total: 5 }}
      description="O Meta Ads não respondeu. Nada foi alterado nas campanhas."
      retryAt={retryAt}
      onRetryDue={due}
      retrying={retrying}
      action={
        <ConversationErrorAction
          icon={IconRefresh}
          disabled={retrying}
          focusableWhenDisabled
          onClick={run}
        >
          Tentar agora
        </ConversationErrorAction>
      }
      details="meta_api 503 · req 8f2c"
    />
  )
}

/* O título conta as tentativas; a frase da contagem anda a cada segundo sem ser lida de novo. */
export const AutoRetry: Story = {
  name: "Tentando de novo sozinho (com contagem)",
  render: () => <AutoRetryDemo />,
  play: async ({ canvas, canvasElement }) => {
    const row = canvas.getByRole("status")
    await expect(row).toHaveTextContent("Reconectando ao Meta Ads… 2 de 5")
    await expect(row).not.toContainElement(
      canvas.getByRole("button", { name: "Tentar agora" }),
    )
    const countdown = canvasElement.querySelector("[data-slot=retry-countdown]")
    await expect(countdown).toHaveAttribute("aria-live", "off")
    await expect(countdown).toHaveTextContent(/em [23]\ss\.$/)
    await waitFor(() => expect(row).toHaveTextContent("Tentando agora…"), {
      timeout: 4000,
    })
    await expect(retryDue).toHaveBeenCalledTimes(1)
    await expect(
      line(canvasElement)?.querySelector("[data-slot=spinner]"),
    ).not.toBeNull()
    await waitFor(() => expect(row).toHaveTextContent("3 de 5"), {
      timeout: 3000,
    })
    await expect(row).toHaveTextContent(/em 30\ss\./)
    await userEvent.click(canvas.getByRole("button", { name: "Tentar agora" }))
    await expect(row).toHaveTextContent("Tentando agora…")
    await expect(
      canvas.getByRole("button", { name: "Tentar agora" }),
    ).toHaveAttribute("aria-disabled", "true")
    await waitFor(() => expect(row).toHaveTextContent("4 de 5"), {
      timeout: 3000,
    })
    await waitFor(() => expect(row).toHaveTextContent(/em 29\ss\./), {
      timeout: 2500,
    })
    await expect(retryDue).toHaveBeenCalledTimes(1)
    canvas.getByRole("button", { name: "Tentar agora" }).blur()
  },
}

/* Bloqueante: o leitor interrompe (role=alert) e o ícone é o círculo vermelho. */
export const Exhausted: Story = {
  name: "Tentativas esgotadas",
  args: {
    severity: "blocking",
    title: "O Meta Ads continua sem responder",
    description: "Tentei 5 vezes em 4 min. Nada foi alterado nas campanhas.",
    action: tryNow("Tentar de novo"),
    details: "meta_api 503 · 5 tentativas · req 8f2c",
  },
  play: async ({ canvas, canvasElement }) => {
    const alert = canvas.getByRole("alert")
    await expect(alert).toHaveTextContent(
      "O Meta Ads continua sem responderTentei 5 vezes em 4 min. Nada foi alterado nas campanhas.",
    )
    await expect(
      line(canvasElement)?.querySelector(
        "[data-slot=icon-box][data-tone=danger]",
      ),
    ).not.toBeNull()
    await expect(canvas.queryByRole("status")).toBeNull()
    await userEvent.click(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    )
    await expect(retry).toHaveBeenCalledTimes(1)
    canvas.getByRole("button", { name: "Tentar de novo" }).blur()
  },
}

/* Recuperável: espera a vez (status) e o triângulo fica âmbar. Os detalhes abrem pelo teclado. */
export const RateLimit: Story = {
  name: "Limite da plataforma",
  args: {
    title: "O Instagram está limitando pedidos agora",
    description:
      "Nada foi alterado. Vou tentar de novo às 14:40, quando o limite reinicia.",
    action: tryNow(),
    details: "instagram_graph 429 · req 3a91",
  },
  play: async ({ args, canvas, canvasElement }) => {
    const status = canvas.getByRole("status")
    const said = status.textContent
    await expect(
      line(canvasElement)?.querySelector(
        "[data-slot=icon-box][data-tone=warning]",
      ),
    ).not.toBeNull()
    const toggle = canvas.getByRole("button", { name: "Detalhes" })
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await expect(
      canvas.queryByText("instagram_graph 429 · req 3a91"),
    ).toBeNull()
    toggle.focus()
    await userEvent.keyboard("{Enter}")
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    await expect(
      canvas.getByText("instagram_graph 429 · req 3a91"),
    ).toBeVisible()
    await expect(args.onDetailsOpenChange).toHaveBeenCalledWith(true)
    await expect(status.textContent).toBe(said)
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(canvas.queryByText("instagram_graph 429 · req 3a91")).toBeNull(),
    )
    toggle.blur()
  },
}

export const Outage: Story = {
  name: "Plataforma fora do ar",
  args: {
    title: "O Meta Ads está fora do ar desde 13:52",
    description:
      "Seus anúncios continuam rodando. Volto a consultar quando a Meta normalizar.",
    action: (
      <ConversationErrorLink
        icon={IconExternalLink}
        href="https://metastatus.com"
      >
        Ver o status da Meta
      </ConversationErrorLink>
    ),
    details: "meta_api 502 · req 77d0",
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", {
      name: "Ver o status da Meta (abre numa aba nova)",
    })
    await expect(link).toHaveAttribute("target", "_blank")
    await expect(link).toHaveAttribute("rel", "noopener noreferrer")
    await expect(glyphWidth(link)).toBe(14)
    await expect(canvas.getByRole("status")).toBeVisible()
  },
}

export const Revoked: Story = {
  name: "Acesso revogado",
  args: {
    severity: "blocking",
    title: "A Netuno perdeu o acesso ao Instagram @lumicosmeticos",
    description:
      "A permissão foi removida no Meta Business. Nada foi publicado. Reconecte para continuar.",
    action: (
      <ConversationErrorAction icon={IconPlugConnected} onClick={retry}>
        Reconectar conta
      </ConversationErrorAction>
    ),
    details: "oauth 190 · token revogado",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "A Netuno perdeu o acesso ao Instagram @lumicosmeticos",
    )
    const reconnect = canvas.getByRole("button", { name: "Reconectar conta" })
    await userEvent.click(reconnect)
    await expect(retry).toHaveBeenCalledTimes(1)
    reconnect.blur()
  },
}

export const Policy: Story = {
  name: "Bloqueado pela política",
  args: {
    severity: "blocking",
    title: "A Meta não aceita este anúncio como está",
    description:
      "A política de anúncios não permite promessa de resultado, como “acaba com a acne em 7 dias”. Nada foi enviado.",
    action: (
      <ConversationErrorAction icon={IconPencil} onClick={retry}>
        Reescrever o trecho
      </ConversationErrorAction>
    ),
    details: "ad_policy · personal_health · req c41a",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Reescrever o trecho" }),
    ).toBeVisible()
  },
}

/* Sem código técnico, sem "Detalhes": a saída é uma conversa nova com resumo. */
export const TooLong: Story = {
  name: "Conversa longa demais",
  args: {
    title: "Esta conversa ficou longa demais para eu continuar",
    description:
      "Nada se perdeu. Abro uma conversa nova com um resumo do que já combinamos.",
    action: (
      <ConversationErrorAction icon={IconMessageCircle} onClick={retry}>
        Continuar numa conversa nova com resumo
      </ConversationErrorAction>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: "Detalhes" })).toBeNull()
    const next = canvas.getByRole("button", {
      name: "Continuar numa conversa nova com resumo",
    })
    await expect(glyphWidth(next)).toBe(14)
    await userEvent.click(next)
    await expect(retry).toHaveBeenCalledTimes(1)
    next.blur()
  },
}

/* No lugar do composer de verdade, só a moldura. */
function ComposerFrame() {
  return (
    <div className="mt-2 grid min-h-[88px] gap-1 rounded-[14px] bg-background p-2 shadow-composer">
      <textarea
        rows={1}
        aria-label="Mensagem para a Mídia paga"
        placeholder="Peça algo à Mídia paga…"
        className="min-h-6.5 resize-none bg-transparent px-1.5 py-0.5 text-sm leading-[22px] outline-none placeholder:text-faint-foreground"
      />
      <div className="mt-auto flex items-center gap-0.5">
        <IconAction label="Anexar e mais" icon={IconPlus} />
        <Button
          variant="ghost"
          size="sm"
          className="h-7 gap-1 rounded-lg px-1.5 font-normal text-muted-foreground has-[>svg]:px-1.5"
        >
          <span className="sr-only">Modelo: </span>Opus 5.5 · Médio
          <IconChevronDown
            aria-hidden="true"
            stroke={1.75}
            className="size-3.5 text-faint-foreground"
          />
        </Button>
        <span className="flex-1" />
        <IconAction label="Ditar" icon={IconMicrophone} />
        <Button size="icon-sm" aria-label="Enviar" disabled className="ml-1">
          <IconArrowUp aria-hidden="true" stroke={2} />
        </Button>
      </div>
    </div>
  )
}

const STOP_REASON =
  "O Meta Ads não respondeu depois de 5 tentativas. Nada foi alterado."

export const TurnStopped: Story = {
  name: "Turno parou (cartão acima do composer)",
  decorators: [
    (Story) => (
      <div className="w-[min(728px,calc(100vw-4rem))]">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <>
      <TurnStoppedCard reason={STOP_REASON} onContinue={retry} />
      <ComposerFrame />
    </>
  ),
  play: async ({ canvas }) => {
    const message = canvas.getByRole("status")
    await expect(message).toHaveTextContent(`O trabalho parou${STOP_REASON}`)
    await expect(message).not.toContainElement(
      canvas.getByRole("button", { name: "Continuar" }),
    )
    const reason = canvas.getByTitle(STOP_REASON)
    await expect(getComputedStyle(reason).whiteSpace).toBe("nowrap")
    await expect(getComputedStyle(reason).textOverflow).toBe("ellipsis")
    await userEvent.click(canvas.getByRole("button", { name: "Continuar" }))
    await expect(retry).toHaveBeenCalledTimes(1)
    canvas.getByRole("button", { name: "Continuar" }).blur()
  },
}

/* Num cartão estreito o motivo desce para a própria linha e quebra, em vez de sumir no corte. */
export const TurnStoppedMobile: Story = {
  name: "Turno parou no celular",
  parameters: { width: 360 },
  render: () => (
    <>
      <TurnStoppedCard reason={STOP_REASON} onContinue={retry} />
      <ComposerFrame />
    </>
  ),
  play: async ({ canvas }) => {
    const reason = canvas.getByTitle(STOP_REASON)
    await expect(getComputedStyle(reason).whiteSpace).toBe("normal")
    await expect(reason.scrollHeight).toBeLessThanOrEqual(reason.clientHeight)
    const title = canvas.getByText("O trabalho parou").getBoundingClientRect()
    const below = reason.getBoundingClientRect()
    await expect(below.top).toBeGreaterThan(title.bottom - 1)
    await expect(below.left).toBe(title.left)
    const action = canvas.getByRole("button", { name: "Continuar" })
    await expect(action.getBoundingClientRect().bottom).toBeLessThan(below.top)
    await expect(below.right).toBeGreaterThan(
      action.getBoundingClientRect().left,
    )
    await expect(canvas.getByRole("status")).not.toContainElement(action)
  },
}

/* Ao reabrir a conversa, o que já foi lido volta sem região viva; só a região vazia da cópia do código aparece. */
export const Reopened: Story = {
  name: "Ao reabrir a conversa (sem região viva)",
  render: () => (
    <div className="grid gap-3">
      <ConversationError
        live={false}
        title="O Instagram está limitando pedidos agora"
        description="Nada foi alterado. Tentei de novo às 14:40 e deu certo."
      />
      <ConversationError
        live={false}
        severity="blocking"
        title="O Meta Ads continua sem responder"
        description="Tentei 5 vezes em 4 min. Nada foi alterado nas campanhas."
        action={tryNow("Tentar de novo")}
        details="meta_api 503 · 5 tentativas · req 8f2c"
      />
      <TurnStoppedCard live={false} reason={STOP_REASON} onContinue={retry} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvasElement.querySelectorAll("[data-slot=conversation-error]"),
    ).toHaveLength(2)
    await expect(canvas.getByText(STOP_REASON)).toBeVisible()
    const messages = canvasElement.querySelectorAll(
      "[data-slot=conversation-error-message], [data-slot=turn-stopped-message]",
    )
    await expect(messages).toHaveLength(3)
    for (const message of messages)
      await expect(message).not.toHaveAttribute("role")
    await expect(canvas.queryByRole("alert")).toBeNull()
    await expect(canvas.queryByRole("status")).toBeNull()
    await userEvent.click(canvas.getByRole("button", { name: "Detalhes" }))
    await expect(canvas.queryByRole("alert")).toBeNull()
    const copyRegions = canvas.queryAllByRole("status")
    await expect(
      copyRegions.every(
        (node) => node.dataset.slot === "copy-announcer" && !node.textContent,
      ),
    ).toBe(true)
    await userEvent.click(canvas.getByRole("button", { name: "Detalhes" }))
    canvas.getByRole("button", { name: "Detalhes" }).blur()
  },
}

const UNKNOWN_CODE = "internal_error · turno 4b1e · 14:32:08"

/* O código vai para o suporte com um clique; o leitor ouve "Detalhes copiados". */
export const Unknown: Story = {
  name: "Desconhecido com detalhes",
  args: {
    severity: "blocking",
    title: "Algo deu errado do nosso lado",
    description:
      "Não sei se a legenda foi salva. Confira o rascunho antes de tentar de novo.",
    action: tryNow("Tentar de novo"),
    details: UNKNOWN_CODE,
    defaultDetailsOpen: true,
  },
  play: async ({ canvas, canvasElement }) => {
    const alert = canvas.getByRole("alert")
    const said = alert.textContent
    await expect(canvas.getByText(UNKNOWN_CODE)).toBeVisible()
    await expect(alert).not.toContainElement(canvas.getByText(UNKNOWN_CODE))
    await expect(
      canvas.getByRole("button", { name: "Detalhes" }),
    ).toHaveAttribute("aria-expanded", "true")
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const copy = canvas.getByRole("button", { name: "Copiar para o suporte" })
    await userEvent.click(copy)
    await expect(write).toHaveBeenCalledWith(UNKNOWN_CODE)
    await waitFor(() => expect(copy).toHaveTextContent("Copiado"))
    await expect(
      canvasElement.querySelector("[data-slot=copy-announcer]"),
    ).toHaveTextContent("Detalhes copiados")
    await expect(alert.textContent).toBe(said)
    write.mockRestore()
    await waitFor(
      () => expect(copy).toHaveTextContent("Copiar para o suporte"),
      { timeout: 3000 },
    )
    copy.blur()
  },
}

/* O HTML do servidor hidrata 2 s depois: a contagem só entra no cliente, sem o React acusar divergência. */
export const Hydrated: Story = {
  name: "Hidratado depois do servidor",
  render: () => <div data-testid="ssr" />,
  play: async ({ canvas }) => {
    const realNow = Date.now
    const start = realNow()
    let shift = 0
    Date.now = () => realNow() + shift
    const tree = (
      <ConversationError
        title="O Meta Ads continua sem responder"
        retryAt={start + 30_000}
      />
    )
    const host = canvas.getByTestId("ssr")
    host.innerHTML = renderToString(tree)
    await expect(host).toHaveTextContent("O Meta Ads continua sem responder")
    await expect(host).not.toHaveTextContent("Vou tentar")
    shift = 2_000
    const errors: unknown[] = []
    const root = hydrateRoot(host, tree, {
      onRecoverableError: (error) => errors.push(error),
    })
    try {
      await waitFor(() => expect(host).toHaveTextContent(/em 2[78] s/))
      await expect(errors).toEqual([])
    } finally {
      Date.now = realNow
      root.unmount()
    }
  },
}
