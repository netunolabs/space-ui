import {
  Combobox,
  ComboboxClear,
  ComboboxContent,
  ComboboxControl,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox"

const cities = [
  "Belo Horizonte",
  "Brasília",
  "Curitiba",
  "Florianópolis",
  "Fortaleza",
  "Porto Alegre",
  "Recife",
  "Rio de Janeiro",
  "Salvador",
  "São Paulo",
]

export default function ComboboxDemo() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-1.5">
      <Combobox>
        <ComboboxLabel>Target city</ComboboxLabel>
        <ComboboxControl>
          <ComboboxInput placeholder="Search cities…" />
          <ComboboxClear aria-label="Clear city" />
          <ComboboxTrigger aria-label="Show cities" />
        </ComboboxControl>
        <ComboboxContent>
          <ComboboxEmpty>No city found.</ComboboxEmpty>
          <ComboboxList>
            {cities.map((city) => (
              <ComboboxItem key={city} value={city}>
                {city}
              </ComboboxItem>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  )
}
