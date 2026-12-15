// Órfãos, ciclos e as camadas do kit (passo 6). Roda da raiz do repositório.
const KIT = "^registry"

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: "no-orphans",
      comment:
        "Um arquivo que ninguém importa é código morto que ainda compila e passa no lint.",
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
        "lib/ é a base do kit: um componente usa lib/, nunca o contrário.",
      severity: "error",
      from: { path: `${KIT}/lib/` },
      to: { path: `${KIT}/(ui|ai-chat|setup)/` },
    },
    {
      name: "ui-ignores-ai-chat",
      comment:
        "O chat é feito com o kit base; um componente base nunca importa um do chat.",
      severity: "error",
      from: { path: `${KIT}/ui/` },
      to: { path: `${KIT}/ai-chat/` },
    },
    {
      name: "kit-stands-alone",
      comment: "O kit não depende da doc: é ele que um app copia.",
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
    // Os `paths` da doc cobrem os dela (`~/`) e os do kit (`@/`), como num app.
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
