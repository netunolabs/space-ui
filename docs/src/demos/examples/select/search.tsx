import { Field, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectGroup,
  SelectGroupLabel,
  SelectInput,
  SelectItem,
  SelectItemText,
  SelectList,
  SelectTrigger,
} from "@/components/ui/select"

const regions = [
  {
    name: "Americas",
    zones: [
      { value: "America/Sao_Paulo", city: "São Paulo" },
      { value: "America/Mexico_City", city: "Mexico City" },
      { value: "America/New_York", city: "New York" },
      { value: "America/Los_Angeles", city: "Los Angeles" },
    ],
  },
  {
    name: "Europe",
    zones: [
      { value: "Europe/Lisbon", city: "Lisbon" },
      { value: "Europe/Madrid", city: "Madrid" },
      { value: "Europe/Berlin", city: "Berlin" },
    ],
  },
  {
    name: "Asia Pacific",
    zones: [
      { value: "Asia/Tokyo", city: "Tokyo" },
      { value: "Australia/Sydney", city: "Sydney" },
    ],
  },
]

export default function SelectSearch() {
  return (
    <Field className="max-w-xs">
      <FieldLabel>Schedule in the time zone of</FieldLabel>
      <Select defaultValue="America/Sao_Paulo">
        <SelectTrigger className="w-full" />
        <SelectContent className="flex flex-col overflow-y-hidden">
          <SelectInput
            aria-label="Search cities"
            placeholder="Search…"
            className="shrink-0"
          />
          <SelectList className="min-h-0 overflow-y-auto">
            {regions.map((region) => (
              <SelectGroup key={region.name}>
                <SelectGroupLabel>{region.name}</SelectGroupLabel>
                {region.zones.map((zone) => (
                  <SelectItem key={zone.value} value={zone.value}>
                    <SelectItemText className="[&_mark]:bg-transparent [&_mark]:font-semibold [&_mark]:text-foreground">
                      {zone.city}
                    </SelectItemText>
                  </SelectItem>
                ))}
              </SelectGroup>
            ))}
          </SelectList>
          <SelectEmpty className="px-2 py-1.5 text-sm text-muted-foreground">
            No city matches.
          </SelectEmpty>
        </SelectContent>
      </Select>
    </Field>
  )
}
