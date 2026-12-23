import type { ReactNode } from "react"

import { kitLicenses, type License, siteLicenses } from "~/content/licenses"
import { type Painting, paintings } from "~/content/scenery"
import { usePageTitle } from "~/layout/page-title"
import { SiteFooter } from "~/layout/site-footer"
import { SiteHeader } from "~/layout/site-header"

export function Licenses() {
  usePageTitle("Licenses")
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <SiteHeader className="sticky top-0 z-30" />
      <main className="site-column w-full flex-1 px-5 pt-10 pb-20 sm:px-6 lg:pt-14">
        <h1 className="text-[2.25rem] leading-[1.1] font-medium tracking-[-0.035em] sm:text-[3rem]">
          Licenses
        </h1>
        <p className="mt-4 max-w-[38rem] text-lg leading-relaxed text-pretty text-muted-foreground">
          The license of the kit, and the credits for the work of others that it
          and this site use.
        </p>
        <Section id="kit" title="The kit">
          <LicenseList items={kitLicenses} />
        </Section>
        <Section
          id="site"
          title="Fonts, icons and libraries"
          lead={
            <>
              The main ones. The{" "}
              <a
                href="/third-party-licenses.md"
                target="_blank"
                rel="noreferrer"
                className="text-foreground underline underline-offset-4"
              >
                full list
              </a>{" "}
              has every library in the code of this site, with its license text.
            </>
          }
        >
          <LicenseList items={siteLicenses} />
        </Section>
        <Section
          id="paintings"
          title="Paintings"
          lead="The backgrounds of this site are works in the public domain, from Wikimedia Commons."
        >
          <ul className="grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-4">
            {paintings.map((painting) => (
              <li key={painting.id}>
                <PaintingCard painting={painting} />
              </li>
            ))}
          </ul>
        </Section>
      </main>
      <SiteFooter />
    </div>
  )
}

type SectionProps = {
  id: string
  title: string
  lead?: ReactNode
  children: ReactNode
}

function Section({ id, title, lead, children }: SectionProps) {
  return (
    <section aria-labelledby={id} className="mt-16">
      <h2 id={id} className="text-2xl font-medium tracking-[-0.02em]">
        {title}
      </h2>
      {lead && (
        <p className="mt-2 max-w-[40rem] text-pretty text-muted-foreground">
          {lead}
        </p>
      )}
      <div className="mt-6">{children}</div>
    </section>
  )
}

function LicenseList({ items }: { items: License[] }) {
  return (
    <ul className="divide-y divide-rule rounded-xl border border-rule">
      {items.map(({ name, use, copyright, license, href }) => (
        <li
          key={name}
          className="grid gap-x-6 gap-y-1 px-5 py-4 md:grid-cols-[14rem_minmax(0,1fr)_auto]"
        >
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="w-fit font-medium underline-offset-4 hover:underline"
          >
            {name}
          </a>
          <div className="text-[15px]">
            <p className="text-pretty">{use}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">{copyright}</p>
          </div>
          <p className="font-mono text-[13px] text-muted-foreground">
            {license}
          </p>
        </li>
      ))}
    </ul>
  )
}

function PaintingCard({ painting }: { painting: Painting }) {
  const { id, title, author, year, source } = painting
  return (
    <a
      href={source}
      target="_blank"
      rel="noreferrer"
      className="group block rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      <img
        src={`/scenery/${id}.jpg`}
        alt=""
        loading="lazy"
        className="aspect-[4/3] w-full rounded-xl object-cover"
      />
      <p className="mt-3 leading-snug font-medium text-pretty underline-offset-4 group-hover:underline">
        {title}
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        {author}, {year}
      </p>
    </a>
  )
}
