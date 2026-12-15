import { useId, useRef } from "react"

import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"

const uploadCarousel = (fail: boolean) =>
  new Promise<number>((resolve, reject) =>
    setTimeout(() => (fail ? reject(new Error("timeout")) : resolve(5)), 1500),
  )

export default function ToastPromise() {
  const failing = useRef(false)
  const switchId = useId()

  function publish() {
    toast.promise(uploadCarousel(failing.current), {
      loading: "Publishing the carousel…",
      success: (images) => ({
        title: "Carousel published",
        description: `${images} images are live on Instagram.`,
      }),
      error: {
        title: "Couldn't publish the carousel",
        description: "The upload timed out. Nothing went live.",
        action: { label: "Try again", onAction: publish },
      },
    })
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <Button onClick={publish}>Publish carousel</Button>
      <label htmlFor={switchId} className="flex items-center gap-2 text-sm">
        <Switch
          id={switchId}
          onCheckedChange={(checked) => {
            failing.current = checked
          }}
        />
        Simulate a network error
      </label>
    </div>
  )
}
