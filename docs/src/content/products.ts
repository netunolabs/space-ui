import type { DemoLoader } from "./types"

export const products = {
  aiChat: () =>
    import("../demos/products/ai-chat.tsx?demo").then(
      (module) => module.default,
    ),
  contentPlanning: () =>
    import("../demos/products/content-planning.tsx?demo").then(
      (module) => module.default,
    ),
  schedulePost: () =>
    import("../demos/products/schedule-post.tsx?demo").then(
      (module) => module.default,
    ),
  settings: () =>
    import("../demos/products/settings.tsx?demo").then(
      (module) => module.default,
    ),
  workspace: () =>
    import("../demos/products/workspace.tsx?demo").then(
      (module) => module.default,
    ),
  inspector: () =>
    import("../demos/products/inspector.tsx?demo").then(
      (module) => module.default,
    ),
  agentFaces: () =>
    import("../demos/products/agent-faces.tsx?demo").then(
      (module) => module.default,
    ),
} satisfies Record<string, DemoLoader>
