"use client"

import {
  IconAlertCircle,
  IconAlertTriangle,
  IconCircleCheck,
  IconInfoCircle,
  IconLoader2,
  IconX,
} from "@tabler/icons-react"
import {
  createToaster,
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRegion,
  type ToastRegionProps,
  ToastTitle,
  toast,
} from "@ui-sdk/react/toast"
import { cn } from "cn"
import * as React from "react"

import { buttonVariants } from "./button"
import { defineText, useKitText } from "./kit-text"

/* ui-sdk only gives `--toast-*` and the `data-*` states: these classes make the stack.
   `--away` is the sign of the way from the edge to the middle. */

const region =
  "group/toaster fixed inset-auto bottom-4 [--away:-1] m-0 h-(--toast-front-height) w-[356px] max-w-[calc(100vw-2rem)] overflow-visible border-0 bg-transparent p-0 data-expanded:h-[calc(var(--toast-stack-height)+(var(--toast-count)-1)*0.75rem)] data-[align=center]:left-1/2 data-[align=center]:-translate-x-1/2 data-[align=end]:right-4 data-[align=start]:left-4 data-[side=top]:top-4 data-[side=top]:bottom-auto data-[side=top]:[--away:1]"

const card = cn(
  "absolute inset-x-0 bottom-0 group-data-[side=top]/toaster:top-0 group-data-[side=top]/toaster:bottom-auto z-[calc(100-var(--toast-index))] flex h-(--toast-height) items-start gap-3 overflow-hidden rounded-xl border bg-popover p-4 text-sm text-popover-foreground shadow-lg select-none",
  // the stack: each toast moves 12px away from the edge and shrinks 5% per position
  "[--y:calc(var(--away)*var(--toast-index)*0.75rem)] [scale:calc(1-var(--toast-index)*0.05)] [translate:var(--toast-swipe-x,0px)_calc(var(--y)+var(--toast-swipe-y,0px))]",
  "transition-[translate,scale,opacity,height] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]",
  "[&:not([data-front]):not([data-expanded])]:h-(--toast-front-height)",
  "data-expanded:[--y:calc(var(--away)*(var(--toast-offset)+var(--toast-index)*0.75rem))] data-expanded:[scale:1]",
  "data-starting-style:transition-none data-starting-style:data-front:[--y:calc(var(--away)*-100%)]",
  "[&[data-starting-style]:not([data-front])]:opacity-0 data-ending-style:opacity-0",
  "data-swiping:transition-none motion-reduce:transition-[opacity]",
)

const icons = {
  success: <IconCircleCheck className="text-status-success" />,
  error: <IconAlertCircle className="text-destructive" />,
  warning: <IconAlertTriangle className="text-chart-4" />,
  info: <IconInfoCircle className="text-muted-foreground" />,
  loading: (
    <IconLoader2 className="animate-spin text-muted-foreground motion-reduce:animate-none" />
  ),
  default: null,
} as const

type ToastQueue = NonNullable<ToastRegionProps["toaster"]>

type ShortcutClaim = { id: string; toaster: ToastQueue; keys: string }

/* On the same key, ui-sdk picks the last mounted stack. Here it goes to the stack with the focus,
   to go back, or to the newest toast's; others get `null`. */
const claims = new Set<ShortcutClaim>()
const listeners = new Set<() => void>()
const stamps = new WeakMap<ToastQueue, Map<string, number>>()
let clock = 0

const CLAIM_ATTR = "data-shortcut-claim"

function notify() {
  for (const listener of listeners) listener()
}

function stamp(toaster: ToastQueue) {
  const seen = stamps.get(toaster) ?? new Map<string, number>()
  stamps.set(toaster, seen)
  const items = toaster.toasts()
  const ids = new Set(items.map((item) => item.id))
  for (const id of seen.keys()) if (!ids.has(id)) seen.delete(id)
  for (const item of [...items].reverse()) {
    if (!seen.has(item.id)) seen.set(item.id, ++clock)
  }
}

function newest(toaster: ToastQueue) {
  const seen = stamps.get(toaster)
  let latest = 0
  for (const item of toaster.toasts()) {
    latest = Math.max(latest, seen?.get(item.id) ?? 0)
  }
  return latest
}

