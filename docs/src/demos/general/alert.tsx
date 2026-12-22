import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function AlertDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Alert variant="info">
        <AlertTitle>Your ad is in review</AlertTitle>
        <AlertDescription>
          It usually takes less than 24 hours.
        </AlertDescription>
      </Alert>
      <Alert variant="danger">
        <AlertTitle>Payment failed</AlertTitle>
        <AlertDescription>
          Update the card to keep the campaign on.
        </AlertDescription>
      </Alert>
    </div>
  )
}
