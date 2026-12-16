"use client"

import {
  createTooltipController,
  type TooltipController,
} from "@ui-sdk/react/tooltip"
import * as React from "react"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type ReasonTipController = TooltipController<string>

/* A single tooltip just for the disabled items of a menu or listbox. It stays outside the list:
   inside, it would break its role (they only accept items). */
function useReasonTip(): ReasonTipController {
  const [controller] = React.useState(() => createTooltipController<string>())
  return controller
}

type ReasonTipTriggerProps = {
  tip: ReasonTipController
  reason: string
  render: React.ReactElement
}

function ReasonTipTrigger({ tip, reason, render }: ReasonTipTriggerProps) {
  return <TooltipTrigger controller={tip} payload={reason} render={render} />
}

function ReasonTip({ tip }: { tip: ReasonTipController }) {
  return (
    <Tooltip controller={tip} type="description">
      <TooltipContent<string> side="right" className="px-2 py-1 font-medium">
        {({ payload }) => payload}
      </TooltipContent>
    </Tooltip>
  )
}

export type { ReasonTipController }
export { ReasonTip, ReasonTipTrigger, useReasonTip }