function ownerOf(keys: string | null) {
  const rivals = [...claims].filter((claim) => claim.keys === keys)
  if (rivals.length < 2) return null
  const active = document.activeElement
  const focused = rivals.find((claim) =>
    active?.closest(`[${CLAIM_ATTR}="${CSS.escape(claim.id)}"]`),
  )
  if (focused) return focused.id
  let owner: string | null = null
  let latest = 0
  for (const claim of rivals) {
    const time = newest(claim.toaster)
    if (time > 0 && time >= latest) {
      latest = time
      owner = claim.id
    }
  }
  return owner
}

/* With `relatedTarget`, `focusin` comes right after and notifies; before it `activeElement` is
   `body`, and the key would briefly go to another stack. */
function onFocusOut(event: FocusEvent) {
  if (!event.relatedTarget) notify()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (listeners.size === 1) {
    document.addEventListener("focusin", notify)
    document.addEventListener("focusout", onFocusOut)
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size > 0) return
    document.removeEventListener("focusin", notify)
    document.removeEventListener("focusout", onFocusOut)
  }
}

/* For a ui-sdk region mounted outside `Toaster`: pass it `shortcut` and `claim`. */
function useToastShortcut(
  toaster: ToastQueue,
  shortcut: string | null | undefined = "F6",
) {
  const id = React.useId()
  const keys = shortcut?.toLowerCase() ?? null
  React.useEffect(() => {
    if (!keys) return
    const claim = { id, toaster, keys }
    claims.add(claim)
    const stop = toaster.subscribe(() => {
      stamp(toaster)
      notify()
    })
    stamp(toaster)
    notify()
    return () => {
      stop()
      claims.delete(claim)
      notify()
    }
  }, [id, toaster, keys])
  const owner = React.useSyncExternalStore(
    subscribe,
    () => ownerOf(keys),
    () => null,
  )
  return {
    shortcut: owner === null || owner === id ? (shortcut ?? null) : null,
    claim: { [CLAIM_ATTR]: id },
  }
}

const toastText = defineText({ region: "Notifications", close: "Close" })

type ToasterProps = Omit<ToastRegionProps, "children">

function Toaster({
  className,
  toaster = toast,
  shortcut,
  ...props
}: ToasterProps) {
  const words = useKitText(toastText)
  const shared = useToastShortcut(toaster, shortcut)
  return (
    <ToastRegion
      toaster={toaster}
      shortcut={shared.shortcut}
      {...shared.claim}
      aria-label={words.region}
      className={
        typeof className === "function"
          ? (state) => cn(region, className(state))
          : cn(region, className)
      }
      {...props}
    >
      {(data) => (
        <Toast
          className={card}
          render={(partProps, state) => (
            <li
              {...partProps}
              inert={
                state.leaving ||
                (!state.expanded && state.index > 0) ||
                undefined
              }
            />
          )}
        >
          {icons[data.type ?? "default"] && (
            <span
              aria-hidden="true"
              className="mt-0.5 flex shrink-0 [&_svg]:size-4"
            >
              {icons[data.type ?? "default"]}
            </span>
          )}
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <ToastTitle className="font-medium" />
            <ToastDescription className="text-muted-foreground" />
            {(data.action || data.cancel) && (
              <div className="mt-2 flex gap-2">
                {data.action && (
                  <ToastAction className={buttonVariants({ size: "xs" })} />
                )}
                {data.cancel && (
                  <ToastClose
                    action={data.cancel.onCancel}
                    className={buttonVariants({
                      size: "xs",
                      variant: "outline",
                    })}
                  >
                    {data.cancel.label}
                  </ToastClose>
                )}
              </div>
            )}
          </div>
          {data.dismissible !== false && (
            <ToastClose
              aria-label={words.close}
              className="-mt-1 -mr-1 inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring [&_svg]:size-3.5"
            >
              <IconX aria-hidden="true" />
            </ToastClose>
          )}
        </Toast>
      )}
    </ToastRegion>
  )
}

export {
  createToaster,
  Toaster,
  type ToasterProps,
  toast,
  toastText,
  useToastShortcut,
}
