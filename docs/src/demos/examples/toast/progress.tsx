import { useEffect, useRef } from "react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

const EXPORT_ID = "november-report"

export default function ToastProgress() {
  const timer = useRef<ReturnType<typeof setInterval>>(undefined)

  useEffect(
    () => () => {
      clearInterval(timer.current)
      toast.dismiss(EXPORT_ID)
    },
    [],
  )

  function exportReport() {
    clearInterval(timer.current)
    toast.loading("Exporting the report… 0%", {
      id: EXPORT_ID,
      description: "November, all campaigns",
    })
    let percent = 0
    timer.current = setInterval(() => {
      percent += 25
      const done = percent >= 100
      const stillOpen = toast.update(
        EXPORT_ID,
        done
          ? {
              type: "success",
              title: "Report ready",
              description: "november-report.csv",
            }
          : { title: `Exporting the report… ${percent}%` },
      )
      if (done || !stillOpen) clearInterval(timer.current)
    }, 900)
  }

  return (
    <div className="flex gap-2">
      <Button onClick={exportReport}>Export report</Button>
      <Button variant="outline" onClick={() => toast.dismiss(EXPORT_ID)}>
        Cancel export
      </Button>
    </div>
  )
}
