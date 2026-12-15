import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import {
  scrollParent,
  useChange,
  useControllableState,
  useHydrated,
  useOverflow,
  useRetryFocus,
  useSyncedState,
} from "./chat-hooks"

const meta = {
  title: "AI Chat/Base/Hooks",
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const surface =
  "grid w-[min(420px,calc(100vw-2rem))] gap-3 rounded-xl p-3 text-sm ring-1 ring-border"

const SHORT = "Kit Natal: 48,2 mil de alcance"
const LONG =
  "Kit Natal: 48,2 mil de alcance, CPA de R$ 12,40 e R$ 1.234,56 gastos em 3 campanhas do Meta Ads"

/* O texto troca no mesmo nó: nem a caixa nem um filho mudam de tamanho, e só o MutationObserver percebe. */
export const OverflowTextSwap: Story = {
  name: "useOverflow com texto trocado no lugar",
  render: function Render() {
    const [long, setLong] = React.useState(false)
    const [box, setBox] = React.useState<HTMLParagraphElement | null>(null)
    const overflows = useOverflow(box)
    return (
      <div className={surface}>
        <p
          ref={setBox}
          data-testid="line"
          data-overflow={overflows || undefined}
          className="w-56 truncate text-foreground"
        >
          {long ? LONG : SHORT}
        </p>
        <output aria-label="Medição" className="text-muted-foreground">
          {overflows ? "Cortado" : "Cabe"}
        </output>
        <Button
          variant="raised"
          size="compact"
          className="justify-self-start"
          onClick={() => setLong((value) => !value)}
        >
          Trocar o texto
        </Button>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const line = canvas.getByTestId("line")
    const status = canvas.getByRole("status", { name: "Medição" })
    const swap = canvas.getByRole("button", { name: "Trocar o texto" })
    const node = line.firstChild
    await expect(status).toHaveTextContent("Cabe")
    await userEvent.click(swap)
    await expect(line.firstChild).toBe(node)
    await waitFor(() => expect(status).toHaveTextContent("Cortado"))
    await expect(line).toHaveAttribute("data-overflow")
    await userEvent.click(swap)
    await waitFor(() => expect(status).toHaveTextContent("Cabe"))
    swap.blur()
  },
}

const STEPS = ["rascunho", "agendado", "publicado"] as const

/* Roda depois do render em que o valor mudou, com o valor de antes; a montagem e um render sem troca ficam calados. */
export const Change: Story = {
  name: "useChange",
  render: function Render() {
    const [step, setStep] = React.useState(0)
    const [, setRenders] = React.useState(0)
    const [log, setLog] = React.useState<string[]>([])
    useChange(STEPS[step], (next, previous) =>
      setLog((lines) => [...lines, `${previous} → ${next}`]),
    )
    return (
      <div className={surface}>
        <p className="text-foreground">Post do Kit Natal: {STEPS[step]}</p>
        <div className="flex gap-2">
          <Button
            variant="raised"
            size="compact"
            onClick={() => setStep((value) => Math.min(value + 1, 2))}
          >
            Avançar
          </Button>
          <Button
            variant="quiet"
            size="compact"
            onClick={() => setRenders((count) => count + 1)}
          >
            Renderizar de novo
          </Button>
        </div>
        <ul aria-label="Trocas" className="grid gap-1 text-muted-foreground">
          {log.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list", { name: "Trocas" })
    await expect(list.children).toHaveLength(0)
    await userEvent.click(canvas.getByRole("button", { name: "Avançar" }))
    await expect(list).toHaveTextContent("rascunho → agendado")
    await userEvent.click(
      canvas.getByRole("button", { name: "Renderizar de novo" }),
    )
    await expect(list.children).toHaveLength(1)
    await userEvent.click(canvas.getByRole("button", { name: "Avançar" }))
    await expect(list.children).toHaveLength(2)
    await expect(list.children[1]).toHaveTextContent("agendado → publicado")
  },
}

type Attempt = "failed" | "loading" | "ready"

/* O botão some no clique e o foco cairia no body: ele vai à prévia enquanto carrega e volta ao botão se falhar de novo. */
export const RetryFocus: Story = {
  name: "useRetryFocus",
  render: function Render() {
    const [state, setState] = React.useState<Attempt>("failed")
    const attempts = React.useRef(0)
    const section = React.useRef<HTMLElement>(null)
    const retry = React.useRef<HTMLButtonElement>(null)
    const arm = useRetryFocus(state, {
      container: section,
      target: (next) => (next === "failed" ? retry.current : section.current),
      settled: (next) => next !== "loading",
    })
    const tryAgain = () => {
      arm()
      attempts.current += 1
      setState("loading")
      const result = attempts.current === 1 ? "failed" : "ready"
      window.setTimeout(() => setState(result), 300)
    }
    return (
      <section
        ref={section}
        tabIndex={-1}
        aria-label="Prévia de relatorio-dezembro.pdf"
        data-state={state}
        className={`${surface} outline-none focus-visible:ring-2 focus-visible:ring-ring`}
      >
        {state === "failed" && (
          <>
            <p className="text-status-danger-text">Não deu para abrir.</p>
            <Button
              ref={retry}
              variant="raised"
              size="compact"
              className="justify-self-start"
              onClick={tryAgain}
            >
              Tentar de novo
            </Button>
          </>
        )}
        {state === "loading" && (
          <p className="text-muted-foreground">Abrindo o arquivo</p>
        )}
        {state === "ready" && (
          <p className="text-foreground">Relatório de dezembro, 12 páginas.</p>
        )}
      </section>
    )
  },
  play: async ({ canvas }) => {
    const section = canvas.getByRole("region", {
      name: "Prévia de relatorio-dezembro.pdf",
    })
    await userEvent.click(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    )
    await waitFor(() => expect(section).toHaveFocus())
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Tentar de novo" }),
      ).toHaveFocus(),
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    )
    await waitFor(() => expect(section).toHaveAttribute("data-state", "ready"))
    await expect(section).toHaveFocus()
    section.blur()
  },
}

/* O ancestral que rola na vertical, pulando quem só corta (overflow-hidden); fora de uma caixa que rola, é a página. */
export const ScrollParent: Story = {
  name: "scrollParent",
  render: function Render() {
    const inner = React.useRef<HTMLSpanElement>(null)
    const loose = React.useRef<HTMLSpanElement>(null)
    const [found, setFound] = React.useState({ inner: "", loose: "" })
    React.useLayoutEffect(() => {
      const name = (node: Element | null) =>
        scrollParent(node)?.dataset.name ?? "a página"
      setFound({ inner: name(inner.current), loose: name(loose.current) })
    }, [])
    return (
      <div className={surface}>
        <section
          // biome-ignore lint/a11y/noNoninteractiveTabindex: a caixa que rola precisa do foco para rolar pelo teclado.
          tabIndex={0}
          aria-label="Conversa com rolagem"
          data-name="a conversa"
          className="h-24 overflow-y-auto rounded-lg p-2 ring-1 ring-border ring-inset"
        >
          <div className="overflow-hidden">
            <p className="h-40 text-muted-foreground">
              <span ref={inner}>Divisor de novas mensagens</span>
            </p>
          </div>
        </section>
        <span ref={loose} className="text-muted-foreground">
          Rodapé fora da conversa
        </span>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 text-muted-foreground">
          <dt>Divisor</dt>
          <dd data-testid="inner">{found.inner}</dd>
          <dt>Rodapé</dt>
          <dd data-testid="loose">{found.loose}</dd>
        </dl>
      </div>
    )
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("inner")).toHaveTextContent("a conversa")
    await expect(canvas.getByTestId("loose")).toHaveTextContent("a página")
    await expect(scrollParent(null)).toBeNull()
  },
}

type Post = { id: string; caption: string; date: string }

const START: Post[] = [
  { id: "kit", caption: "Kit Natal", date: "qui, 10 dez" },
  { id: "serum", caption: "Sérum C", date: "sex, 11 dez" },
]

const NO_REMOVALS: string[] = []

/* Com `key`, a cópia local só volta à prop quando a chave muda: trocar a legenda mantém o que se tirou, mudar o dia desfaz. */
function PlannedPosts({ posts }: { posts: Post[] }) {
  const signature = posts.map((post) => `${post.id} ${post.date}`).join("|")
  const [removed, setRemoved] = useSyncedState(NO_REMOVALS, {
    key: signature,
  })
  const shown = posts.filter((post) => !removed.includes(post.id))
  return (
    <ul aria-label="Posts planejados" className="grid gap-1">
      {shown.map((post) => (
        <li key={post.id} className="flex items-center gap-2 text-foreground">
          {post.caption} · {post.date}
          <Button
            variant="quiet"
            size="compact"
            className="ml-auto"
            onClick={() => setRemoved((ids) => [...ids, post.id])}
          >
            Tirar {post.caption}
          </Button>
        </li>
      ))}
    </ul>
  )
}

export const SyncedStateKey: Story = {
  name: "useSyncedState com key",
  render: function Render() {
    const [posts, setPosts] = React.useState(START)
    return (
      <div className={surface}>
        <PlannedPosts posts={posts} />
        <div className="flex flex-wrap gap-2">
          <Button
            variant="raised"
            size="compact"
            onClick={() =>
              setPosts((list) =>
                list.map((post) => ({ ...post, caption: `${post.caption}!` })),
              )
            }
          >
            Trocar as legendas
          </Button>
          <Button
            variant="raised"
            size="compact"
            onClick={() =>
              setPosts((list) =>
                list.map((post) =>
                  post.id === "serum" ? { ...post, date: "sáb, 12 dez" } : post,
                ),
              )
            }
          >
            Mudar o dia do Sérum
          </Button>
        </div>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list", { name: "Posts planejados" })
    await userEvent.click(
      canvas.getByRole("button", { name: "Tirar Kit Natal" }),
    )
    await expect(list.children).toHaveLength(1)
    await userEvent.click(
      canvas.getByRole("button", { name: "Trocar as legendas" }),
    )
    await expect(list.children).toHaveLength(1)
    await expect(list).toHaveTextContent("Sérum C!")
    await userEvent.click(
      canvas.getByRole("button", { name: "Mudar o dia do Sérum" }),
    )
    await expect(list.children).toHaveLength(2)
    await expect(list).toHaveTextContent("Kit Natal!")
    await expect(list).toHaveTextContent("sáb, 12 dez")
  },
}

type CreativesProps = { value?: number; onChange?: (next: number) => void }

/* O "+2" são duas atualizações em função no mesmo clique, como dois toques que chegam juntos. */
function Creatives({ value, onChange }: CreativesProps) {
  const [count, setCount] = useControllableState({
    value,
    defaultValue: 1,
    onChange,
  })
  const addTwo = () => {
    setCount((was) => was + 1)
    setCount((was) => was + 1)
  }
  return (
    <div className={surface}>
      <p className="text-foreground">
        Criativos por conjunto:{" "}
        <output aria-label="Criativos" className="tabular-nums">
          {count}
        </output>
      </p>
      <Button
        variant="raised"
        size="compact"
        className="justify-self-start"
        onClick={addTwo}
      >
        Somar 2 criativos
      </Button>
    </div>
  )
}

/* Controlado, a segunda atualização do mesmo tique lê o valor que a primeira pediu, e o app recebe 2 e depois 3. */
export const ControllableSameTick: Story = {
  name: "useControllableState controlado, duas mudanças no mesmo tique",
  render: function Render() {
    const [count, setCount] = React.useState(1)
    return <Creatives value={count} onChange={setCount} />
  },
  play: async ({ canvas }) => {
    const output = canvas.getByRole("status", { name: "Criativos" })
    await userEvent.click(
      canvas.getByRole("button", { name: "Somar 2 criativos" }),
    )
    await expect(output).toHaveTextContent("3")
    await userEvent.click(
      canvas.getByRole("button", { name: "Somar 2 criativos" }),
    )
    await expect(output).toHaveTextContent("5")
  },
}

const refused = fn()

/* O app recusa e nem renderiza de novo: no clique seguinte, a conta parte outra vez do valor que ele mostra, não do recusado. */
export const ControllableRefused: Story = {
  name: "useControllableState com o valor recusado pelo app",
  render: () => <Creatives value={1} onChange={refused} />,
  play: async ({ canvas }) => {
    refused.mockClear()
    const output = canvas.getByRole("status", { name: "Criativos" })
    const add = canvas.getByRole("button", { name: "Somar 2 criativos" })
    await userEvent.click(add)
    await expect(refused.mock.calls).toEqual([[2], [3]])
    await userEvent.click(add)
    await expect(refused.mock.calls).toEqual([[2], [3], [2], [3]])
    await expect(output).toHaveTextContent("1")
  },
}

function Where({ testId }: { testId?: string }) {
  return (
    <span data-testid={testId}>{useHydrated() ? "cliente" : "servidor"}</span>
  )
}

/* `false` no HTML do servidor e no render da hidratação, sem divergir; depois de montar, e num render só do cliente, `true`. */
export const Hydrated: Story = {
  name: "useHydrated",
  render: () => (
    <div className={surface}>
      <p className="text-foreground">
        Montado no cliente: <Where testId="client" />
      </p>
      <p data-testid="ssr" className="text-muted-foreground" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("client")).toHaveTextContent("cliente")
    const host = canvas.getByTestId("ssr")
    host.innerHTML = renderToString(<Where />)
    await expect(host).toHaveTextContent("servidor")
    const errors: unknown[] = []
    const root = hydrateRoot(host, <Where />, {
      onRecoverableError: (error) => errors.push(error),
    })
    try {
      await waitFor(() => expect(host).toHaveTextContent("cliente"))
      await expect(errors).toEqual([])
    } finally {
      root.unmount()
    }
  },
}
