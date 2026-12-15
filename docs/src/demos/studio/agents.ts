import {
  IconCalendarWeek,
  IconChartBar,
  IconHeartHandshake,
  IconMessageCircle,
  IconPhoto,
  IconRepeat,
} from "@tabler/icons-react"

import type { AgentProfile } from "@/components/ui/ai-chat/agent-header"
import type {
  ConnectedAccount,
  EmptyConversationSuggestion,
} from "@/components/ui/ai-chat/empty-conversation"
import type { ModelOption } from "@/components/ui/ai-chat/model-picker"
import { ads, comments, fallbackFor, post, week } from "./scenarios"
import type { Scenario } from "./threads"

export type Agent = {
  id: string
  profile: AgentProfile & { description: string }
  title: string
  suggestions: EmptyConversationSuggestion[]
  accounts: ConnectedAccount[]
  scenarios: Scenario[]
  fallback: Scenario
}

const instagram: ConnectedAccount = {
  label: "@pousadamarealta no Instagram",
  platform: "Instagram",
}

const postIdea: EmptyConversationSuggestion = {
  id: "post",
  icon: IconPhoto,
  title: "Post do Réveillon",
  hint: "4 fotos e a legenda prontas",
  prompt: "Crie o post do Réveillon no deque, com foto e legenda",
}

const weekIdea: EmptyConversationSuggestion = {
  id: "week",
  icon: IconCalendarWeek,
  title: "Calendário da semana",
  hint: "Arraste e aprove de uma vez",
  prompt: "Monte o calendário de posts da semana do Réveillon",
}

const adsIdea: EmptyConversationSuggestion = {
  id: "ads",
  icon: IconChartBar,
  title: "Anúncios da semana",
  hint: "Investido, reservas e custo",
  prompt: "Como foram os anúncios desta semana?",
}

const commentsIdea: EmptyConversationSuggestion = {
  id: "comments",
  icon: IconMessageCircle,
  title: "Comentários novos",
  hint: "3 esperando resposta",
  prompt: "Responda os comentários novos do Instagram",
}

export const agents: Agent[] = [
  {
    id: "social",
    title: "Posts do Réveillon",
    profile: {
      name: "Social media",
      hue: "saturno",
      description: "Cria, agenda e mede os posts da Pousada Maré Alta.",
    },
    suggestions: [postIdea, weekIdea],
    accounts: [instagram],
    scenarios: [week, post],
    fallback: fallbackFor([postIdea.prompt, weekIdea.prompt]),
  },
  {
    id: "ads",
    title: "Campanha de verão",
    profile: {
      name: "Mídia paga",
      hue: "mare",
      description: "Cuida da verba e dos anúncios no Meta Ads.",
    },
    suggestions: [
      adsIdea,
      {
        ...adsIdea,
        id: "compare",
        icon: IconRepeat,
        title: "Comparar com a anterior",
        hint: "O que mudou no custo",
        prompt: "Compare os anúncios com a semana anterior",
      },
    ],
    accounts: [{ label: "Meta Ads", platform: "Meta Ads" }],
    scenarios: [ads],
    fallback: fallbackFor([adsIdea.prompt]),
  },
  {
    id: "care",
    title: "Comentários do Instagram",
    profile: {
      name: "Atendimento",
      hue: "aurora",
      description: "Lê os comentários e deixa a resposta pronta para o seu ok.",
    },
    suggestions: [
      commentsIdea,
      {
        ...commentsIdea,
        id: "thanks",
        icon: IconHeartHandshake,
        title: "Agradecer os elogios",
        hint: "Uma resposta para cada um",
        prompt: "Agradeça os comentários com elogio",
      },
    ],
    accounts: [instagram],
    scenarios: [comments],
    fallback: fallbackFor([commentsIdea.prompt]),
  },
]

export const models: ModelOption[] = [
  {
    value: "opus-5.5",
    name: "Opus 5.5",
    description: "Para planejar e escrever com calma",
  },
  {
    value: "haiku-5.5",
    name: "Haiku 5.5",
    description: "Respostas rápidas do dia a dia",
  },
]

export const scenarioFor = (agent: Agent, text: string): Scenario =>
  agent.scenarios.find((scenario) => scenario.match.test(text)) ??
  agent.fallback
