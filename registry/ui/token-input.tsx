"use client"

import { IconX } from "@tabler/icons-react"
import * as TK from "@ui-sdk/react/token-input"
import * as TM from "@ui-sdk/react/trigger-menu"
import { cn } from "cn"
import type * as React from "react"

import { partClass } from "@/lib/part-class"

/* Com `name`, o form recebe o texto serializado pelo codec do ui-sdk
   (`[@label](type:value)` por padrão). */

function TokenInput({
  renderToken = defaultToken,
  ...props
}: React.ComponentProps<typeof TK.TokenInput>) {
  return <TK.TokenInput renderToken={renderToken} {...props} />
}

function defaultToken(token: TK.Token) {
  return (
    <TokenInputToken>
      {token.label}
      <TokenInputTokenRemove>
        <IconX aria-hidden="true" />
      </TokenInputTokenRemove>
    </TokenInputToken>
  )
}

function TokenInputEditor({
  className,
  ...props
}: React.ComponentProps<typeof TK.TokenInputEditor>) {
  return (
    <TK.TokenInputEditor
      className={partClass(
        cn(
          "min-h-20 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm leading-6 whitespace-pre-wrap shadow-xs transition-[color,box-shadow] outline-none",
          "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring",
          "data-empty:before:pointer-events-none data-empty:before:text-muted-foreground data-empty:before:content-[attr(aria-placeholder)]",
          "aria-invalid:border-destructive aria-invalid:ring-destructive/20",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:bg-muted",
        ),
        className,
      )}
      {...props}
    />
  )
}

function TokenInputToken({
  className,
  ...props
}: React.ComponentProps<typeof TK.TokenInputToken>) {
  return (
    <TK.TokenInputToken
      className={partClass(
        cn(
          "mx-px inline-flex items-center gap-0.5 rounded-md bg-accent px-1.5 py-px align-baseline text-[0.8125rem] leading-5 font-medium text-accent-foreground",
          "data-[token-type=mention]:bg-secondary data-[token-type=mention]:text-secondary-foreground",
          "data-selected:ring-2 data-selected:ring-ring",
          "data-pending:animate-pulse data-unresolved:outline data-unresolved:outline-dashed data-unresolved:outline-destructive",
        ),
        className,
      )}
      {...props}
    />
  )
}

function TokenInputTokenRemove({
  className,
  ...props
}: React.ComponentProps<typeof TK.TokenInputTokenRemove>) {
  return (
    <TK.TokenInputTokenRemove
      className={partClass(
        "-me-0.5 inline-flex size-3.5 cursor-default items-center justify-center rounded-sm opacity-60 hover:bg-foreground/10 hover:opacity-100 data-disabled:hidden data-readonly:hidden [&_svg]:size-3",
        className,
      )}
      {...props}
    />
  )
}

/* O popup de sugestões, já estilizado. Vai DENTRO do TokenInput. */
function TokenInputSuggestions({
  triggers,
  emptyText = "Nada encontrado.",
  ...props
}: Omit<TM.TriggerMenuProps, "children"> & { emptyText?: string }) {
  return (
    <TM.TriggerMenu triggers={triggers} autoHighlight {...props}>
      <TM.TriggerMenuContent
        sideOffset={6}
        className="z-50 max-h-64 min-w-48 origin-(--transform-origin) overflow-y-auto rounded-lg border bg-popover p-1 text-popover-foreground shadow-md transition-[opacity,scale] duration-100 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none aria-busy:opacity-70"
      >
        <TM.TriggerMenuEmpty className="text-sm text-muted-foreground not-empty:px-2 not-empty:py-1.5">
          {(state) =>
            state.loading ? (
              <span
                role="status"
                aria-label="Carregando sugestões"
                className="block h-4 w-24 animate-pulse rounded-sm bg-muted motion-reduce:animate-none"
              />
            ) : (
              state.empty && emptyText
            )
          }
        </TM.TriggerMenuEmpty>
        <TM.TriggerMenuList>
          {(state) =>
            (state.items as TM.TriggerMenuDataItem[]).map((item) => (
              <TM.TriggerMenuItem
                key={item.value}
                value={item.value}
                label={item.label}
                className="flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none select-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground"
              >
                {item.label}
              </TM.TriggerMenuItem>
            ))
          }
        </TM.TriggerMenuList>
      </TM.TriggerMenuContent>
    </TM.TriggerMenu>
  )
}

/*
  Um gatilho `#` que sugere as hashtags conhecidas e, se o que foi digitado
  não existe, oferece criar a hashtag nova.
*/
function hashtagTrigger(known: readonly string[]): TM.TriggerDefinition {
  return {
    char: "#",
    type: "hashtag",
    pattern: /[\p{L}\p{N}_]/u,
    maxLength: 40,
    items: (query) => {
      const q = query.toLowerCase()
      const matches = known.filter((tag) => tag.toLowerCase().includes(q))
      const items: TM.TriggerMenuDataItem[] = matches.map((tag) => ({
        value: tag,
        label: `#${tag}`,
      }))
      if (q && !known.some((tag) => tag.toLowerCase() === q)) {
        items.push({ value: query, label: `#${query}`, keywords: ["nova"] })
      }
      return items
    },
  }
}

export type { Token, TokenInputValue } from "@ui-sdk/react/token-input"
export {
  hashtagTrigger,
  TokenInput,
  TokenInputEditor,
  TokenInputSuggestions,
  TokenInputToken,
  TokenInputTokenRemove,
}
