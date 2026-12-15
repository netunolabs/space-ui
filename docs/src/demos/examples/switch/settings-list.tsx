import {
  Field,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"

const alerts = [
  { id: "published", label: "A post goes live", on: true },
  {
    id: "rejected",
    label: "An ad is rejected",
    on: true,
    locked: "Always on while an ad account is connected.",
  },
  { id: "report", label: "The weekly report is ready", on: false },
]

export default function SwitchSettingsList() {
  return (
    <FieldSet className="w-full max-w-sm">
      <FieldLegend>Email me when</FieldLegend>
      {alerts.map((alert) => (
        <Field key={alert.id}>
          <Switch
            name={alert.id}
            defaultChecked={alert.on}
            disabled={Boolean(alert.locked)}
          />
          <FieldLabel>{alert.label}</FieldLabel>
          {alert.locked && <FieldDescription>{alert.locked}</FieldDescription>}
        </Field>
      ))}
    </FieldSet>
  )
}
