// Orphans, cycles and the layers of the kit (step 6). Runs from the repository root.
const KIT = "^registry"

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: "no-orphans",
      comment:
        "A file that nobody imports is dead code that still compiles and passes the lint.",
      severity: "error",
      from: {
        orphan: true,
        pathNot: [
          "[.]d[.]ts$",
          "[.]stories[.]tsx$",
          `${KIT}/setup/`,
          `${KIT}/[.]storybook/`,
          "^docs/src/main[.]tsx$",
        ],
      },
      to: {},
    },
    {
      name: "no-cycles",
      severity: "error",
      from: {},
      to: { circular: true },
    },
    {
      name: "lib-is-the-bottom",
      comment:
        "lib/ is the base of the kit: a component uses lib/, never the other way around.",
      severity: "error",
      from: { path: `${KIT}/lib/` },
      to: { path: `${KIT}/(ui|ai-chat|app|faces|setup)/` },
    },
    {
      name: "ui-ignores-ai-chat",
      comment:
        "The chat is made with the base kit; a base component never imports one from the chat.",
      severity: "error",
      from: { path: `${KIT}/ui/` },
      to: { path: `${KIT}/ai-chat/` },
    },
    {
      name: "app-is-the-top",
      comment:
        "The app pieces are made with the base kit and the chat; neither imports one of them.",
      severity: "error",
      from: { path: `${KIT}/(ui|ai-chat)/` },
      to: { path: `${KIT}/app/` },
    },
    {
      name: "faces-stand-on-ui",
      comment:
        "The faces are made with the base kit; the chat and the app may show them, never the other way around.",
      severity: "error",
      from: { path: `${KIT}/faces/` },
      to: { path: `${KIT}/(ai-chat|app)/` },
    },
    {
      name: "ui-ignores-faces",
      comment: "A base component never imports a face.",
      severity: "error",
      from: { path: `${KIT}/ui/` },
      to: { path: `${KIT}/faces/` },
    },
    {
      name: "kit-stands-alone",
      comment: "The kit does not depend on the docs: it is what an app copies.",
      severity: "error",
      from: { path: KIT },
      to: { path: "^docs/" },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    exclude: {
      path: ["node_modules", "^docs/dist/"],
    },
    // The docs `paths` cover their own (`~/`) and the kit's (`@/`), like in an app.
    tsConfig: { fileName: "docs/tsconfig.json" },
    tsPreCompilationDeps: true,
    combinedDependencies: true,
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default", "types"],
      mainFields: ["module", "main", "types", "typings"],
      extensions: [".ts", ".tsx", ".js", ".mjs", ".cjs", ".json"],
    },
  },
}
