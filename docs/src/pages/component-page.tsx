import { type ReactNode, Suspense } from "react"
import { useParams } from "react-router"

import { findChatEntry } from "~/content/ai-chat"
import { findGeneralEntry } from "~/content/general"
import { useGuide } from "~/content/guides"
import { fileNameOf, importOf, inRegistry } from "~/content/registry"
import type {
  ChatEntry,
  ChatSection,
  GeneralEntry,
  Media,
  Priority,
} from "~/content/types"
import { DocPage } from "~/layout/doc-page"
import { Callout } from "~/ui/callout"
import { Chip } from "~/ui/chip"
import { CodeBlock } from "~/ui/code-block"
import { CommandTabs } from "~/ui/command-tabs"
import { DemoCode } from "~/ui/demo-preview"
import { Skeleton } from "~/ui/lazy-demo"
import { PageHeader } from "~/ui/page-header"
import { Section } from "~/ui/section"
import { Showcase } from "~/ui/showcase"
import { GuideSections } from "./guide-sections"
import { NotFound } from "./not-found"

export const priorityLabel: Record<Priority, string> = {
  essential: "Essential",
  important: "Important",
  later: "Later",
}

// The guide loads with the page: the table of contents and the `#` in the address already find every section.
function GuideBoundary({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[720px]">
          <Skeleton label="Loading the page" className="h-40" />
        </div>
      }
    >
      {children}
    </Suspense>
  )
}

export function GeneralComponentRoute() {
  const entry = findGeneralEntry(useParams().slug ?? "")
  if (!entry) return <NotFound />
  return (
    <GuideBoundary>
      <GeneralComponentPage key={entry.slug} entry={entry} />
    </GuideBoundary>
  )
}

export function ChatComponentRoute() {
  const found = findChatEntry(useParams().slug ?? "")
  if (!found) return <NotFound />
  return (
    <GuideBoundary>
      <ChatComponentPage key={found.entry.slug} {...found} />
    </GuideBoundary>
  )
}

function GeneralComponentPage({ entry }: { entry: GeneralEntry }) {
  const guide = useGuide("general", entry.slug)
  const imports = importOf(entry.slug, entry.imports)
  return (
    <DocPage>
      <PageHeader
        trail={[
          { label: "Components" },
          { label: "General", href: "/components" },
        ]}
        title={entry.name}
        description={entry.description}
      />
      <Showcase
        kit="general"
        entry={entry}
        badge={<RegistryBadge label={`@space-ui/${entry.slug}`} ready />}
      />
      <Section id="installation" title="Installation">
        <CommandTabs args={`add @space-ui/${entry.slug}`} />
      </Section>
      <Section id="usage" title="Usage">
        <UsageCode imports={imports} media={entry.media} />
      </Section>
      {guide && <GuideSections kit="general" slug={entry.slug} guide={guide} />}
    </DocPage>
  )
}

function ChatComponentPage({
  entry,
  section,
}: {
  entry: ChatEntry
  section: ChatSection
}) {
  const guide = useGuide("ai-chat", entry.slug)
  const registry = inRegistry(entry.registry) ? entry.registry : undefined
  const ready = registry !== undefined
  const imports = registry && importOf(registry, entry.imports)
  return (
    <DocPage>
      <PageHeader
        trail={[
          { label: "Components" },
          { label: "AI Chat", href: "/components/ai-chat" },
          { label: section.title, href: `/components/ai-chat#${section.id}` },
        ]}
        title={entry.name}
        description={entry.description}
      >
        <div className="mt-5 flex flex-wrap gap-2">
          <Chip tone={ready ? "accent" : "pending"}>
            {ready ? "Ready" : "In progress"}
          </Chip>
          <Chip>{priorityLabel[entry.priority]}</Chip>
        </div>
      </PageHeader>
      <Showcase
        kit="ai-chat"
        entry={entry}
        file={registry && fileNameOf(registry)}
        badge={
          <RegistryBadge
            label={registry ? `@space-ui/${registry}` : entry.name}
            ready={ready}
            states={entry.states.length}
          />
        }
      />
      <Section id="installation" title="Installation">
        {registry ? (
          <CommandTabs args={`add @space-ui/${registry}`} />
        ) : (
          <Callout title="Not in the registry yet">
            This component is being built. Its install command shows up here
            when it ships.
          </Callout>
        )}
      </Section>
      <Section id="usage" title="Usage">
        <UsageCode imports={imports} media={entry.media}>
          {!ready &&
            "The states below are the plan the component is built from."}
        </UsageCode>
      </Section>
      {guide && <GuideSections kit="ai-chat" slug={entry.slug} guide={guide} />}
      <ChatContext entry={entry} />
    </DocPage>
  )
}

function ChatContext({ entry }: { entry: ChatEntry }) {
  return (
    <>
      <Section id="in-the-product" title="In the product">
        <blockquote className="border-l-2 border-aurora pl-4 text-muted-foreground">
          {entry.example}
        </blockquote>
      </Section>
      <Section
        id="states"
        title="States"
        lead="Every state the component covers."
      >
        <ul>
          {entry.states.map((state) => (
            <li key={state}>
              {state.charAt(0).toUpperCase() + state.slice(1)}
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}

type UsageCodeProps = {
  imports?: string
  media?: Media
  children?: ReactNode
}

function UsageCode({ imports, media, children }: UsageCodeProps) {
  return (
    <>
      {imports && <CodeBlock code={imports} />}
      {media?.kind === "demo" ? (
        <DemoCode load={media.load} />
      ) : (
        <Callout title="Usage example coming soon">
          A usage example arrives with the component's preview. {children}
        </Callout>
      )}
    </>
  )
}

type RegistryBadgeProps = { label: string; ready: boolean; states?: number }

function RegistryBadge({ label, ready, states }: RegistryBadgeProps) {
  return (
    <>
      <p className="flex items-center gap-2 font-medium">
        <span
          aria-hidden="true"
          className={
            ready
              ? "size-2 rounded-[2px] bg-aurora"
              : "size-2 rounded-[2px] bg-chart-4"
          }
        />
        {ready ? "In the registry" : "In progress"}
      </p>
      <p className="mt-1 font-mono text-[11px] text-muted-foreground">
        {label}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Chip tone={ready ? "accent" : "neutral"}>
          {ready ? "shadcn add" : "Coming soon"}
        </Chip>
        {states !== undefined && <Chip>{states} states</Chip>}
      </div>
    </>
  )
}
