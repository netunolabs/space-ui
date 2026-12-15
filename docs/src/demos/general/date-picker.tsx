import {
  DatePicker,
  DatePickerContent,
  DatePickerField,
  DatePickerHint,
  DatePickerInput,
  DatePickerTrigger,
} from "@/components/ui/date-picker"
import { Field, FieldLabel } from "@/components/ui/field"

export default function DatePickerDemo() {
  return (
    <Field className="max-w-60">
      <FieldLabel>Publish on</FieldLabel>
      <DatePicker>
        <DatePickerField>
          <DatePickerInput />
          <DatePickerTrigger />
        </DatePickerField>
        <DatePickerHint>
          {(state) => `For example, ${state.example}`}
        </DatePickerHint>
        <DatePickerContent />
      </DatePicker>
    </Field>
  )
}
