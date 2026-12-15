import * as React from "react"

import { Button } from "@/components/ui/button"

import { sampleImages } from "../../.storybook/samples"
import { AgentMessage, AgentMessageActions } from "../agent-message"
import { AutonomyPicker } from "../autonomy-picker"
import { ChatProse, ChatProseTable } from "../chat-prose"
import { type ChatScreenLayout, useChatScreenLayout } from "../chat-screen"
import { CompactComposer } from "../compact-composer"
import { Composer } from "../composer"
import {
  type AccountPlatform,
  type ComposerBrand,
  ComposerFooter,
  type ConnectedAccount,
} from "../composer-footer"
import { ComposerMenu } from "../composer-menu"
import { type ModelOption, ModelPicker } from "../model-picker"
import { PostPreview } from "../post-preview"
import { RequestBanner } from "../request-banner"
import { FeedbackThumbs, ResponseFeedback } from "../response-feedback"
import { SendButton } from "../send-button"
import { VoiceButton } from "../voice-recorder"

const MODELS: ModelOption[] = [
  {
    value: "opus-5.5",
    name: "Opus 5.5",
    description: "Melhor para estratégia e textos longos",
  },
  {
    value: "sonnet-4.6",
    name: "Sonnet 4.6",
    description: "Equilíbrio entre qualidade e velocidade",
  },
]

const BRANDS: ComposerBrand[] = [
  { id: "lumi", name: "Lumi Cosméticos", hue: "marte", initial: "L" },
]

const accountOf = (platform: AccountPlatform): ConnectedAccount => ({
  id: platform,
  platform,
  handle: platform === "instagram" ? "@lumicosmeticos" : "Lumi Cosméticos",
  status: "connected",
})

const DEFAULT_PLATFORMS: AccountPlatform[] = ["instagram", "meta"]

type SceneComposerProps = {
  /** O nome do campo: "Mensagem para o Community manager". */
  label: string
  placeholder: string
  /** Com artigo, como pede o rodapé: "o Community manager". */
  agentName: string
  platforms?: AccountPlatform[]
  working?: boolean
  onSend?: (text: string) => void
}

function useDraft() {
  const [text, setText] = React.useState("")
  return {
    text,
    setText,
    hasDraft: text.trim() !== "",
    clear: () => setText(""),
  }
}

type SceneFieldProps = Pick<
  SceneComposerProps,
  "label" | "placeholder" | "working"
> & {
  value: string
  onValueChange: (text: string) => void
  onSend: (text: string) => void
  editorRef?: React.Ref<HTMLTextAreaElement>
}

/* O campo como no app (menu +, modelo, microfone e enviar), com o rascunho na mão de quem usa. */
function SceneComposerField({
  label,
  placeholder,
  working = false,
  value,
  onValueChange,
  onSend,
  editorRef,
}: SceneFieldProps) {
  const { mobile } = useChatScreenLayout()
  return (
    <Composer
      editorRef={editorRef}
      label={label}
      placeholder={placeholder}
      value={value}
      onValueChange={onValueChange}
      onSubmit={onSend}
      start={
        <>
          <ComposerMenu />
          <ModelPicker
            models={MODELS}
            defaultValue="opus-5.5"
            defaultEffort="medium"
            showEffort={!mobile}
          />
        </>
      }
      end={
        <>
          <VoiceButton />
          <SendButton
            hasDraft={value.trim() !== ""}
            working={working}
            onSend={() => onSend(value.trim())}
          />
        </>
      }
    />
  )
}

/* O composer inteiro, como no app: o campo e o rodapé da marca. */
function SceneComposer({
  label,
  placeholder,
  agentName,
  platforms = DEFAULT_PLATFORMS,
  working = false,
  onSend,
}: SceneComposerProps) {
  const draft = useDraft()
  const send = (text: string) => {
    onSend?.(text)
    draft.clear()
  }
  return (
    <>
      <SceneComposerField
        label={label}
        placeholder={placeholder}
        working={working}
        value={draft.text}
        onValueChange={draft.setText}
        onSend={send}
      />
      <ComposerFooter
        brands={BRANDS}
        defaultBrandId="lumi"
        accounts={platforms.map(accountOf)}
        agentName={agentName}
        conversationStarted
        end={<AutonomyPicker defaultValue="ask" agentName={agentName} />}
      />
    </>
  )
}

/* A linha de 48px da área baixa: rascunho, microfone e enviar, ou parar com o agente trabalhando. */
function SceneLineComposer({
  label,
  placeholder,
  working = false,
}: Pick<SceneComposerProps, "label" | "placeholder" | "working">) {
  const draft = useDraft()
  return (
    <CompactComposer
      label={label}
      placeholder={placeholder}
      value={draft.text}
      onValueChange={draft.setText}
      start={<ComposerMenu />}
      end={
        <>
          <VoiceButton />
          <SendButton
            hasDraft={draft.hasDraft}
            working={working}
            onSend={draft.clear}
          />
        </>
      }
    />
  )
}

type ComposerSlotProps = Pick<
  SceneComposerProps,
  "label" | "placeholder" | "agentName" | "platforms"
>

/* O `composer` como função da `ChatScreen`: a linha só na área baixa, o composer inteiro no resto. */
function sceneComposer({ agentName, platforms, ...field }: ComposerSlotProps) {
  return ({ compact }: ChatScreenLayout) =>
    compact ? (
      <SceneLineComposer {...field} />
    ) : (
      <SceneComposer {...field} agentName={agentName} platforms={platforms} />
    )
}

