import { AutonomyPicker } from "@/components/ui/ai-chat/autonomy-picker"
import { Composer } from "@/components/ui/ai-chat/composer"
import {
  CreditsMeter,
  type CreditUsage,
} from "@/components/ui/ai-chat/credits-meter"

const usage: CreditUsage[] = [
  { id: "images", label: "Images", unit: "image", used: 72, total: 100 },
  { id: "videos", label: "Videos", unit: "video", used: 2, total: 5 },
]

export default function CreditMeterDemo() {
  return (
    <div className="w-full max-w-2xl pt-8">
      <Composer
        label="Message to Creative"
        placeholder="Ask for images and videos for the campaign"
      />
      <div className="mt-1.5 flex h-6 items-center justify-end gap-1 pr-3">
        <AutonomyPicker />
        <CreditsMeter usage={usage} renewsOn="2027-01-01" planHref="#plan" />
      </div>
    </div>
  )
}
