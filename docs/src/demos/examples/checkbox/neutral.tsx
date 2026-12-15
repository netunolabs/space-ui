import { useId } from "react"

import { Button } from "@/components/ui/button"
import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox"
import { Field, FieldLabel } from "@/components/ui/field"

const posts = ["Tuesday’s carousel", "Thursday’s Reel", "Saturday’s giveaway"]

export default function CheckboxNeutral() {
  const question = useId()

  return (
    <div className="flex w-full max-w-xs flex-col gap-3 rounded-xl border bg-background p-4 text-[13px]">
      <p id={question} className="font-medium">
        Which posts should I move to next week?
      </p>
      <CheckboxGroup aria-labelledby={question} defaultValue={posts}>
        {posts.map((post) => (
          <Field key={post}>
            <Checkbox variant="neutral" value={post} />
            <FieldLabel className="text-[13px] font-normal">{post}</FieldLabel>
          </Field>
        ))}
      </CheckboxGroup>
      <Button variant="raised" size="compact" className="self-end">
        Move posts
      </Button>
    </div>
  )
}
