import { chatSections } from "./ai-chat"
import { appSections } from "./app"
import { facesSections } from "./faces"
import { general } from "./general"
import { kitHref } from "./kit-paths"

export type NavLink = { title: string; shortTitle?: string; href: string }

export type NavSection = { title?: string; links: NavLink[] }

export type NavSubgroup = {
  title: string
  href: string
  sections: NavSection[]
}

export type NavGroup = {
  title: string
  links?: NavLink[]
  subgroups?: NavSubgroup[]
}

export { kitHref }
export const generalHref = (slug: string) => `${kitHref("general")}/${slug}`
export const chatHref = (slug: string) => `${kitHref("ai-chat")}/${slug}`
export const appHref = (slug: string) => `${kitHref("app")}/${slug}`
export const facesHref = (slug: string) => `${kitHref("faces")}/${slug}`

type LinkedSection = {
  title: string
  entries: { slug: string; name: string; shortName?: string }[]
}

const sectionLinks = (
  sections: LinkedSection[],
  href: (slug: string) => string,
): NavSection[] =>
  sections.map((section) => ({
    title: section.title,
    links: section.entries.map((entry) => ({
      title: entry.name,
      shortTitle: entry.shortName,
      href: href(entry.slug),
    })),
  }))

export const nav: NavGroup[] = [
  {
    title: "General",
    links: [
      { title: "Introduction", href: "/introduction" },
      { title: "Quick start", href: "/quick-start" },
      { title: "Installation", href: "/installation" },
    ],
  },
  {
    title: "Components",
    subgroups: [
      {
        title: "General",
        href: kitHref("general"),
        sections: [
          {
            links: general.map((entry) => ({
              title: entry.name,
              shortTitle: entry.shortName,
              href: generalHref(entry.slug),
            })),
          },
        ],
      },
      {
        title: "AI Chat",
        href: kitHref("ai-chat"),
        sections: sectionLinks(chatSections, chatHref),
      },
      {
        title: "App",
        href: kitHref("app"),
        sections: sectionLinks(appSections, appHref),
      },
      {
        title: "Faces",
        href: kitHref("faces"),
        sections: sectionLinks(facesSections, facesHref),
      },
    ],
  },
]

export type PageLink = NavLink & { trail: string[] }

function subgroupPages(group: string, subgroup: NavSubgroup): PageLink[] {
  const trail = [group, subgroup.title]
  return [
    { title: subgroup.title, href: subgroup.href, trail: [group] },
    ...subgroup.sections.flatMap((section) =>
      section.links.map((link) => ({
        ...link,
        trail: section.title ? [...trail, section.title] : trail,
      })),
    ),
  ]
}

function flatten(): PageLink[] {
  return nav.flatMap((group) => [
    ...(group.links ?? []).map((link) => ({ ...link, trail: [group.title] })),
    ...(group.subgroups ?? []).flatMap((subgroup) =>
      subgroupPages(group.title, subgroup),
    ),
  ])
}

export const pages = flatten()

export function neighbors(href: string) {
  const index = pages.findIndex((page) => page.href === href)
  if (index === -1) return { previous: undefined, next: undefined }
  return { previous: pages[index - 1], next: pages[index + 1] }
}
