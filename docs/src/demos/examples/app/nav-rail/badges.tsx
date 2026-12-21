import {
  IconBookFilled,
  IconDiamondFilled,
  IconHomeFilled,
  IconMailFilled,
  IconMessageReportFilled,
} from "@tabler/icons-react"
import { type ReactNode, useState } from "react"

import {
  NavRail,
  NavRailContent,
  NavRailHeader,
  NavRailItem,
} from "@/components/ui/app/nav-rail"
import { Button } from "@/components/ui/button"

type Section = { id: string; label: string; icon: ReactNode }

const sections: Section[] = [
  { id: "home", label: "Home", icon: <IconHomeFilled /> },
  { id: "inbox", label: "Inbox", icon: <IconMailFilled /> },
  { id: "reviews", label: "Reviews", icon: <IconMessageReportFilled /> },
  { id: "docs", label: "Docs", icon: <IconBookFilled /> },
]

export default function NavRailBadges() {
  const [openId, setOpenId] = useState("home")
  const [unread, setUnread] = useState<Record<string, number>>({
    inbox: 3,
    reviews: 1,
  })

  const open = (id: string) => {
    setOpenId(id)
    setUnread((counts) => ({ ...counts, [id]: 0 }))
  }

  const receive = () => {
    if (openId === "inbox") return
    setUnread((counts) => ({ ...counts, inbox: (counts.inbox ?? 0) + 1 }))
  }

  return (
    <div className="flex h-[280px] w-full max-w-md overflow-hidden rounded-xl bg-background ring-1 ring-border">
      <NavRail>
        <NavRailHeader>
          <IconDiamondFilled aria-hidden="true" className="size-4.5" />
          <span className="sr-only">Northwind</span>
        </NavRailHeader>
        <NavRailContent>
          {sections.map((section) => {
            const count = unread[section.id] ?? 0
            return (
              <NavRailItem
                key={section.id}
                icon={section.icon}
                label={section.label}
                current={section.id === openId}
                badge={count > 0}
                badgeLabel={`${count} unread`}
                onClick={() => open(section.id)}
              />
            )
          })}
        </NavRailContent>
      </NavRail>
      <div className="flex flex-1 items-start p-4">
        <Button size="compact" variant="outline" onClick={receive}>
          Receive a message
        </Button>
      </div>
    </div>
  )
}
