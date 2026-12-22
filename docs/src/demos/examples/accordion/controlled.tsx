import { useState } from "react"

import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"

export default function AccordionControlled() {
  const [open, setOpen] = useState<string[]>([])

  return (
    <div className="flex w-full max-w-md flex-col items-start gap-4">
      <Button variant="outline" size="sm" onClick={() => setOpen(["refunds"])}>
        How do refunds work?
      </Button>
      <Accordion value={open} onValueChange={setOpen}>
        <AccordionItem value="plans">
          <AccordionTrigger>Plans</AccordionTrigger>
          <AccordionPanel>Change plans at any time.</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="refunds">
          <AccordionTrigger>Refunds</AccordionTrigger>
          <AccordionPanel>
            Back on your card in 5 to 7 business days.
          </AccordionPanel>
        </AccordionItem>
      </Accordion>
    </div>
  )
}
