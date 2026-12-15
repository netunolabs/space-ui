import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconArrowUp,
  IconBrandInstagram,
  IconBrandMeta,
  IconChevronDown,
  IconExternalLink,
  IconKey,
  IconMicrophone,
  IconPlus,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import {
  ConnectAccount,
  ConnectAccountBanner,
  ConnectAccountPermissions,
  ConnectAccountPicker,
  type ConnectAccountProps,
  type ConnectAccountStatus,
  ConnectAccountToken,
  type ConnectPlatform,
} from "./connect-account"
import {
  WorkRowHeader,
  WorkRowIcon,
  WorkRowRoot,
  WorkRowTitle,
} from "./work-row"

const META_ADS: ConnectPlatform = {
  name: "Meta Ads",
  icon: IconBrandMeta,
  brand: "meta",
}
const INSTAGRAM: ConnectPlatform = {
  name: "Instagram",
  icon: IconBrandInstagram,
  brand: "instagram",
}

const access = [
  { label: "Ler métricas e campanhas" },
  { label: "Alterar orçamento, só com sua aprovação" },
]

const meta = {
  title: "AI Chat/Pedidos/Conectar conta",
  component: ConnectAccount,
  tags: ["autodocs"],
  args: {
    platform: META_ADS,
    title: "Preciso acessar o Meta Ads para ver suas campanhas",
    description: "Com acesso, a Mídia paga vai poder:",
    actionLabel: "Conectar Meta Ads",
    waitingLabel: "Aguardando o Facebook…",
    account: "Lumi Cosméticos",
    announcement: "Meta Ads conectado. A Mídia paga voltou ao trabalho.",
    dismissedLabel:
      "Seguindo sem o Meta Ads: a Mídia paga vai avisar o que ficou de fora",
    onAction: fn(),
    onDismiss: fn(),
    children: <ConnectAccountPermissions items={access} />,
  },
  decorators: [
    (Story) => (
      <div className="w-[min(448px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ConnectAccount>

export default meta
type Story = StoryObj<typeof meta>

const announcer = (root: HTMLElement) =>
  root.querySelector("[data-slot=request-announcer]") as HTMLElement

const onScreen = { ignore: "script, style, [aria-live], [aria-live] *" }

type FlowProps = ConnectAccountProps & {
  /** Como a janela da plataforma termina: conectada ou fechada sem conectar. */
  result?: ConnectAccountStatus
}

/* O app troca o estado: conectar espera a janela da plataforma; "Agora não" segue sem ela. */
function Flow({ result = "connected", ...props }: FlowProps) {
  const [status, setStatus] = React.useState<ConnectAccountStatus>("idle")
  return (
    <div className="grid gap-0.5">
      <ConnectAccount
        {...props}
        status={status}
        onAction={() => {
          props.onAction?.()
          setStatus("connecting")
          window.setTimeout(() => setStatus(result), 600)
        }}
        onDismiss={() => {
          props.onDismiss?.()
          setStatus("dismissed")
        }}
      />
      {status === "connected" && (
        <WorkRowRoot status="running">
          <WorkRowHeader>
            <WorkRowIcon icon={IconBrandMeta} />
            <WorkRowTitle title="Lendo as campanhas do Meta Ads" shine>
              Lendo as campanhas do Meta Ads
            </WorkRowTitle>
          </WorkRowHeader>
        </WorkRowRoot>
      )}
    </div>
  )
}

export const NotConnected: Story = {
  name: "Não conectada",
  play: async ({ args, canvas }) => {
    await expect(
      canvas.getByText("Preciso acessar o Meta Ads para ver suas campanhas"),
    ).toBeVisible()
    const items = canvas.getAllByRole("listitem")
    await expect(items.map((item) => item.textContent)).toEqual([
      "Ler métricas e campanhas",
      "Alterar orçamento, só com sua aprovação",
    ])
    const connect = canvas.getByRole("button", { name: "Conectar Meta Ads" })
    await expect(connect.getBoundingClientRect().height).toBe(32)
    await userEvent.click(connect)
    await expect(args.onAction).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole("button", { name: "Agora não" }))
    await expect(args.onDismiss).toHaveBeenCalledOnce()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Os dois botões param enquanto a janela do Facebook está aberta. */
export const Connecting: Story = {
  name: "Conectando (esperando a plataforma)",
  args: { status: "connecting" },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("button", { name: "Conectar Meta Ads" }),
    ).toHaveAttribute("aria-disabled", "true")
    await expect(
      canvas.getByRole("button", { name: "Agora não" }),
    ).toHaveAttribute("aria-disabled", "true")
    await expect(canvas.getByText("Aguardando o Facebook…")).toBeVisible()
    await expect(canvasElement.querySelector("[aria-busy=true]")).not.toBeNull()
  },
}

/* Conectou: o cartão vira uma linha com o foco e o trabalho segue sozinho logo abaixo. */
export const Connected: Story = {
  name: "Conectada (vira uma linha)",
  render: (args) => <Flow {...args} />,
  play: async ({ args, canvas, canvasElement }) => {
    const connect = canvas.getByRole("button", { name: "Conectar Meta Ads" })
    await userEvent.click(connect)
    await expect(args.onAction).toHaveBeenCalledOnce()
    await expect(
      canvas.getByText("Aguardando o Facebook…", onScreen),
    ).toBeVisible()
    await expect(connect).toHaveAttribute("aria-disabled", "true")
    await expect(connect).toHaveFocus()
    await waitFor(() =>
      expect(announcer(canvasElement)).toHaveTextContent(
        "Aguardando o Facebook…",
      ),
    )
    const row = await canvas.findByTitle("Meta Ads conectado · Lumi Cosméticos")
    await waitFor(() => expect(row.closest("[tabindex='-1']")).toHaveFocus())
    await expect(announcer(canvasElement)).toHaveTextContent(
      "Meta Ads conectado. A Mídia paga voltou ao trabalho.",
    )
    await expect(
      canvas.getByTitle("Lendo as campanhas do Meta Ads"),
    ).toBeVisible()
    await expect(canvas.queryByRole("button")).toBeNull()
  },
}

/* A janela fechou sem conectar: o cartão volta a valer e o foco fica nele. */
export const Cancelled: Story = {
  name: "Janela fechada (volta ao cartão)",
  render: (args) => <Flow {...args} result="idle" />,
  play: async ({ args, canvas, canvasElement }) => {
    const connect = canvas.getByRole("button", { name: "Conectar Meta Ads" })
    await userEvent.click(connect)
    await expect(args.onAction).toHaveBeenCalledOnce()
    await waitFor(() => expect(connect).not.toHaveAttribute("aria-disabled"))
    const card = canvasElement.querySelector("[data-slot=chat-card]")
    await waitFor(() => expect(card).toHaveFocus())
    await expect(
      canvas.queryByText("Aguardando o Facebook…", onScreen),
    ).toBeNull()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* "Agora não": o agente segue sem os dados e diz isso numa linha. */
export const Dismissed: Story = {
  name: "Agora não (segue sem a conta)",
  render: (args) => <Flow {...args} />,
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Agora não" }))
    await expect(args.onDismiss).toHaveBeenCalledOnce()
    const row = await canvas.findByTitle(
      "Seguindo sem o Meta Ads: a Mídia paga vai avisar o que ficou de fora",
    )
    await waitFor(() => expect(row.closest("[tabindex='-1']")).toHaveFocus())
    await expect(announcer(canvasElement)).toHaveTextContent(
      "Seguindo sem o Meta Ads.",
    )
  },
}

export const Expired: Story = {
  name: "Acesso expirado",
  args: {
    platform: INSTAGRAM,
    title: "O acesso ao Instagram expirou",
    description:
      "Desde 8 dez, o Community manager não lê os comentários de @lumicosmeticos.",
    actionLabel: "Reconectar",
    children: undefined,
  },
  play: async ({ args, canvas, canvasElement }) => {
    await expect(canvas.queryByRole("list")).toBeNull()
    await expect(
      canvasElement.querySelector(".tabler-icon-brand-instagram"),
    ).toHaveClass("text-brand-instagram")
    await userEvent.click(canvas.getByRole("button", { name: "Reconectar" }))
    await expect(args.onAction).toHaveBeenCalledOnce()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* O que já tem fica com o check; o que falta, em âmbar com o X. */
export const MissingPermission: Story = {
  name: "Falta permissão",
  args: {
    title: "Falta uma permissão no Meta Ads",
    description: "Para mudar orçamentos, a Mídia paga precisa de:",
    actionLabel: "Dar permissão",
    children: (
      <ConnectAccountPermissions
        items={[
          {
            label: "Ler métricas e campanhas",
            state: "granted",
            note: "já tem",
          },
          { label: "Gerenciar anúncios", state: "missing", note: "falta" },
        ]}
      />
    ),
  },
  play: async ({ canvas }) => {
    const [granted, missing] = canvas.getAllByRole("listitem")
    await expect(granted).toHaveTextContent("Ler métricas e campanhas · já tem")
    await expect(missing).toHaveTextContent("Gerenciar anúncios · falta")
    await expect(missing).toHaveClass("text-status-warning-text")
    await expect(missing.querySelector("svg")).toHaveClass("tabler-icon-x")
    await expect(
      canvas.getByRole("button", { name: "Dar permissão" }),
    ).toBeEnabled()
  },
}

const accounts = [
  { value: "lumi", label: "Lumi Cosméticos", detail: "3 campanhas ativas" },
  { value: "outlet", label: "Lumi Outlet", detail: "1 campanha ativa" },
  { value: "old", label: "Lumi Cosméticos (antiga)", detail: "sem campanhas" },
]

/* Rádios do kit (`RadioOption` neutral) na linha compacta de 28px: as setas trocam a conta e o Tab sai do grupo numa parada só. */
export const ChooseAccount: Story = {
  name: "Várias contas para escolher",
  args: {
    title: "Qual conta de anúncios a Mídia paga deve usar?",
    description: "Seu login tem 3 contas no Meta Ads.",
    actionLabel: "Usar esta conta",
    dismissLabel: null,
    children: (
      <ConnectAccountPicker
        label="Contas de anúncios"
        options={accounts}
        defaultValue="outlet"
      />
    ),
  },
  play: async ({ canvas }) => {
    const group = canvas.getByRole("radiogroup", { name: "Contas de anúncios" })
    await expect(group).toBeVisible()
    const outlet = canvas.getByRole("radio", { name: /Lumi Outlet/ })
    await expect(outlet).toHaveAttribute("aria-checked", "true")
    await expect(outlet).toHaveAttribute("data-variant", "neutral")
    await expect(
      outlet.querySelector("[data-slot=radio-option-mark]"),
    ).toBeInTheDocument()
    await expect(outlet.getBoundingClientRect().height).toBe(28)
    await expect(getComputedStyle(outlet).fontSize).toBe("13px")
    await userEvent.click(outlet)
    await userEvent.keyboard("{ArrowUp}")
    const lumi = canvas.getByRole("radio", { name: /^Lumi Cosméticos 3/ })
    await expect(lumi).toHaveAttribute("aria-checked", "true")
    await expect(lumi).toHaveFocus()
    await expect(outlet).toHaveAttribute("aria-checked", "false")
    await expect(canvas.queryByRole("button", { name: "Agora não" })).toBeNull()
    lumi.blur()
  },
}

/* O navegador barrou a janela: a ação vira um link para uma aba nova. */
export const PopupBlocked: Story = {
  name: "Pop-up bloqueado",
  args: {
    title: "O navegador bloqueou a janela do Facebook",
    description:
      "Abra numa aba nova para conectar. A conversa espera você voltar.",
    actionLabel: "Abrir em outra aba",
    actionIcon: IconExternalLink,
    actionHref: "#conectar-meta-ads",
    dismissLabel: "Tentar de novo",
    children: undefined,
  },
  play: async ({ args, canvas }) => {
    const link = canvas.getByRole("link", {
      name: "Abrir em outra aba (abre numa aba nova)",
    })
    await expect(link).toHaveAttribute("target", "_blank")
    await expect(link).toHaveAttribute("href", "#conectar-meta-ads")
    await userEvent.click(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    )
    await expect(args.onDismiss).toHaveBeenCalledOnce()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Esperando a aba nova, o link fica no Tab mas não navega: nem o clique, nem o Enter, nem o botão do meio abrem outra aba. */
export const PopupBlockedWaiting: Story = {
  ...PopupBlocked,
  name: "Pop-up bloqueado, esperando a aba",
  args: { ...PopupBlocked.args, status: "connecting" },
  play: async ({ args, canvas }) => {
    const link = canvas.getByRole("link", {
      name: "Abrir em outra aba (abre numa aba nova)",
    })
    await expect(link).toHaveAttribute("aria-disabled", "true")
    await expect(link).toHaveAttribute("href", "#conectar-meta-ads")
    await expect(getComputedStyle(link).pointerEvents).toBe("none")
    const navigated: boolean[] = []
    const record = (event: MouseEvent) => {
      navigated.push(!event.defaultPrevented)
      event.preventDefault()
    }
    window.addEventListener("click", record)
    try {
      link.click()
      link.focus()
      await userEvent.keyboard("{Enter}")
    } finally {
      window.removeEventListener("click", record)
    }
    await expect(navigated).toEqual([false, false])
    await expect(args.onAction).not.toHaveBeenCalled()
    link.blur()
  },
}

/* O token fica escondido; o botão de mostrar mantém o nome e troca o `aria-pressed`. */
export const WithToken: Story = {
  name: "Com chave de acesso",
  args: {
    platform: { name: "RD Station", icon: IconKey },
    title: "Cole o token da API do RD Station",
    description:
      "Para a Exportação de dados enviar os leads da campanha. A Netuno guarda o token cifrado.",
    actionLabel: "Salvar token",
    children: (
      <ConnectAccountToken
        label="Token da API"
        defaultValue="rd_live_8f2c9a71e4b3d6a0"
      />
    ),
  },
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText("Token da API")
    await expect(field).toHaveAttribute("type", "password")
    const reveal = canvas.getByRole("button", { name: "Mostrar token" })
    await expect(reveal).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(reveal)
    await expect(field).toHaveAttribute("type", "text")
    await expect(reveal).toHaveAttribute("aria-pressed", "true")
    await expect(field).toHaveValue("rd_live_8f2c9a71e4b3d6a0")
    await userEvent.click(reveal)
    await expect(field).toHaveAttribute("type", "password")
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

function TokenFlow(props: ConnectAccountProps) {
  const [token, setToken] = React.useState("")
  const empty = token.trim() === ""
  return (
    <ConnectAccount
      {...props}
      description={empty ? "Cole o token para salvar." : props.description}
      actionDisabled={empty}
    >
      <ConnectAccountToken
        label="Token da API"
        value={token}
        onValueChange={setToken}
      />
    </ConnectAccount>
  )
}

/* Com o campo vazio a ação fica desligada, mas no Tab, e a descrição diz o que falta. */
export const ActionDisabled: Story = {
  name: "Ação desligada até colar o token",
  args: {
    ...WithToken.args,
    description: "A Netuno guarda o token cifrado.",
  },
  render: (args) => <TokenFlow {...args} />,
  play: async ({ args, canvas }) => {
    const save = canvas.getByRole("button", { name: "Salvar token" })
    await expect(save).toHaveAttribute("aria-disabled", "true")
    await expect(canvas.getByText("Cole o token para salvar.")).toBeVisible()
    await expect(getComputedStyle(save).pointerEvents).toBe("none")
    save.click()
    await expect(args.onAction).not.toHaveBeenCalled()
    await userEvent.click(canvas.getByLabelText("Token da API"))
    await userEvent.tab()
    await userEvent.tab()
    await expect(save).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onAction).not.toHaveBeenCalled()
    await userEvent.type(
      canvas.getByLabelText("Token da API"),
      "rd_live_8f2c9a71e4b3d6a0",
    )
    await expect(save).not.toHaveAttribute("aria-disabled")
    await userEvent.click(save)
    await expect(args.onAction).toHaveBeenCalledOnce()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Desligada com `actionHref`, a ação continua link no Tab, mas não navega. */
export const ActionDisabledLink: Story = {
  ...PopupBlocked,
  name: "Ação desligada, como link",
  args: { ...PopupBlocked.args, actionDisabled: true },
  play: async ({ args, canvas }) => {
    const link = canvas.getByRole("link", {
      name: "Abrir em outra aba (abre numa aba nova)",
    })
    await expect(link).toHaveAttribute("aria-disabled", "true")
    await expect(canvas.queryByText("Aguardando o Facebook…")).toBeNull()
    const navigated: boolean[] = []
    const record = (event: MouseEvent) => {
      navigated.push(!event.defaultPrevented)
      event.preventDefault()
    }
    window.addEventListener("click", record)
    try {
      link.click()
      link.focus()
      await expect(link).toHaveFocus()
      await userEvent.keyboard("{Enter}")
    } finally {
      window.removeEventListener("click", record)
    }
    await expect(navigated).toEqual([false, false])
    await expect(args.onAction).not.toHaveBeenCalled()
    await expect(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    ).not.toHaveAttribute("aria-disabled")
    link.blur()
  },
}

/* Sem a conta o agente não trabalha: a faixa fica acima do composer, que é de outro lote. */
export const BlockingBanner: Story = {
  name: "Faixa que bloqueia o agente",
  decorators: [
    (Story) => (
      <div className="w-[min(728px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <div className="grid gap-2">
      <ConnectAccountBanner onAction={args.onAction}>
        Conecte o Instagram para usar o Community manager
      </ConnectAccountBanner>
      <div
        aria-hidden="true"
        className="rounded-xl bg-background pt-3 pr-2.5 pb-2 pl-3.5 shadow-composer"
      >
        <p className="min-h-10 text-sm text-faint-foreground">
          Peça algo ao Community manager…
        </p>
        <div className="mt-1 flex items-center gap-0.5 text-[13px] text-muted-foreground">
          <IconPlus className="m-1.5 size-4.5" stroke={1.75} />
          <span className="flex items-center gap-1 px-1.5">
            Opus 5.5 · Médio <IconChevronDown className="size-3" />
          </span>
          <IconMicrophone className="m-1.5 ml-auto size-4.5" stroke={1.75} />
          <span className="ml-1 grid size-7 place-items-center rounded-lg bg-primary text-primary-foreground">
            <IconArrowUp className="size-3.5" stroke={2} />
          </span>
        </div>
      </div>
    </div>
  ),
  play: async ({ args, canvas }) => {
    const banner = canvas.getByRole("region", { name: "Conta necessária" })
    await expect(banner).toHaveTextContent(
      "Conecte o Instagram para usar o Community manager",
    )
    await expect(banner.getBoundingClientRect().height).toBe(44)
    await userEvent.click(canvas.getByRole("button", { name: "Conectar" }))
    await expect(args.onAction).toHaveBeenCalledOnce()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}
