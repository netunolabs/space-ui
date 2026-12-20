import type { AppEntry } from "../types"

export const account: AppEntry[] = [
  {
    slug: "account-menu",
    name: "Account menu",
    imports: [
      "AccountMenu",
      "AccountMenuTrigger",
      "AccountMenuContent",
      "AccountMenuHeader",
      "AccountMenuWorkspaces",
      "AccountMenuWorkspace",
    ],
    registry: "account-menu",
    description:
      "The menu behind the person's face, with their name and email, the workspaces to switch between and the app's own items.",
  },
]
