import { IconLink } from "@tabler/icons-react"
import { useState } from "react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"

export default function PopoverDemo() {
  const [link, setLink] = useState("example.com/holiday-kit")
  const [draft, setDraft] = useState(link)

  return (
    <div className="flex flex-col items-center gap-3">
      <Popover
        onOpenChange={(open) => {
          if (open) setDraft(link)
        }}
      >
        <PopoverTrigger render={<Button variant="outline" />}>
          <IconLink aria-hidden="true" />
          Link in bio
        </PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Link in bio</PopoverTitle>
          <PopoverDescription>
            Followers open it from your Instagram profile.
          </PopoverDescription>
          <Field className="mt-2">
            <FieldLabel>URL</FieldLabel>
            <Input value={draft} onValueChange={setDraft} />
          </Field>
          <div className="mt-2 flex justify-end gap-2">
            <PopoverClose
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              Cancel
            </PopoverClose>
            <PopoverClose
              className={buttonVariants({ size: "sm" })}
              onClick={() => setLink(draft.trim() || link)}
            >
              Save
            </PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
      <p className="text-sm text-muted-foreground">{link}</p>
    </div>
  )
}
