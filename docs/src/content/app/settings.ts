import type { AppEntry } from "../types"

export const settings: AppEntry[] = [
  {
    slug: "settings-dialog",
    name: "Settings dialog",
    imports: [
      "SettingsDialog",
      "SettingsDialogTrigger",
      "SettingsDialogContent",
      "SettingsDialogMenu",
      "SettingsDialogItem",
      "SettingsDialogPanel",
    ],
    registry: "settings-dialog",
    description:
      "A window with its sections in a side menu, for account settings, workspace settings or help. On a phone, the menu moves to the top.",
  },
  {
    slug: "settings-list",
    name: "Settings list",
    imports: ["SettingsList", "SettingsRow"],
    registry: "settings-list",
    description:
      "Rows with an icon, a name, a detail and the control on the right, such as a button that links an account or a switch.",
  },
  {
    slug: "theme-picker",
    name: "Theme picker",
    imports: ["ThemePicker"],
    registry: "theme-picker",
    description:
      "Light, dark or system, each with a small preview painted with the app's own tokens.",
  },
]
