import { entryHref, kitHref } from "./kit-paths"
import { type KitModule, kitModules } from "./kits"
import type { Kit } from "./types"

export type NavLink = { title: string; shortTitle?: string; href: string }

export type NavSection = { title: string; links: NavLink[] }

export type NavModule = {
  kit: Kit
  title: string
  href: string
  count: number
  sections: NavSection[]
}

export const guides: NavLink[] = [
  { title: "Introduction", href: "/introduction" },
  { title: "Quick start", href: "/quick-start" },
  { title: "Installation", href: "/installation" },
]

const navModule = ({ kit, title, count, sections }: KitModule): NavModule => ({
  kit,
  title,
  href: kitHref(kit),
  count,
  sections: sections.map((section) => ({
    title: section.title,
    links: section.entries.map((entry) => ({
      title: entry.name,
      shortTitle: entry.shortName,
      href: entryHref(kit, entry.slug),
    })),
  })),
})

export const modules = kitModules.map(navModule)

export type PageLink = NavLink & { trail: string[] }

const modulePages = ({ title, href, sections }: NavModule): PageLink[] => [
  { title, href, trail: ["Components"] },
  ...sections.flatMap((section) =>
    section.links.map((link) => ({ ...link, trail: [title, section.title] })),
  ),
]

export const pages: PageLink[] = [
  ...guides.map((link) => ({ ...link, trail: ["Get started"] })),
  ...modules.flatMap(modulePages),
]

export function neighbors(href: string) {
  const index = pages.findIndex((page) => page.href === href)
  if (index === -1) return { previous: undefined, next: undefined }
  return { previous: pages[index - 1], next: pages[index + 1] }
}
