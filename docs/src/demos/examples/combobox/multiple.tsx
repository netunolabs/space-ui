import {
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxContent,
  ComboboxControl,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "@/components/ui/combobox"

const interests = [
  { value: "skincare", label: "Skincare" },
  { value: "running", label: "Running" },
  { value: "yoga", label: "Yoga" },
  { value: "vegan-food", label: "Vegan food" },
  { value: "travel", label: "Travel" },
  { value: "photography", label: "Photography" },
  { value: "home-decor", label: "Home decor" },
]

const labelOf = (value: string) =>
  interests.find((interest) => interest.value === value)?.label ?? value

export default function ComboboxMultiple() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-1.5">
      <Combobox
        multiple
        maxSelected={4}
        defaultValue={["yoga", "running"]}
        itemToLabel={labelOf}
      >
        <ComboboxLabel>Audience interests, up to 4</ComboboxLabel>
        <ComboboxControl>
          <ComboboxChips>
            <ComboboxValue>
              {({ value, labels }) =>
                (value as string[]).map((interest, index) => (
                  <ComboboxChip key={interest} value={interest}>
                    {labels[index]}
                    <ComboboxChipRemove
                      aria-label={`Remove ${labels[index]}`}
                    />
                  </ComboboxChip>
                ))
              }
            </ComboboxValue>
            <ComboboxInput placeholder="Add an interest…" />
          </ComboboxChips>
          <ComboboxTrigger aria-label="Show interests" />
        </ComboboxControl>
        <ComboboxContent>
          <ComboboxList>
            {interests.map((interest) => (
              <ComboboxItem key={interest.value} value={interest.value}>
                {interest.label}
              </ComboboxItem>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  )
}
