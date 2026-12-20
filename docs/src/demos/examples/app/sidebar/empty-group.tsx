import { IconFolder, IconPlus } from "@tabler/icons-react"
import { useState } from "react"

import { IconAction } from "@/components/ui/ai-chat/icon-action"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarItem,
} from "@/components/ui/app/sidebar"

type Project = { id: number; name: string }

export default function SidebarEmptyGroup() {
  const [projects, setProjects] = useState<Project[]>([])
  const [openId, setOpenId] = useState<number>()

  const create = () => {
    const id = projects.length + 1
    setProjects([...projects, { id, name: `Untitled project ${id}` }])
    setOpenId(id)
  }

  return (
    <div className="flex h-72 w-full max-w-xs overflow-hidden rounded-xl ring-1 ring-border">
      <Sidebar aria-label="Projects" className="w-full border-e-0">
        <SidebarContent>
          <SidebarGroup
            label="Projects"
            action={
              <IconAction
                label="New project"
                icon={IconPlus}
                size="xs"
                side="right"
                onClick={create}
              />
            }
            emptyLabel="No projects yet. Add one with the plus button."
          >
            {projects.map((project) => (
              <SidebarItem
                key={project.id}
                icon={<IconFolder />}
                label={project.name}
                current={project.id === openId}
                onClick={() => setOpenId(project.id)}
              />
            ))}
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </div>
  )
}
