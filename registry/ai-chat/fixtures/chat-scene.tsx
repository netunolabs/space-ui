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
    description: "Best for strategy and long texts",
  },
  {
    value: "sonnet-4.6",
    name: "Sonnet 4.6",
    description: "Balance between quality and speed",
  },
]

const BRANDS: ComposerBrand[] = [
  { id: "lumi", name: "Lumi Cosmetics", hue: "mars", initial: "L" },
]

const accountOf = (platform: AccountPlatform): ConnectedAccount => ({
  id: platform,
  platform,
  handle: platform === "instagram" ? "@lumicosmetics" : "Lumi Cosmetics",
  status: "connected",
})

const DEFAULT_PLATFORMS: AccountPlatform[] = ["instagram", "meta"]

type SceneComposerProps = {
  /** The name of the field: "Message to Community manager". */
  label: string
  placeholder: string
  /** The agent's name, as the footer needs it: "Community manager". */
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

/* The field as in the app (+ menu, model, microphone and send), with the draft controlled by the caller. */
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

/* The whole composer, as in the app: the field and the brand footer. */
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

/* The 48px row for short screens: draft, microphone and send, or stop while the agent works. */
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

/* The `composer` as a `ChatScreen` function: just the row on short screens, the whole composer elsewhere. */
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
  /** The whole request, in the open body. */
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
      label="Approval needed"
      summary={summary}
      note="1 request"
      defaultOpen={defaultOpen}
      announce={false}
    >
      <div className="grid gap-0.5">
        <p className="font-medium">{request}</p>
        <p className="text-xs text-muted-foreground tabular-nums">{detail}</p>
        <div className="mt-2 flex justify-end gap-2">
          <Button variant="raised" size="sm" className="px-2.5">
            Decline
          </Button>
          <Button size="sm" className="px-2.5">
            Approve
          </Button>
        </div>
      </div>
    </RequestBanner>
  )
}

const [, , , peak, , , , arch] = sampleImages

const CAROUSEL = [
  { src: arch.src, alt: "Photo 1 of the Holiday Kit carousel" },
  { src: peak.src, alt: "Photo 2 of the Holiday Kit carousel" },
]

const CAPTION =
  "Ready-made gift, no rush: the Lumi Holiday Kit arrives in up to 3 business days, already wrapped. Get yours through the link in bio. #HolidayKit #HolidayGift"

type ScenePostProps = {
  /** The "Open in the panel" item of the preview's ⋯ menu. */
  onOpenPanel?: () => void
  /** In the conversation: only the square feed, at 288px, so the preview fits in view with the rest of the turn. */
  compact?: boolean
}

function ScenePost({ onOpenPanel, compact = false }: ScenePostProps) {
  return (
    <PostPreview
      handle="lumicosmetics"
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
  ["Reach", "48.2K", "up 18%", true],
  ["Clicks", "1,932", "up 9%", true],
  ["CTR", "2.4%", "up 0.3 pp", true],
  ["Cost per purchase", "$18.40", "down 12%", false],
  ["Spend", "$1,234.56", "same"],
]

/* The panel's metrics table, as in the prototype: Metric, Value and last week. */
function ScenePanelMetrics() {
  return (
    <section aria-label="Holiday Kit, last 7 days" className="grid gap-3">
      <p className="flex items-baseline justify-between gap-2">
        <span className="font-medium">Holiday Kit · last 7 days</span>
        <span className="text-xs text-faint-foreground">updated at 14:30</span>
      </p>
      <ChatProse>
        <ChatProseTable variant="framed" label="Holiday Kit metrics">
          <thead>
            <tr>
              <th>Metric</th>
              <th className="text-right!">Value</th>
              <th className="text-right!">Compared with last week</th>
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
  /** What the bar's "Copy" takes. */
  text: string
  children: React.ReactNode
}

/* The last reply, with the bar: on desktop it shows on pointer or focus; on mobile it stays visible. */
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
