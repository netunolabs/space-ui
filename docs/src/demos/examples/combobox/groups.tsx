import {
  Combobox,
  ComboboxContent,
  ComboboxControl,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox"

const regions = [
  {
    name: "Brazil",
    zones: [
      {
        id: "America/Sao_Paulo",
        label: "Brasília time",
        cities: ["São Paulo", "Rio de Janeiro", "Brasília"],
      },
      {
        id: "America/Manaus",
        label: "Amazon time",
        cities: ["Manaus", "Cuiaba"],
      },
      {
        id: "America/Noronha",
        label: "Fernando de Noronha time",
        cities: ["Noronha"],
      },
    ],
  },
  {
    name: "Elsewhere",
    zones: [
      {
        id: "America/New_York",
        label: "US Eastern time",
        cities: ["New York", "Miami", "Toronto"],
      },
      {
        id: "Europe/Lisbon",
        label: "Western European time",
        cities: ["Lisbon", "Porto"],
      },
      {
        id: "Europe/Madrid",
        label: "Central European time",
        cities: ["Madrid", "Paris", "Berlin"],
      },
    ],
  },
]

export default function ComboboxGroups() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-1.5">
      <Combobox>
        <ComboboxLabel>Posting time zone</ComboboxLabel>
        <ComboboxControl>
          <ComboboxInput placeholder="Type a city or a zone…" />
          <ComboboxTrigger aria-label="Show time zones" />
        </ComboboxControl>
        <ComboboxContent>
          <ComboboxEmpty>No time zone matches.</ComboboxEmpty>
          <ComboboxList>
            {regions.map((region) => (
              <ComboboxGroup key={region.name}>
                <ComboboxGroupLabel>{region.name}</ComboboxGroupLabel>
                {region.zones.map((zone) => (
                  <ComboboxItem
                    key={zone.id}
                    value={zone.id}
                    label={zone.label}
                    keywords={zone.cities}
                  >
                    <span className="flex flex-col">
                      {zone.label}
                      <span className="text-xs text-muted-foreground">
                        {zone.cities.join(", ")}
                      </span>
                    </span>
                  </ComboboxItem>
                ))}
              </ComboboxGroup>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  )
}
