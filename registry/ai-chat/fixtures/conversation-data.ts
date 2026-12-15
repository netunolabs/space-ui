import type { AgentHue } from "../agent-avatar"
import type { AgentStatus } from "../agent-header"
import { formatCompact, formatDateRange, formatNumber } from "../chat-format"
import type { MetricStat } from "../metrics-block"
import type { SidebarAgentStatus } from "../sidebar-agent-item"

type SceneAgent = {
  id: string
  name: string
  hue: AgentHue
  /** O artigo do nome, para o composer: "o Community manager", "a Mídia paga". */
  article: "o" | "a"
  status: SidebarAgentStatus
  description: string
}

const AGENTS: SceneAgent[] = [
  {
    id: "community",
    name: "Community manager",
    hue: "netuno",
    article: "o",
    status: "waiting",
    description:
      "Respondo comentários e mensagens, escrevo legendas e monto o calendário de posts da Lumi Cosméticos. Nada sai daqui sem a sua aprovação.",
  },
  {
    id: "midia",
    name: "Mídia paga",
    hue: "mare",
    article: "a",
    status: "working",
    description:
      "Acompanho as campanhas no Meta Ads e no Google Ads e digo onde a verba rende mais.",
  },
  {
    id: "verba",
    name: "Controle de verba",
    hue: "nebulosa",
    article: "o",
    status: "waiting",
    description:
      "Cuido do teto de gasto de cada campanha e peço aprovação antes de mexer nele.",
  },
  {
    id: "pauta",
    name: "Pesquisa de pauta",
    hue: "saturno",
    article: "a",
    status: "unread",
    description:
      "Olho as buscas e os comentários todo dia e trago pautas para a semana.",
  },
  {
    id: "revisor",
    name: "Revisor de textos",
    hue: "aurora",
    article: "o",
    status: "idle",
    description:
      "Reviso legendas, e-mails e anúncios: ortografia, tom de voz e as regras da marca.",
  },
  {
    id: "exportacao",
    name: "Exportação de dados",
    hue: "marte",
    article: "a",
    status: "failed",
    description:
      "Junto as métricas das contas em planilhas e relatórios para baixar.",
  },
]

const headerStatus: Record<SidebarAgentStatus, AgentStatus> = {
  idle: "idle",
  unread: "idle",
  waiting: "waiting",
  working: "working",
  failed: "failed",
}

const composerCopy = ({ name, article }: SceneAgent) => ({
  label: `Mensagem para ${article} ${name}`,
  placeholder: `Peça algo ${article === "o" ? "ao" : "à"} ${name}…`,
  agentName: `${article} ${name}`,
})

const NOW = "2026-12-10T14:40:00-03:00"

const EARLIER = {
  at: "2026-12-09T18:40:00-03:00",
  question: "Como foram os comentários do post de ontem?",
  answer:
    "Bem positivos: 41 elogios ao kit e 7 perguntas sobre prazo de entrega. Deixei as respostas prontas para quando você quiser.",
}

const REQUEST =
  "Cria 3 legendas pro carrossel do Kit Natal. Usa o que o pessoal comentou."

const REASONING =
  "Ela quer 3 opções para o carrossel. Dos 48 comentários, 7 perguntam se chega antes do dia 24 e 5 se já vai embalado: a legenda precisa responder as duas. O guia da marca evita a palavra “barato” e pede no máximo 3 hashtags."

const QUERY_PARAMS = [
  { label: "Conta", value: "@lumicosmeticos" },
  {
    label: "Período",
    value: formatDateRange("2026-11-10", "2026-12-09", { now: NOW }),
  },
  { label: "Campos", value: "alcance, salvamentos e comentários" },
]

const TOP_POSTS = [
  ["Carrossel Rotina de verão", "Carrossel", 48_200, 1932],
  ["Reels Presente em 3 passos", "Reels", 41_300, 880],
  ["Carrossel Bastidores da embalagem", "Carrossel", 30_100, 1240],
  ["Foto do sérum", "Foto", 12_900, 214],
] as const

const QUERY_ROWS = TOP_POSTS.map(([post, format, reach, saves]) => ({
  id: post,
  post,
  format,
  reach: formatCompact(reach),
  saves: formatNumber(saves),
}))

const QUERY_COLUMNS = [
  { key: "post", label: "Post" },
  { key: "format", label: "Formato" },
  { key: "reach", label: "Alcance", align: "end" as const },
  { key: "saves", label: "Salvamentos", align: "end" as const },
]

const WEB_QUERIES = [
  "kit presente skincare natal 2026",
  "prazo de entrega correios natal 2026",
]

const WEB_PAGE = "https://noticias.example.com/economia/varejo-natal"

const CAROUSEL_STATS: MetricStat[] = [
  {
    label: "Alcance",
    value: 48_200,
    previous: 40_850,
    kind: "compact",
    better: "up",
  },
  {
    label: "Salvamentos",
    value: 1932,
    previous: 1410,
    kind: "number",
    better: "up",
  },
  {
    label: "Engajamento",
    value: 4.8,
    previous: 4.1,
    kind: "percent",
    better: "up",
    change: "absolute",
  },
  {
    label: "Comentários",
    value: 312,
    previous: 268,
    kind: "number",
    better: "up",
  },
]

const REPLY = {
  intro:
    "Os comentários pedem duas coisas: saber se chega antes do Natal e se já vai embalado para presente. E o carrossel foi o formato que mais rendeu no último mês:",
  post: "Montei o carrossel com a legenda que responde as duas perguntas. As outras duas opções:",
  options: [
    "Natal sem fila: o Kit Natal Lumi chega em até 3 dias úteis, embrulhado e com cartão. #KitNatal #PresenteDeNatal",
    "Quem ama cuida, e quem esqueceu ainda dá tempo: Kit Natal Lumi, embalado para presente e na sua casa em 3 dias. #KitNatal",
  ],
  close:
    "Hoje às 18h é o melhor horário da conta. Posso publicar o carrossel com a primeira legenda?",
}

const APPROVAL = {
  summary: "Publicar no Instagram @lumicosmeticos",
  title: "Publicar o carrossel do Kit Natal no Instagram @lumicosmeticos agora",
  audience: "Visível para 12,4 mil seguidores",
  action: "publicar no Instagram",
  caption:
    "Presente pronto e sem correria: o Kit Natal Lumi chega em até 3 dias úteis e já vai embalado. Garanta o seu pelo link da bio. #KitNatal #PresenteDeNatal",
}

export type { SceneAgent }
export {
  AGENTS,
  APPROVAL,
  CAROUSEL_STATS,
  composerCopy,
  EARLIER,
  headerStatus,
  NOW,
  QUERY_COLUMNS,
  QUERY_PARAMS,
  QUERY_ROWS,
  REASONING,
  REPLY,
  REQUEST,
  WEB_PAGE,
  WEB_QUERIES,
}
