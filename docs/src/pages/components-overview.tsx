import { Link } from "react-router"

import { chatCount, chatReady, chatSections } from "~/content/ai-chat"
import { appCount, appReady, appSections } from "~/content/app"
import { facesCount, facesReady, facesSections } from "~/content/faces"
import { general } from "~/content/general"
import { appHref, chatHref, facesHref, generalHref } from "~/content/nav"
import { products } from "~/content/products"
import { paintingNamed } from "~/content/scenery"
import { DocPage } from "~/layout/doc-page"
import { Callout } from "~/ui/callout"
import { Chip } from "~/ui/chip"
import { PageHeader } from "~/ui/page-header"
import { ProductShowcase } from "~/ui/product-showcase"
import { Section } from "~/ui/section"
import { priorityLabel } from "./component-page"

type CardItem = {
  href: string
  name: string
  description: string
  chip?: string
}

function CardGrid({ items }: { items: CardItem[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item.href}>
          <Link
            to={item.href}
            data-plain
            className="flex h-full flex-col rounded-xl border border-rule px-4 py-3.5 transition-colors outline-none hover:bg-soft focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            <span className="flex items-start justify-between gap-3">
              <span className="font-medium">{item.name}</span>
              {item.chip && <Chip>{item.chip}</Chip>}
            </span>
            <span className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {item.description}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function GeneralOverview() {
  return (
    <DocPage>
      <PageHeader
        trail={[{ label: "Components" }]}
        title="General components"
        description={`${general.length} building blocks in the registry. Each one wraps a ui-sdk primitive, styled for the brand.`}
      />
      <ProductShowcase
        title="Settings"
        caption="A settings screen made only of the kit: fields, a select, switches, a checkbox, buttons and a confirmation dialog."
        painting={paintingNamed("calm-sea")}
        load={products.settings}
        className="mb-6"
      />
      <ProductShowcase
        title="Schedule a post"
        caption="A post scheduler made only of the kit: pick the networks, write within the strictest limit, choose the time and confirm."
        painting={paintingNamed("kanab-canyon")}
        load={products.schedulePost}
        className="mb-12"
      />
      <CardGrid
        items={general.map((entry) => ({
          href: generalHref(entry.slug),
          name: entry.name,
          description: entry.description,
        }))}
      />
    </DocPage>
  )
}

export function ChatOverview() {
  return (
    <DocPage>
      <PageHeader
        trail={[{ label: "Components" }]}
        title="AI Chat"
        description={`${chatCount} components for conversations with AI agents: the foundations, the screen, messages, the agent's work, media, requests for approval, the composer and the states in between.`}
      />
      <ProductShowcase
        title="AI Chat"
        caption="The screen, the messages, the agent's work, metrics, an approval and the composer, working together."
        painting={paintingNamed("twilight")}
        load={products.aiChat}
        className="mb-6"
      />
      <ProductShowcase
        title="Content planning"
        caption="A social media agent plans the week: a content calendar, the post that leads it and a plan to approve before anything is scheduled."
        painting={paintingNamed("zoroaster-peak")}
        load={products.contentPlanning}
        className="mb-12"
      />
      <InProgress ready={chatReady} count={chatCount} />
      <SectionCards
        sections={chatSections}
        hrefOf={chatHref}
        chipOf={(entry) => priorityLabel[entry.priority]}
      />
    </DocPage>
  )
}

export function AppOverview() {
  return (
    <DocPage>
      <PageHeader
        trail={[{ label: "Components" }]}
        title="App"
        description={`${appCount} components for the app around the chat: the frame, the menus, the account and the panels that inspect a request.`}
      />
      <ProductShowcase
        title="Workspace"
        caption="An icon rail, the page's own list of conversations and the chat beside it, made only of the kit."
        painting={paintingNamed("white-terraces")}
        load={products.workspace}
        className="mb-6"
      />
      <ProductShowcase
        title="Inspector"
        caption="A developer tool: a text sidebar with the workspace switcher, a chat and a panel with the events, the timings and the turn."
        painting={paintingNamed("natural-arch")}
        load={products.inspector}
        className="mb-12"
      />
      <InProgress ready={appReady} count={appCount} />
      <SectionCards sections={appSections} hrefOf={appHref} />
    </DocPage>
  )
}

export function FacesOverview() {
  return (
    <DocPage>
      <PageHeader
        trail={[{ label: "Components" }]}
        title="Faces"
        description={`${facesCount} components that give each AI agent a face of its own. A face is a recipe saved with the agent, so it looks the same on every screen and shows what the agent is doing: thinking, working, waiting for you, done or stuck.`}
      />
      <InProgress ready={facesReady} count={facesCount} />
      <SectionCards sections={facesSections} hrefOf={facesHref} />
    </DocPage>
  )
}

function InProgress({ ready, count }: { ready: number; count: number }) {
  if (ready >= count) return null
  return (
    <Callout title="Being built now">
      {ready} of {count} components are in the registry. The others already show
      what they are for; the install command arrives as each one ships.
    </Callout>
  )
}

type CardEntry = { slug: string; name: string; description: string }

type SectionCardsProps<E extends CardEntry> = {
  sections: { id: string; title: string; lead?: string; entries: E[] }[]
  hrefOf: (slug: string) => string
  chipOf?: (entry: E) => string
}

function SectionCards<E extends CardEntry>({
  sections,
  hrefOf,
  chipOf,
}: SectionCardsProps<E>) {
  return sections.map((section) => (
    <Section
      key={section.id}
      id={section.id}
      title={section.title}
      lead={section.lead}
    >
      <CardGrid
        items={section.entries.map((entry) => ({
          href: hrefOf(entry.slug),
          name: entry.name,
          description: entry.description,
          chip: chipOf?.(entry),
        }))}
      />
    </Section>
  ))
}
