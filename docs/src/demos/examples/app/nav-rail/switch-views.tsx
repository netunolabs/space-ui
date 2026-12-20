import {
  IconCalendarFilled,
  IconChartPieFilled,
  IconLayoutDashboardFilled,
  IconStack2Filled,
} from "@tabler/icons-react"
import { type ReactNode, useState } from "react"

import {
  NavRail,
  NavRailContent,
  NavRailHeader,
  NavRailItem,
} from "@/components/ui/app/nav-rail"

type View = { id: string; title: string; icon: ReactNode }

const views: View[] = [
  { id: "overview", title: "Overview", icon: <IconLayoutDashboardFilled /> },
  { id: "schedule", title: "Schedule", icon: <IconCalendarFilled /> },
  { id: "reports", title: "Reports", icon: <IconChartPieFilled /> },
  { id: "datasets", title: "Datasets", icon: <IconStack2Filled /> },
]

export default function NavRailSwitchViews() {
  const [viewId, setViewId] = useState(views[0].id)
  const view = views.find(({ id }) => id === viewId) ?? views[0]

  return (
    <div className="flex h-[300px] w-full max-w-md overflow-hidden rounded-xl bg-background ring-1 ring-border">
      <NavRail aria-label="Views">
        <NavRailHeader>
          <span
            aria-hidden="true"
            className="grid size-5 place-items-center rounded-md bg-foreground text-[11px] font-semibold text-background"
          >
            A
          </span>
          <span className="sr-only">Acme Studio</span>
        </NavRailHeader>
        <NavRailContent>
          {views.map(({ id, title, icon }) => (
            <NavRailItem
              key={id}
              icon={icon}
              label={title}
              current={id === viewId}
              onClick={() => setViewId(id)}
            />
          ))}
        </NavRailContent>
      </NavRail>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="flex h-11 shrink-0 items-center border-b px-4 text-[13px] font-medium">
          {view.title}
        </p>
        <p className="p-4 text-sm text-muted-foreground">
          The {view.title.toLowerCase()} view, switched in place.
        </p>
      </div>
    </div>
  )
}
