import { type ReactNode, Suspense } from "react"
import { useParams } from "react-router"

import { findChatEntry } from "~/content/ai-chat"
import { findAppEntry } from "~/content/app"
import { findFacesEntry } from "~/content/faces"
import { findGeneralEntry } from "~/content/general"
import { useGuide } from "~/content/guides"
import { kitHref } from "~/content/kit-paths"
import { fileNameOf, importOf, inRegistry } from "~/content/registry"
import type {
  AppEntry,
  AppSection,
  ChatEntry,
  ChatSection,
  FacesEntry,
  FacesSection,
  GeneralEntry,
  GeneralSection,
  Kit,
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
  const found = findGeneralEntry(useParams().slug ?? "")
  if (!found) return <NotFound />
  return (
    <GuideBoundary>
      <GeneralComponentPage key={found.entry.slug} {...found} />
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

export function AppComponentRoute() {
  const found = findAppEntry(useParams().slug ?? "")
  if (!found) return <NotFound />
  return (
    <GuideBoundary>
      <AppComponentPage key={found.entry.slug} {...found} />
    </GuideBoundary>
  )
}

export function FacesComponentRoute() {
  const found = findFacesEntry(useParams().slug ?? "")
  if (!found) return <NotFound />
  return (
    <GuideBoundary>
      <FacesComponentPage key={found.entry.slug} {...found} />
    </GuideBoundary>
  )
}

function GeneralComponentPage({
  entry,
  section,
}: {
  entry: GeneralEntry
  section: GeneralSection
}) {
  const guide = useGuide("general", entry.slug)
  const href = kitHref("general")
  const imports = importOf(entry.slug, entry.imports)
  return (
    <DocPage>
      <PageHeader
        trail={[
          { label: "Components" },
          { label: "General", href },
          { label: section.title, href: `${href}#${section.id}` },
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

type KitPageProps = {
  kit: Exclude<Kit, "general">
  kitTitle: string
  entry: ChatEntry | AppEntry | FacesEntry
  section: { id: string; title: string }
  chips?: ReactNode
  states?: number
  children?: ReactNode
}

function KitComponentPage({
  kit,
  kitTitle,
  entry,
  section,
  chips,
  states,
  children,
}: KitPageProps) {
  const guide = useGuide(kit, entry.slug)
  const registry = inRegistry(entry.registry) ? entry.registry : undefined
  const ready = registry !== undefined
  const imports = registry && importOf(registry, entry.imports)
  const href = kitHref(kit)
  return (
    <DocPage>
      <PageHeader
        trail={[
          { label: "Components" },
          { label: kitTitle, href },
          { label: section.title, href: `${href}#${section.id}` },
        ]}
        title={entry.name}
        description={entry.description}
      >
        <div className="mt-5 flex flex-wrap gap-2">
          <Chip tone={ready ? "accent" : "pending"}>
            {ready ? "Ready" : "In progress"}
          </Chip>
          {chips}
        </div>
      </PageHeader>
      <Showcase
        kit={kit}
        entry={entry}
        file={registry && fileNameOf(registry)}
        badge={
          <RegistryBadge
            label={registry ? `@space-ui/${registry}` : entry.name}
            ready={ready}
            states={states}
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
            states !== undefined &&
            "The states below are the plan the component is built from."}
        </UsageCode>
      </Section>
      {guide && <GuideSections kit={kit} slug={entry.slug} guide={guide} />}
      {children}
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
  return (
    <KitComponentPage
      kit="ai-chat"
      kitTitle="AI Chat"
      entry={entry}
      section={section}
      chips={<Chip>{priorityLabel[entry.priority]}</Chip>}
      states={entry.states.length}
    >
      <ChatContext entry={entry} />
    </KitComponentPage>
  )
}

function AppComponentPage({
  entry,
  section,
}: {
  entry: AppEntry
  section: AppSection
}) {
  return (
    <KitComponentPage
      kit="app"
      kitTitle="App"
      entry={entry}
      section={section}
    />
  )
}

function FacesComponentPage({
  entry,
  section,
}: {
  entry: FacesEntry
  section: FacesSection
}) {
  return (
    <KitComponentPage
      kit="faces"
      kitTitle="Faces"
      entry={entry}
      section={section}
    />
  )
}

function ChatContext({ entry }: { entry: ChatEntry }) {
  return (
    <>
      <Section id="in-the-product" title="In the product">
        <blockquote className="border-l-2 border-emphasis pl-4 text-muted-foreground">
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
              ? "size-2 rounded-[2px] bg-emphasis"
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
