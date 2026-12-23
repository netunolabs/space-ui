import {
  IconArrowRight,
  IconFileTypeTsx,
  IconFolderOpen,
} from "@tabler/icons-react"
import type { ReactNode } from "react"
import { Link } from "react-router"

import { buttonVariants } from "@/components/ui/button"
import { CommandTabs } from "~/ui/command-tabs"
import { CopyButton } from "~/ui/copy-button"

const files = [
  { name: "button.tsx", depth: 1 },
  { name: "ai-chat", depth: 1, folder: true },
  { name: "action-approval.tsx", depth: 2, added: true },
  { name: "request-frame.tsx", depth: 2 },
]

/* The two ways in: by hand or through a coding agent. */
export function HomeStart() {
  const prompt = [
    "Set up space-ui in this app by following",
    `${window.location.origin}/llms.txt`,
    "Then build a chat screen with its components.",
  ].join("\n")
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <StartCard
        title="Copy in what you need"
        text="One command puts the source of a component in your app, with the parts it depends on. There is no package to wait for: change any line."
        link={{ label: "Quick start", href: "/quick-start" }}
      >
        <CommandTabs args="add @space-ui/action-approval" />
        <FileTree />
      </StartCard>
      <StartCard
        title="Or ask your coding agent"
        text="The whole kit is described in one text file made for agents: the setup, every component and its install name. Paste this and say what to build."
        link={{ label: "What the agent reads", href: "/?view=agent" }}
      >
        <figure className="flex flex-1 flex-col rounded-xl border border-rule bg-soft">
          <figcaption className="flex h-11 items-center justify-between border-b border-rule pr-1.5 pl-4 font-mono text-xs text-muted-foreground">
            Prompt
            <CopyButton text={prompt} label="Copy prompt" />
          </figcaption>
          <pre className="p-4 font-mono text-[13px] leading-[1.9] wrap-anywhere whitespace-pre-wrap">
            {prompt}
          </pre>
          <p className="mt-auto border-t border-rule px-4 py-3 text-[13px] text-muted-foreground">
            Works with Claude Code, Cursor and any agent that opens links.
          </p>
        </figure>
      </StartCard>
    </div>
  )
}

type StartCardProps = {
  title: string
  text: string
  link: { label: string; href: string }
  children: ReactNode
}

function StartCard({ title, text, link, children }: StartCardProps) {
  return (
    <article className="flex flex-col rounded-2xl border border-rule p-5 sm:p-7">
      <h3 className="text-xl font-medium tracking-[-0.02em]">{title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-pretty text-muted-foreground">
        {text}
      </p>
      <div className="mt-6 mb-6 flex flex-1 flex-col gap-3">{children}</div>
      <Link
        to={link.href}
        className={buttonVariants({ variant: "outline" })}
        style={{ alignSelf: "flex-start" }}
      >
        {link.label}
        <IconArrowRight aria-hidden="true" />
      </Link>
    </article>
  )
}

function FileTree() {
  return (
    <figure className="rounded-xl border border-rule font-mono text-[13px]">
      <figcaption className="flex h-10 items-center gap-2 border-b border-rule px-4 text-muted-foreground">
        <IconFolderOpen aria-hidden="true" className="size-4" />
        your-app/src/components/ui
      </figcaption>
      <ul className="grid gap-1 p-2">
        {files.map(({ name, depth, folder, added }) => (
          <li
            key={name}
            style={{ paddingInlineStart: `${depth * 1.25 - 0.75}rem` }}
            className={
              added
                ? "flex h-7 items-center gap-2 rounded-md bg-accent pr-2.5 text-accent-foreground"
                : "flex h-7 items-center gap-2 pr-2.5 text-muted-foreground"
            }
          >
            {folder ? (
              <IconFolderOpen aria-hidden="true" className="size-4" />
            ) : (
              <IconFileTypeTsx aria-hidden="true" className="size-4" />
            )}
            {name}
            {added && (
              <span className="ml-auto text-xs text-eyebrow">added</span>
            )}
          </li>
        ))}
      </ul>
    </figure>
  )
}
