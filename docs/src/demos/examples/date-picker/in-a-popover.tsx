import { Calendar } from "@ui-sdk/react/calendar"
import { useState } from "react"

import { Button, buttonVariants } from "@/components/ui/button"
import { DatePickerCalendar } from "@/components/ui/date-picker"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export default function DatePickerInAPopover() {
  const [open, setOpen] = useState(false)
  const [day, setDay] = useState<string | null>(null)
  const [scheduled, setScheduled] = useState<string | null>(null)

  return (
    <div className="flex flex-col items-center gap-3">
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (next) setDay(scheduled)
        }}
      >
        <PopoverTrigger className={buttonVariants({ variant: "outline" })}>
          Reschedule post
        </PopoverTrigger>
        <PopoverContent
          aria-label="Reschedule post"
          className="w-[300px] gap-1 p-1.5"
        >
          <Calendar
            locale="pt-BR"
            weekdayFormat="narrow"
            showOutsideDays={false}
            value={day}
            onValueChange={(next) =>
              setDay(typeof next === "string" ? next : null)
            }
          >
            <DatePickerCalendar size="compact" variant="neutral" />
          </Calendar>
          <Button
            variant="raised"
            size="compact"
            disabled={!day}
            className="m-1.5 self-end"
            onClick={() => {
              setScheduled(day)
              setOpen(false)
            }}
          >
            Move post
          </Button>
        </PopoverContent>
      </Popover>
      {scheduled && (
        <p className="text-sm text-muted-foreground">Moves to {scheduled}</p>
      )}
    </div>
  )
}
