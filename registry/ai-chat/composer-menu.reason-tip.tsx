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

/* Um tooltip só para os itens desligados de um menu ou listbox. Ele fica fora da lista:
   dentro, quebraria o papel dela (menu e listbox só aceitam itens). */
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