type SceneBannerProps = {
  summary: string
  /** O pedido inteiro, no corpo aberto. */
  request: string
  detail: string
  defaultOpen?: boolean
}

function SceneBanner({
  summary,
  request,
  detail,
  defaultOpen = false,
}: SceneBannerProps) {
  return (
    <RequestBanner
      label="Aprovação necessária"
      summary={summary}
      note="1 pedido"
      defaultOpen={defaultOpen}
      announce={false}
    >
      <div className="grid gap-0.5">
        <p className="font-medium">{request}</p>
        <p className="text-xs text-muted-foreground tabular-nums">{detail}</p>
        <div className="mt-2 flex justify-end gap-2">
          <Button variant="raised" size="sm" className="px-2.5">
            Recusar
          </Button>
          <Button size="sm" className="px-2.5">
            Aprovar
          </Button>
        </div>
      </div>
    </RequestBanner>
  )
}

const [, , , peak, , , , arch] = sampleImages

const CAROUSEL = [
  { src: arch.src, alt: "Foto 1 do carrossel do Kit Natal" },
  { src: peak.src, alt: "Foto 2 do carrossel do Kit Natal" },
]

const CAPTION =
  "Presente pronto e sem correria: o Kit Natal Lumi chega em até 3 dias úteis e já vai embalado. Garanta o seu pelo link da bio. #KitNatal #PresenteDeNatal"

type ScenePostProps = {
  /** O "Abrir no painel" do menu ⋯ da prévia. */
  onOpenPanel?: () => void
  /** Na conversa: só o feed quadrado, em 288px, para a prévia caber na vista com o resto do turno. */
  compact?: boolean
}

function ScenePost({ onOpenPanel, compact = false }: ScenePostProps) {
  return (
    <PostPreview
      handle="lumicosmeticos"
      media={compact ? CAROUSEL.slice(0, 1) : CAROUSEL}
      formats={compact ? ["feed"] : ["carousel", "feed"]}
      defaultCaption={CAPTION}
      status="draft"
      onOpenPanel={onOpenPanel}
      className={compact ? "my-1 w-72" : undefined}
    />
  )
}

type MetricRow = [label: string, value: string, change: string, up?: boolean]

const PANEL_METRICS: MetricRow[] = [
  ["Alcance", "48,2 mil", "subiu 18%", true],
  ["Cliques", "1.932", "subiu 9%", true],
  ["CTR", "2,4%", "subiu 0,3 p.p.", true],
  ["Custo por compra", "R$ 18,40", "caiu 12%", false],
  ["Gasto", "R$ 1.234,56", "igual"],
]

/* A tabela de métricas do painel, como no protótipo: Métrica, Valor e a semana passada. */
function ScenePanelMetrics() {
  return (
    <section aria-label="Kit Natal, últimos 7 dias" className="grid gap-3">
      <p className="flex items-baseline justify-between gap-2">
        <span className="font-medium">Kit Natal · últimos 7 dias</span>
        <span className="text-xs text-faint-foreground">
          atualizado às 14:30
        </span>
      </p>
      <ChatProse>
        <ChatProseTable variant="framed" label="Métricas do Kit Natal">
          <thead>
            <tr>
              <th>Métrica</th>
              <th className="text-right!">Valor</th>
              <th className="text-right!">Contra a semana passada</th>
            </tr>
          </thead>
          <tbody>
            {PANEL_METRICS.map(([label, value, change, up]) => (
              <tr key={label}>
                <td>{label}</td>
                <td className="text-right! tabular-nums">{value}</td>
                <td
                  className={
                    up === undefined
                      ? "text-right! text-muted-foreground"
                      : "text-right! text-status-success-text tabular-nums"
                  }
                >
                  {up !== undefined && (
                    <span aria-hidden="true">{up ? "↑ " : "↓ "}</span>
                  )}
                  {change}
                </td>
              </tr>
            ))}
          </tbody>
        </ChatProseTable>
      </ChatProse>
    </section>
  )
}

const SENT = "2026-12-10T14:32:00-03:00"
const NOW = "2026-12-10T14:40:00-03:00"

type SceneReplyProps = {
  agentName: string
  /** O que o "Copiar" da barra leva. */
  text: string
  children: React.ReactNode
}

/* A última resposta, com a barra: no desktop ela aparece com o ponteiro ou o foco; no celular fica à vista. */
function SceneReply({ agentName, text, children }: SceneReplyProps) {
  const { mobile } = useChatScreenLayout()
  return (
    <ResponseFeedback>
      <AgentMessage
        agentName={agentName}
        actions={
          <AgentMessageActions
            text={text}
            time={SENT}
            now={NOW}
            reveal={mobile ? "always" : "hover"}
            onRetry={() => {}}
            feedback={<FeedbackThumbs />}
            onQuote={() => {}}
            plainText={text}
          />
        }
      >
        {children}
      </AgentMessage>
    </ResponseFeedback>
  )
}

export {
  SceneBanner,
  SceneComposer,
  SceneComposerField,
  SceneLineComposer,
  ScenePanelMetrics,
  ScenePost,
  SceneReply,
  sceneComposer,
}
