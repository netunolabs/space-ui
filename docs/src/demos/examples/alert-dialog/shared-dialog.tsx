import { useState } from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  createConfirm,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

type Campaign = { name: string; ads: number }

const campaigns: Campaign[] = [
  { name: "Spring sale", ads: 8 },
  { name: "Mother’s Day", ads: 5 },
  { name: "Free shipping week", ads: 3 },
]

export default function AlertDialogSharedDialog() {
  const [confirmPause] = useState(() => createConfirm<Campaign>())
  const [paused, setPaused] = useState<string[]>([])

  async function pause(campaign: Campaign) {
    if (await confirmPause(campaign)) {
      setPaused((names) => [...names, campaign.name])
    }
  }

  const resume = (name: string) =>
    setPaused((names) => names.filter((other) => other !== name))

  return (
    <>
      <ul className="flex w-full max-w-sm flex-col divide-y text-sm">
        {campaigns.map((campaign) => {
          const isPaused = paused.includes(campaign.name)
          return (
            <li
              key={campaign.name}
              className="flex items-center justify-between gap-3 py-2"
            >
              <span>
                {campaign.name}
                <span className="block text-muted-foreground">
                  {isPaused ? "Paused" : `${campaign.ads} ads running`}
                </span>
              </span>
              <Button
                variant="outline"
                size="sm"
                aria-label={`${isPaused ? "Resume" : "Pause"} ${campaign.name}`}
                onClick={() =>
                  isPaused ? resume(campaign.name) : void pause(campaign)
                }
              >
                {isPaused ? "Resume" : "Pause"}
              </Button>
            </li>
          )
        })}
      </ul>
      <AlertDialog controller={confirmPause.controller}>
        <AlertDialogContent<Campaign>>
          {(state) => (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Pause {state.payload?.name}?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  Its {state.payload?.ads} ads stop delivering right away. You
                  can resume the campaign at any time.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep running</AlertDialogCancel>
                <AlertDialogAction>Pause</AlertDialogAction>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
