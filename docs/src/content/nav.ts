import { chatSections } from "./ai-chat"
import { appSections } from "./app"
import { general } from "./general"

export type NavLink = { title: string; href: string }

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

export const generalHref = (slug: string) => `/components/${slug}`
export const chatHref = (slug: string) => `/components/ai-chat/${slug}`
export const appHref = (slug: string) => `/components/app/${slug}`

type LinkedSection = {
  title: string
  entries: { slug: string; name: string }[]
}

const sectionLinks = (
  sections: LinkedSection[],
  href: (slug: string) => string,
): NavSection[] =>
  sections.map((section) => ({
    title: section.title,
    links: section.entries.map((entry) => ({
      title: entry.name,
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
        href: "/components",
        sections: [
          {
            links: general.map((entry) => ({
              title: entry.name,
              href: generalHref(entry.slug),
            })),
          },
        ],
      },
      {
        title: "AI Chat",
        href: "/components/ai-chat",
        sections: sectionLinks(chatSections, chatHref),
      },
      {
        title: "App",
        href: "/components/app",
        sections: sectionLinks(appSections, appHref),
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
