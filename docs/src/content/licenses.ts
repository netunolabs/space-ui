export type License = {
  name: string
  use: string
  copyright: string
  license: string
  href: string
}

const REPO = "https://github.com/netunolabs/space-ui/blob/main"

export const kitLicenses: License[] = [
  {
    name: "space-ui",
    use: "The components and this site. The name, the logo and the brand are not included.",
    copyright: "© 2026 The space-ui authors",
    license: "MIT",
    href: `${REPO}/LICENSE`,
  },
  {
    name: "shadcn/ui",
    use: "Some components adapt its code.",
    copyright: "© 2023 shadcn",
    license: "MIT",
    href: `${REPO}/THIRD_PARTY_NOTICES.md`,
  },
]

export const siteLicenses: License[] = [
  {
    name: "Geist and Geist Mono",
    use: "The fonts.",
    copyright: "© 2024 The Geist Project Authors",
    license: "OFL 1.1",
    href: "https://github.com/vercel/geist-font",
  },
  {
    name: "Tabler Icons",
    use: "The icons.",
    copyright: "© 2020-2026 Paweł Kuna",
    license: "MIT",
    href: "https://tabler.io/icons",
  },
  {
    name: "ui-sdk",
    use: "The behavior and the accessibility of the components.",
    copyright: "© 2026 Vercel, Inc.",
    license: "Apache 2.0",
    href: "https://ui-sdk.dev",
  },
  {
    name: "React",
    use: "The interface library.",
    copyright: "© Meta Platforms, Inc. and affiliates",
    license: "MIT",
    href: "https://react.dev",
  },
  {
    name: "Tailwind CSS",
    use: "The styles.",
    copyright: "© Tailwind Labs, Inc.",
    license: "MIT",
    href: "https://tailwindcss.com",
  },
]
