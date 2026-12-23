"use client"

import { type Icon, IconDots } from "@tabler/icons-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { useKitText } from "@/components/ui/kit-text"
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIcon,
  MenuTrigger,
} from "@/components/ui/menu"
import { Textarea } from "@/components/ui/textarea"

import { actionApprovalText } from "./action-approval.text"
import { RequestActions, RequestButton, RequestTitle } from "./request-frame"

type ApprovalDelegate = { id: string; label: string; icon?: Icon }

type DelegateMenuProps = {
  delegates: ApprovalDelegate[]
  onDelegate?: (id: string) => void
  disabled: boolean
}

function DelegateMenu({ delegates, onDelegate, disabled }: DelegateMenuProps) {
  const words = useKitText(actionApprovalText)
  return (
    <Menu onAction={(value) => onDelegate?.(String(value))}>
      <MenuTrigger
        disabled={disabled}
        aria-label={words.options}
        render={<Button variant="quiet" size="icon-sm" />}
      >
        <IconDots aria-hidden="true" stroke={1.75} className="size-3.5" />
      </MenuTrigger>
      <MenuContent side="top" align="end" className="min-w-60">
        <MenuGroup>
          <MenuGroupLabel>{words.askFrom}</MenuGroupLabel>
          {delegates.map(({ id, label, icon: Glyph }) => (
            <MenuItem key={id} value={id}>
              {Glyph && (
                <MenuItemIcon>
                  <Glyph aria-hidden="true" stroke={1.75} />
                </MenuItemIcon>
              )}
              {label}
            </MenuItem>
          ))}
        </MenuGroup>
      </MenuContent>
    </Menu>
  )
}

type ApprovalDontAsk = {
  label: string
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
}

function DontAskAgain({
  label,
  checked,
  defaultChecked,
  onCheckedChange,
}: ApprovalDontAsk) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the ui-sdk Checkbox is the control
    <label className="mt-2.5 flex w-fit items-center gap-2 text-[13px] leading-[18px] text-muted-foreground">
      <Checkbox
        variant="neutral"
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={(next) => onCheckedChange?.(next === true)}
      />
      {label}
    </label>
  )
}

type ReasonStepProps = {
  prompt: React.ReactNode
  placeholder?: string
  resolving: boolean
  onDeny?: (reason?: string) => void
}

/* The visible question names the field; the spinner stays on the button the person pressed. */
function ReasonStep({
  prompt,
  placeholder,
  resolving,
  onDeny,
}: ReasonStepProps) {
  const words = useKitText(actionApprovalText)
  const id = React.useId()
  const [reason, setReason] = React.useState("")
  const [skipped, setSkipped] = React.useState(false)
  const field = React.useRef<HTMLTextAreaElement>(null)
  React.useEffect(() => field.current?.focus(), [])
  const send = (skip: boolean) => {
    setSkipped(skip)
    onDeny?.(skip ? undefined : reason.trim() || undefined)
  }
  return (
    <>
      <RequestTitle id={`${id}-prompt`}>{prompt}</RequestTitle>
      <Textarea
        ref={field}
        rows={2}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        aria-labelledby={`${id}-prompt`}
        aria-describedby={`${id}-hint`}
        placeholder={placeholder}
        className="mt-2 max-h-40 min-h-20 resize-none bg-background dark:bg-background"
      />
      <span id={`${id}-hint`} className="sr-only">
        {words.optional}
      </span>
      <RequestActions
        start={
          <RequestButton
            look="ghost"
            disabled={resolving}
            busy={resolving && skipped}
            onClick={() => send(true)}
          >
            {words.skip}
          </RequestButton>
        }
      >
        <RequestButton
          disabled={resolving}
          busy={resolving && !skipped}
          onClick={() => send(false)}
        >
          {words.sendReason}
        </RequestButton>
      </RequestActions>
    </>
  )
}

export type { ApprovalDelegate, ApprovalDontAsk }
export { DelegateMenu, DontAskAgain, ReasonStep }
